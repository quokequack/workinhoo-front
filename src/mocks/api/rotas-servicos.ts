import {
  banco,
  proximoId,
  salvar,
  type PrestadorDB,
  type SolicitacaoDB,
  type UsuarioDB,
} from '@/mocks/api/banco'
import { BAIRROS, CATEGORIAS, CIDADES, especialidadePorId } from '@/mocks/api/catalogo'
import {
  arquivoParaDataUrl,
  erroDeCampo,
  falha,
  lista,
  numero,
  ok,
  semConteudo,
  texto,
  type Requisicao,
} from '@/mocks/api/http'
import {
  avaliacoesRecebidas,
  montarPortfolio,
  montarPrestador,
  montarResumo,
  montarSolicitacao,
  notaMedia,
  prestadorDoUsuario,
  usuarioPorUuid,
} from '@/mocks/api/montadores'
import { exigirPrestador, exigirUsuario } from '@/mocks/api/rotas-conta'
import type { Rota } from '@/mocks/api/rotas'
import type { Notificacao } from '@/types/notificacao'
import { formatarMoeda, normalizarBusca } from '@/utils/formatos'
import { numeroSolicitacao } from '@/utils/solicitacoes'

function distanciaKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const raio = 6371
  const rad = (graus: number) => (graus * Math.PI) / 180
  const dLat = rad(lat2 - lat1)
  const dLng = rad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) ** 2
  return 2 * raio * Math.asin(Math.sqrt(a))
}

function bairroMaisProximo(latitude: number, longitude: number) {
  return BAIRROS.reduce((melhor, bairro) =>
    distanciaKm(latitude, longitude, bairro.latitude, bairro.longitude) <
    distanciaKm(latitude, longitude, melhor.latitude, melhor.longitude)
      ? bairro
      : melhor,
  )
}

function atendeBairro(prestador: PrestadorDB, bairroId: number) {
  const bairro = BAIRROS.find((b) => b.id === bairroId)
  if (!bairro) return false
  if (prestador.atendeCidadeToda) return prestador.cidadeId === bairro.cidadeId
  return prestador.bairroIds.includes(bairroId)
}

function textoDoPrestador(prestador: PrestadorDB) {
  const usuario = usuarioPorUuid(prestador.usuarioUuid)
  return normalizarBusca(
    [
      usuario?.nome ?? '',
      prestador.descricao,
      ...prestador.especialidades.flatMap((e) => [
        especialidadePorId(e.id)?.nome ?? '',
        ...e.servicos.map((s) => s.nome),
      ]),
    ].join(' '),
  )
}

function buscarPrestadores({ query }: Requisicao, usuario: UsuarioDB | null) {
  exigirUsuario(usuario)
  const termo = normalizarBusca(query.get('q') ?? '')
  const especialidade = Number(query.get('especialidade')) || null
  const categoria = CATEGORIAS.find((c) => c.slug === query.get('categoria'))
  const cidade = Number(query.get('cidade')) || null
  const latitude = numero({ v: query.get('lat') }, 'v')
  const longitude = numero({ v: query.get('lng') }, 'v')
  const notaMinima = Number(query.get('nota_min')) || 0
  const ordem = query.get('ordem') ?? 'relevancia'

  const bairroGps =
    latitude !== null && longitude !== null ? bairroMaisProximo(latitude, longitude) : null
  const bairro = bairroGps?.id ?? (Number(query.get('bairro')) || null)

  const palavras = termo.split(/\s+/).filter(Boolean)

  let resultados = banco()
    .prestadores.filter(
      (p) => !especialidade || p.especialidades.some((e) => e.id === especialidade),
    )
    .filter(
      (p) => !categoria || p.especialidades.some((e) => categoria.especialidades.includes(e.id)),
    )
    .filter((p) => !cidade || p.cidadeId === cidade)
    .filter((p) => !bairro || atendeBairro(p, bairro))
    .filter((p) => {
      if (palavras.length === 0) return true
      const conteudo = textoDoPrestador(p)
      return palavras.every((palavra) => conteudo.includes(palavra))
    })
    .map((p) => {
      const pontoReferencia = bairroGps ?? BAIRROS.find((b) => b.id === bairro)
      const distancia =
        pontoReferencia && p.latitude !== null && p.longitude !== null
          ? Number(
              distanciaKm(
                pontoReferencia.latitude,
                pontoReferencia.longitude,
                p.latitude,
                p.longitude,
              ).toFixed(1),
            )
          : null
      return montarResumo(p, distancia)
    })
    .filter((r) => r.nota >= notaMinima)

  resultados = resultados.sort((a, b) => {
    if (ordem === 'distancia' || (ordem === 'relevancia' && bairroGps)) {
      return (a.distanciaKm ?? 999) - (b.distanciaKm ?? 999)
    }
    if (ordem === 'preco') return (a.precoBase ?? 99999) - (b.precoBase ?? 99999)
    if (ordem === 'avaliacoes') return b.totalAvaliacoes - a.totalAvaliacoes
    return b.nota - a.nota || b.totalAvaliacoes - a.totalAvaliacoes
  })

  const cidadeGps = bairroGps ? CIDADES.find((c) => c.id === bairroGps.cidadeId) : null

  return ok({
    itens: resultados,
    total: resultados.length,
    bairroDetectado: bairroGps
      ? { id: bairroGps.id, nome: bairroGps.nome, cidade: cidadeGps?.nome ?? '' }
      : null,
  })
}

function pontuacaoDestaque(prestador: PrestadorDB) {
  const avaliacoes = avaliacoesRecebidas(prestador.usuarioUuid, 'prestador')
  return notaMedia(avaliacoes) * Math.log2(avaliacoes.length + 1)
}

function exigirSolicitacao(id: string, usuario: UsuarioDB) {
  const solicitacao = banco().solicitacoes.find((s) => s.id === Number(id))
  if (!solicitacao) throw falha(404, 'Solicitação não encontrada.')
  const prestador = prestadorDoUsuario(usuario.uuid)
  const participa =
    solicitacao.contratadorUuid === usuario.uuid || solicitacao.prestadorId === prestador?.id
  if (!participa) throw falha(403, 'Você não participa desta solicitação.')
  return solicitacao
}

function exigirContratadorDa(solicitacao: SolicitacaoDB, usuario: UsuarioDB) {
  if (solicitacao.contratadorUuid !== usuario.uuid) {
    throw falha(403, 'Só quem fez a solicitação pode realizar esta ação.')
  }
}

function exigirPrestadorDa(solicitacao: SolicitacaoDB, usuario: UsuarioDB) {
  if (prestadorDoUsuario(usuario.uuid)?.id !== solicitacao.prestadorId) {
    throw falha(403, 'Só o prestador desta solicitação pode realizar esta ação.')
  }
}

function exigirStatus(
  solicitacao: SolicitacaoDB,
  permitidos: SolicitacaoDB['status'][],
  mensagem: string,
) {
  if (!permitidos.includes(solicitacao.status)) throw falha(422, mensagem)
}

async function novaSolicitacao({ corpo, arquivos }: Requisicao, usuario: UsuarioDB | null) {
  const logado = exigirUsuario(usuario)
  const prestador = banco().prestadores.find((p) => p.id === numero(corpo, 'prestador_id'))
  if (!prestador) throw falha(404, 'Prestador não encontrado.')
  if (prestador.usuarioUuid === logado.uuid) {
    throw falha(422, 'Você não pode solicitar orçamento para si mesmo.')
  }

  const especialidade = texto(corpo, 'especialidade')
  const oferece = prestador.especialidades.some(
    (e) => especialidadePorId(e.id)?.nome === especialidade,
  )
  if (!oferece)
    throw erroDeCampo('especialidade', 'Escolha um serviço oferecido por este prestador.')

  const descricao = texto(corpo, 'descricao')
  if (descricao.length < 10) {
    throw erroDeCampo('descricao', 'Descreva o que você precisa em pelo menos 10 caracteres.')
  }
  const horarios = lista<string>(corpo.horarios)
  if (horarios.length === 0) throw erroDeCampo('horarios', 'Escolha ao menos uma faixa de horário.')

  const anexos = await Promise.all(
    (arquivos.anexos ?? []).slice(0, 4).map((arquivo) => arquivoParaDataUrl(arquivo, 900)),
  )

  const solicitacao: SolicitacaoDB = {
    id: proximoId(banco().solicitacoes),
    contratadorUuid: logado.uuid,
    prestadorId: prestador.id,
    especialidade,
    servico: texto(corpo, 'servico') || null,
    descricao,
    bairro: texto(corpo, 'bairro'),
    cidade: texto(corpo, 'cidade'),
    horarios,
    anexos,
    status: 'aguardando',
    criadaEm: new Date().toISOString(),
    resposta: null,
    decididaEm: null,
    finalizadaEm: null,
    canceladaEm: null,
  }

  banco().solicitacoes.push(solicitacao)
  salvar()
  return ok(montarSolicitacao(solicitacao, logado.uuid), 201)
}

function linkWhatsapp(solicitacao: SolicitacaoDB, usuario: UsuarioDB) {
  const prestador = banco().prestadores.find((p) => p.id === solicitacao.prestadorId)
  const prestadorUsuario = prestador ? usuarioPorUuid(prestador.usuarioUuid) : undefined
  const ehContratador = solicitacao.contratadorUuid === usuario.uuid
  const destino = ehContratador ? prestadorUsuario : usuarioPorUuid(solicitacao.contratadorUuid)
  const telefone = `55${(destino?.contato ?? '').replace(/\D/g, '')}`
  const saudacao = `Olá, ${destino?.nome.split(' ')[0] ?? ''}! Aqui é ${usuario.nome.split(' ')[0]}, pelo Workinhoo.`
  const resumo = [
    saudacao,
    `Sobre a solicitação ${numeroSolicitacao(solicitacao.id)}: ${solicitacao.servico ?? solicitacao.especialidade}.`,
    `Local: ${solicitacao.bairro}, ${solicitacao.cidade}. Horário: ${solicitacao.horarios.join(', ')}.`,
    solicitacao.resposta ? `Valor combinado: ${formatarMoeda(solicitacao.resposta.valor)}.` : '',
  ]
    .filter(Boolean)
    .join('\n')
  return `https://wa.me/${telefone}?text=${encodeURIComponent(resumo)}`
}

function avaliar({ corpo }: Requisicao, usuario: UsuarioDB | null) {
  const logado = exigirUsuario(usuario)
  const solicitacao = exigirSolicitacao(String(numero(corpo, 'solicitacao_id')), logado)
  exigirStatus(
    solicitacao,
    ['concluida'],
    'Só é possível avaliar depois que o serviço for concluído.',
  )

  const ehContratador = solicitacao.contratadorUuid === logado.uuid
  const alvo = ehContratador ? 'prestador' : 'contratador'
  const jaAvaliou = banco().avaliacoes.some(
    (a) => a.solicitacaoId === solicitacao.id && a.autorUuid === logado.uuid,
  )
  if (jaAvaliou) throw falha(422, 'Você já avaliou este serviço.')

  const nota = numero(corpo, 'nota') ?? 0
  if (nota < 1 || nota > 5) throw erroDeCampo('nota', 'Escolha uma nota de 1 a 5.')

  const prestador = banco().prestadores.find((p) => p.id === solicitacao.prestadorId)
  banco().avaliacoes.push({
    id: proximoId(banco().avaliacoes),
    solicitacaoId: solicitacao.id,
    autorUuid: logado.uuid,
    alvoUuid: ehContratador ? (prestador?.usuarioUuid ?? '') : solicitacao.contratadorUuid,
    alvo,
    nota,
    texto: texto(corpo, 'texto'),
    tags: lista<string>(corpo.tags),
    criadaEm: new Date().toISOString(),
  })
  salvar()
  return ok(montarSolicitacao(solicitacao, logado.uuid))
}

function notificacoes(usuario: UsuarioDB): Notificacao[] {
  const prestador = prestadorDoUsuario(usuario.uuid)
  const lidas = banco().notificacoesLidas[usuario.uuid] ?? []
  const itens: Omit<Notificacao, 'lida'>[] = []
  const limite = Date.now() - 30 * 24 * 3600000

  banco().solicitacoes.forEach((s) => {
    const numeroS = numeroSolicitacao(s.id)
    const souContratador = s.contratadorUuid === usuario.uuid
    const souPrestador = prestador?.id === s.prestadorId
    if (!souContratador && !souPrestador) return

    const contratador = usuarioPorUuid(s.contratadorUuid)?.nome ?? 'Cliente'
    const prestadorS = banco().prestadores.find((p) => p.id === s.prestadorId)
    const nomePrestador = prestadorS ? (usuarioPorUuid(prestadorS.usuarioUuid)?.nome ?? '') : ''

    if (souPrestador) {
      itens.push({
        id: `nova-${s.id}`,
        tipo: 'nova-solicitacao',
        titulo: 'Nova solicitação de orçamento',
        texto: `${contratador} pediu um orçamento de ${s.servico ?? s.especialidade}.`,
        criadaEm: s.criadaEm,
        solicitacaoId: s.id,
      })
      if (s.decididaEm && (s.status === 'aceita' || s.status === 'concluida')) {
        itens.push({
          id: `aceita-${s.id}`,
          tipo: 'orcamento-aceito',
          titulo: 'Orçamento aceito',
          texto: `${contratador} aceitou sua proposta da solicitação ${numeroS}. Combine os detalhes pelo WhatsApp.`,
          criadaEm: s.decididaEm,
          solicitacaoId: s.id,
        })
      }
      if (s.status === 'recusada' && s.decididaEm) {
        itens.push({
          id: `recusada-${s.id}`,
          tipo: 'orcamento-recusado',
          titulo: 'Orçamento recusado',
          texto: `${contratador} recusou sua proposta da solicitação ${numeroS}.`,
          criadaEm: s.decididaEm,
          solicitacaoId: s.id,
        })
      }
      if (s.status === 'cancelada' && s.canceladaEm) {
        itens.push({
          id: `cancelada-${s.id}`,
          tipo: 'solicitacao-cancelada',
          titulo: 'Solicitação cancelada',
          texto: `${contratador} cancelou a solicitação ${numeroS}.`,
          criadaEm: s.canceladaEm,
          solicitacaoId: s.id,
        })
      }
    }

    if (souContratador) {
      if (s.resposta) {
        itens.push({
          id: `resposta-${s.id}`,
          tipo: 'orcamento-recebido',
          titulo: 'Você recebeu um orçamento',
          texto: `${nomePrestador} enviou uma proposta de ${formatarMoeda(s.resposta.valor)}.`,
          criadaEm: s.resposta.respondidaEm,
          solicitacaoId: s.id,
        })
      }
      if (s.finalizadaEm) {
        itens.push({
          id: `concluida-${s.id}`,
          tipo: 'servico-concluido',
          titulo: 'Serviço concluído',
          texto: `${nomePrestador} marcou o serviço como concluído. Seu recibo já está disponível.`,
          criadaEm: s.finalizadaEm,
          solicitacaoId: s.id,
        })
      }
    }

    const jaAvaliei = banco().avaliacoes.some(
      (a) => a.solicitacaoId === s.id && a.autorUuid === usuario.uuid,
    )
    if (s.status === 'concluida' && !jaAvaliei && s.finalizadaEm) {
      itens.push({
        id: `avaliar-${s.id}`,
        tipo: 'avaliar',
        titulo: 'Como foi o serviço?',
        texto: `Avalie ${souContratador ? nomePrestador : contratador} e ajude a comunidade.`,
        criadaEm: s.finalizadaEm,
        solicitacaoId: s.id,
      })
    }
  })

  banco()
    .avaliacoes.filter((a) => a.alvoUuid === usuario.uuid && a.solicitacaoId !== null)
    .forEach((a) => {
      itens.push({
        id: `avaliacao-${a.id}`,
        tipo: 'avaliacao-recebida',
        titulo: 'Você recebeu uma avaliação',
        texto: `${usuarioPorUuid(a.autorUuid)?.nome ?? 'Alguém'} deu nota ${a.nota} para você.`,
        criadaEm: a.criadaEm,
        solicitacaoId: a.solicitacaoId,
      })
    })

  return itens
    .filter((n) => new Date(n.criadaEm).getTime() >= limite || n.tipo === 'avaliar')
    .sort((a, b) => b.criadaEm.localeCompare(a.criadaEm))
    .slice(0, 20)
    .map((n) => ({ ...n, lida: lidas.includes(n.id) }))
}

function exigirItemPortfolio(id: string, usuario: UsuarioDB | null) {
  const { prestador } = exigirPrestador(usuario)
  const item = banco().portfolio.find((p) => p.id === id)
  if (!item) throw falha(404, 'Item do portfólio não encontrado.')
  if (item.prestadorId !== prestador.id) throw falha(403, 'Este item não é seu.')
  return item
}

export const rotasServicos: Rota[] = [
  ['GET', 'api/prestadores', (req, usuario) => buscarPrestadores(req, usuario)],
  [
    'GET',
    'api/prestadores/destaques',
    (_req, usuario) => {
      exigirUsuario(usuario)
      const lista = [...banco().prestadores]
        .sort((a, b) => pontuacaoDestaque(b) - pontuacaoDestaque(a))
        .slice(0, 8)
        .map((p) => montarResumo(p))
      return ok(lista)
    },
  ],
  [
    'GET',
    'api/prestadores/ranking',
    ({ query }, usuario) => {
      exigirUsuario(usuario)
      const especialidade = Number(query.get('especialidade'))
      const categoria = CATEGORIAS.find((c) => c.slug === query.get('categoria'))
      const lista = banco()
        .prestadores.filter((p) =>
          especialidade
            ? p.especialidades.some((e) => e.id === especialidade)
            : !categoria || p.especialidades.some((e) => categoria.especialidades.includes(e.id)),
        )
        .map((p) => montarResumo(p))
        .filter((r) => r.totalAvaliacoes > 0)
        .sort((a, b) => b.nota - a.nota || b.totalAvaliacoes - a.totalAvaliacoes)
        .slice(0, 10)
      return ok(lista)
    },
  ],
  [
    'GET',
    'api/bairros/proximo',
    ({ query }) => {
      const latitude = Number(query.get('lat'))
      const longitude = Number(query.get('lng'))
      const bairro = bairroMaisProximo(latitude, longitude)
      return ok({
        id: bairro.id,
        nome: bairro.nome,
        cidadeId: bairro.cidadeId,
        cidade: CIDADES.find((c) => c.id === bairro.cidadeId)?.nome ?? '',
      })
    },
  ],
  [
    'GET',
    'api/prestadores/:id',
    ({ parametros }, usuario) => {
      exigirUsuario(usuario)
      const prestador = banco().prestadores.find((p) => p.id === Number(parametros.id))
      if (!prestador) throw falha(404, 'Prestador não encontrado.')
      return ok(montarPrestador(prestador))
    },
  ],
  [
    'GET',
    'api/prestadores/:id/avaliacao-pendente',
    ({ parametros }, usuario) => {
      const logado = exigirUsuario(usuario)
      const pendente = banco()
        .solicitacoes.filter(
          (s) =>
            s.prestadorId === Number(parametros.id) &&
            s.contratadorUuid === logado.uuid &&
            s.status === 'concluida',
        )
        .find(
          (s) =>
            !banco().avaliacoes.some(
              (a) => a.solicitacaoId === s.id && a.autorUuid === logado.uuid,
            ),
        )
      return ok({ solicitacaoId: pendente?.id ?? null })
    },
  ],
  [
    'GET',
    'api/prestadores/:id/portfolios',
    ({ parametros }, usuario) => {
      exigirUsuario(usuario)
      return ok(
        banco()
          .portfolio.filter((p) => p.prestadorId === Number(parametros.id))
          .sort((a, b) => b.criadoEm.localeCompare(a.criadoEm))
          .map(montarPortfolio),
      )
    },
  ],
  [
    'POST',
    'api/prestadores/:id/portfolios',
    async ({ parametros, corpo, arquivos }, usuario) => {
      const { prestador } = exigirPrestador(usuario)
      if (prestador.id !== Number(parametros.id)) throw falha(403, 'Este portfólio não é seu.')
      const titulo = texto(corpo, 'titulo')
      if (!titulo) throw erroDeCampo('titulo', 'Dê um título para o trabalho.')
      const arquivo = arquivos.foto?.[0]
      if (!arquivo) throw erroDeCampo('foto', 'Escolha uma foto do trabalho.')
      const item = {
        id: crypto.randomUUID(),
        prestadorId: prestador.id,
        titulo,
        descricao: texto(corpo, 'descricao'),
        imagem: await arquivoParaDataUrl(arquivo, 900),
        categorias: lista<string>(corpo.categorias),
        criadoEm: new Date().toISOString(),
      }
      banco().portfolio.push(item)
      salvar()
      return ok(montarPortfolio(item), 201)
    },
  ],
  [
    'PUT',
    'api/portfolios/:id',
    ({ parametros, corpo }, usuario) => {
      const item = exigirItemPortfolio(parametros.id ?? '', usuario)
      const titulo = texto(corpo, 'titulo')
      if (!titulo) throw erroDeCampo('titulo', 'Dê um título para o trabalho.')
      item.titulo = titulo
      item.descricao = texto(corpo, 'descricao')
      item.categorias = lista<string>(corpo.categorias)
      salvar()
      return ok(montarPortfolio(item))
    },
  ],
  [
    'PATCH',
    'api/portfolios/:id/foto',
    async ({ parametros, arquivos }, usuario) => {
      const item = exigirItemPortfolio(parametros.id ?? '', usuario)
      const arquivo = arquivos.foto?.[0]
      if (!arquivo) throw erroDeCampo('foto', 'Escolha uma foto.')
      item.imagem = await arquivoParaDataUrl(arquivo, 900)
      salvar()
      return ok(montarPortfolio(item))
    },
  ],
  [
    'DELETE',
    'api/portfolios/:id/foto',
    ({ parametros }, usuario) => {
      const item = exigirItemPortfolio(parametros.id ?? '', usuario)
      item.imagem = ''
      salvar()
      return ok(montarPortfolio(item))
    },
  ],
  [
    'DELETE',
    'api/portfolios/:id',
    ({ parametros }, usuario) => {
      const item = exigirItemPortfolio(parametros.id ?? '', usuario)
      banco().portfolio = banco().portfolio.filter((p) => p.id !== item.id)
      salvar()
      return semConteudo()
    },
  ],

  [
    'GET',
    'api/orcamentos',
    ({ query }, usuario) => {
      const logado = exigirUsuario(usuario)
      const papel = query.get('papel')
      const prestador = prestadorDoUsuario(logado.uuid)
      return ok(
        banco()
          .solicitacoes.filter((s) =>
            papel === 'prestador'
              ? s.prestadorId === prestador?.id
              : papel === 'contratador'
                ? s.contratadorUuid === logado.uuid
                : s.contratadorUuid === logado.uuid || s.prestadorId === prestador?.id,
          )
          .sort((a, b) => b.criadaEm.localeCompare(a.criadaEm))
          .map((s) => montarSolicitacao(s, logado.uuid)),
      )
    },
  ],
  [
    'GET',
    'api/orcamentos/:id',
    ({ parametros }, usuario) => {
      const logado = exigirUsuario(usuario)
      return ok(montarSolicitacao(exigirSolicitacao(parametros.id ?? '', logado), logado.uuid))
    },
  ],
  ['POST', 'api/orcamentos/nova-solicitacao', (req, usuario) => novaSolicitacao(req, usuario)],
  [
    'POST',
    'api/orcamentos/nova-resposta',
    ({ corpo }, usuario) => {
      const logado = exigirUsuario(usuario)
      const solicitacao = exigirSolicitacao(String(numero(corpo, 'solicitacao_id')), logado)
      exigirPrestadorDa(solicitacao, logado)
      exigirStatus(solicitacao, ['aguardando'], 'Esta solicitação já foi respondida.')
      const valor = numero(corpo, 'valor') ?? 0
      if (valor <= 0) throw erroDeCampo('valor', 'Informe um valor maior que zero.')
      solicitacao.resposta = {
        valor,
        observacao: texto(corpo, 'observacao'),
        respondidaEm: new Date().toISOString(),
      }
      solicitacao.status = 'respondida'
      salvar()
      return ok(montarSolicitacao(solicitacao, logado.uuid))
    },
  ],
  [
    'POST',
    'api/orcamentos/aceitar/:id',
    ({ parametros }, usuario) => {
      const logado = exigirUsuario(usuario)
      const solicitacao = exigirSolicitacao(parametros.id ?? '', logado)
      exigirContratadorDa(solicitacao, logado)
      exigirStatus(
        solicitacao,
        ['respondida'],
        'Só é possível aceitar um orçamento respondido e sem decisão.',
      )
      solicitacao.status = 'aceita'
      solicitacao.decididaEm = new Date().toISOString()
      salvar()
      return ok(montarSolicitacao(solicitacao, logado.uuid))
    },
  ],
  [
    'PUT',
    'api/orcamentos/recusar/:id',
    ({ parametros }, usuario) => {
      const logado = exigirUsuario(usuario)
      const solicitacao = exigirSolicitacao(parametros.id ?? '', logado)
      exigirContratadorDa(solicitacao, logado)
      exigirStatus(
        solicitacao,
        ['respondida'],
        'Só é possível recusar um orçamento respondido e sem decisão.',
      )
      solicitacao.status = 'recusada'
      solicitacao.decididaEm = new Date().toISOString()
      salvar()
      return ok(montarSolicitacao(solicitacao, logado.uuid))
    },
  ],
  [
    'PUT',
    'api/orcamentos/cancelar/:id',
    ({ parametros }, usuario) => {
      const logado = exigirUsuario(usuario)
      const solicitacao = exigirSolicitacao(parametros.id ?? '', logado)
      exigirContratadorDa(solicitacao, logado)
      exigirStatus(
        solicitacao,
        ['aguardando', 'respondida'],
        'Esta solicitação não pode mais ser cancelada.',
      )
      solicitacao.status = 'cancelada'
      solicitacao.canceladaEm = new Date().toISOString()
      salvar()
      return ok(montarSolicitacao(solicitacao, logado.uuid))
    },
  ],
  [
    'POST',
    'api/orcamentos/finalizar/:id',
    ({ parametros }, usuario) => {
      const logado = exigirUsuario(usuario)
      const solicitacao = exigirSolicitacao(parametros.id ?? '', logado)
      exigirPrestadorDa(solicitacao, logado)
      exigirStatus(solicitacao, ['aceita'], 'Só é possível finalizar um serviço em andamento.')
      solicitacao.status = 'concluida'
      solicitacao.finalizadaEm = new Date().toISOString()
      salvar()
      return ok(montarSolicitacao(solicitacao, logado.uuid))
    },
  ],
  [
    'GET',
    'api/orcamentos/redirect/:id',
    ({ parametros }, usuario) => {
      const logado = exigirUsuario(usuario)
      const solicitacao = exigirSolicitacao(parametros.id ?? '', logado)
      exigirStatus(
        solicitacao,
        ['aceita', 'concluida'],
        'O contato fica disponível depois do aceite.',
      )
      return ok({ url: linkWhatsapp(solicitacao, logado) })
    },
  ],
  [
    'GET',
    'api/recibos/:id',
    ({ parametros }, usuario) => {
      const logado = exigirUsuario(usuario)
      const solicitacao = exigirSolicitacao(parametros.id ?? '', logado)
      exigirStatus(solicitacao, ['concluida'], 'O recibo é gerado quando o serviço é concluído.')
      const ano = new Date(solicitacao.finalizadaEm ?? Date.now()).getFullYear()
      return ok({
        numero: `WKH-${ano}-${String(solicitacao.id).padStart(5, '0')}`,
        emitidoEm: solicitacao.finalizadaEm,
        solicitacao: montarSolicitacao(solicitacao, logado.uuid),
      })
    },
  ],
  ['POST', 'api/avaliacoes', (req, usuario) => avaliar(req, usuario)],
  ['GET', 'api/notificacoes', (_req, usuario) => ok(notificacoes(exigirUsuario(usuario)))],
  [
    'PUT',
    'api/notificacoes/lidas',
    ({ corpo }, usuario) => {
      const logado = exigirUsuario(usuario)
      const atuais = new Set(banco().notificacoesLidas[logado.uuid] ?? [])
      lista<string>(corpo.ids).forEach((id) => atuais.add(id))
      banco().notificacoesLidas[logado.uuid] = [...atuais]
      salvar()
      return ok(notificacoes(logado))
    },
  ],
]
