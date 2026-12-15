import type { Avaliacao, PortfolioItem, Prestador, PrestadorResumo } from '@/types/prestador'
import type { Solicitacao } from '@/types/solicitacao'
import type { AuthUser } from '@/types/usuario'
import {
  banco,
  type AvaliacaoDB,
  type PortfolioDB,
  type PrestadorDB,
  type SolicitacaoDB,
  type UsuarioDB,
} from '@/mocks/api/banco'
import { BAIRROS, CIDADES, especialidadePorId } from '@/mocks/api/catalogo'
import { fotoOuAvatar } from '@/utils/avatar'
import { formatarData, formatarMesAno } from '@/utils/datas'

export function usuarioPorUuid(uuid: string): UsuarioDB | undefined {
  return banco().usuarios.find((u) => u.uuid === uuid)
}

export function prestadorDoUsuario(uuid: string): PrestadorDB | undefined {
  return banco().prestadores.find((p) => p.usuarioUuid === uuid)
}

export function montarUsuario(usuario: UsuarioDB): AuthUser {
  return {
    uuid: usuario.uuid,
    nome: usuario.nome,
    email: usuario.email,
    is_prestador: usuario.is_prestador,
    foto: fotoOuAvatar(usuario.foto, usuario.nome),
    contato: usuario.contato,
    email_verificado: usuario.email_verificado,
    prestador_id: prestadorDoUsuario(usuario.uuid)?.id ?? null,
    criado_em: usuario.criado_em,
  }
}

export function montarAvaliacao(avaliacao: AvaliacaoDB): Avaliacao {
  const autor = usuarioPorUuid(avaliacao.autorUuid)
  const nome = autor?.nome ?? 'Usuário removido'
  return {
    id: avaliacao.id,
    nota: avaliacao.nota,
    texto: avaliacao.texto,
    autor: nome,
    avatarUrl: fotoOuAvatar(autor?.foto, nome),
    data: formatarData(avaliacao.criadaEm),
    tags: avaliacao.tags,
  }
}

export function avaliacoesRecebidas(uuid: string, alvo: AvaliacaoDB['alvo']) {
  return banco()
    .avaliacoes.filter((a) => a.alvoUuid === uuid && a.alvo === alvo)
    .sort((a, b) => b.criadaEm.localeCompare(a.criadaEm))
}

export function notaMedia(avaliacoes: { nota: number }[]): number {
  if (avaliacoes.length === 0) return 0
  const soma = avaliacoes.reduce((total, a) => total + a.nota, 0)
  return Number((soma / avaliacoes.length).toFixed(1))
}

export function montarPortfolio(item: PortfolioDB): PortfolioItem {
  return {
    id: item.id,
    imagemUrl: item.imagem,
    alt: item.titulo,
    titulo: item.titulo,
    descricao: item.descricao,
    data: formatarMesAno(item.criadoEm),
    categorias: item.categorias,
  }
}

function nomesEspecialidades(prestador: PrestadorDB): string[] {
  return prestador.especialidades
    .map((e) => especialidadePorId(e.id)?.nome)
    .filter((nome): nome is string => !!nome)
}

function servicosConcluidos(prestador: PrestadorDB): number {
  return banco().solicitacoes.filter(
    (s) => s.prestadorId === prestador.id && s.status === 'concluida',
  ).length
}

export function montarPrestador(prestador: PrestadorDB): Prestador {
  const usuario = usuarioPorUuid(prestador.usuarioUuid)
  const nome = usuario?.nome ?? 'Prestador'
  const cidade = CIDADES.find((c) => c.id === prestador.cidadeId)
  const avaliacoes = avaliacoesRecebidas(prestador.usuarioUuid, 'prestador')

  return {
    id: prestador.id,
    usuarioUuid: prestador.usuarioUuid,
    nome,
    roles: nomesEspecialidades(prestador),
    nota: notaMedia(avaliacoes),
    totalAvaliacoes: avaliacoes.length,
    instagram: prestador.instagram,
    fotoPerfil: fotoOuAvatar(usuario?.foto, nome),
    bio: prestador.descricao,
    area: {
      cidadeId: prestador.cidadeId,
      cidade: cidade?.nome ?? '',
      estado: (cidade?.uf ?? 'al').toUpperCase(),
      atendeCidadeToda: prestador.atendeCidadeToda,
      bairroIds: prestador.bairroIds,
      bairros: prestador.bairroIds
        .map((id) => BAIRROS.find((b) => b.id === id)?.nome)
        .filter((nome): nome is string => !!nome),
    },
    especialidades: prestador.especialidades.map((e) => ({
      id: e.id,
      nome: especialidadePorId(e.id)?.nome ?? '',
      precoBase: e.precoBase,
      servicos: e.servicos,
    })),
    portfolio: banco()
      .portfolio.filter((item) => item.prestadorId === prestador.id)
      .sort((a, b) => b.criadoEm.localeCompare(a.criadoEm))
      .map(montarPortfolio),
    avaliacoes: avaliacoes.map(montarAvaliacao),
    precosReferencia: prestador.precosReferencia,
    formasPagamento: prestador.formasPagamento,
    extras: prestador.extras,
    localizacao:
      prestador.latitude !== null && prestador.longitude !== null
        ? { latitude: prestador.latitude, longitude: prestador.longitude }
        : null,
    servicosConcluidos: servicosConcluidos(prestador),
    membroDesde: usuario?.criado_em ?? '',
  }
}

export function montarResumo(
  prestador: PrestadorDB,
  distanciaKm: number | null = null,
): PrestadorResumo {
  const usuario = usuarioPorUuid(prestador.usuarioUuid)
  const nome = usuario?.nome ?? 'Prestador'
  const cidade = CIDADES.find((c) => c.id === prestador.cidadeId)
  const avaliacoes = avaliacoesRecebidas(prestador.usuarioUuid, 'prestador')
  const especialidades = nomesEspecialidades(prestador)
  const precos = prestador.especialidades
    .map((e) => e.precoBase)
    .filter((p): p is number => p !== null)

  return {
    id: prestador.id,
    nome,
    foto: fotoOuAvatar(usuario?.foto, nome),
    profissao: especialidades.join(' | '),
    especialidades,
    nota: notaMedia(avaliacoes),
    totalAvaliacoes: avaliacoes.length,
    cidade: cidade?.nome ?? '',
    estado: (cidade?.uf ?? 'al').toUpperCase(),
    bairrosAtendidos: prestador.atendeCidadeToda
      ? BAIRROS.filter((b) => b.cidadeId === prestador.cidadeId).length
      : prestador.bairroIds.length,
    atendeCidadeToda: prestador.atendeCidadeToda,
    precoBase: precos.length ? Math.min(...precos) : null,
    servicosConcluidos: servicosConcluidos(prestador),
    distanciaKm,
  }
}

export function montarSolicitacao(solicitacao: SolicitacaoDB, leitorUuid: string): Solicitacao {
  const contratador = usuarioPorUuid(solicitacao.contratadorUuid)
  const prestador = banco().prestadores.find((p) => p.id === solicitacao.prestadorId)
  const usuarioPrestador = prestador ? usuarioPorUuid(prestador.usuarioUuid) : undefined
  const nomeContratador = contratador?.nome ?? 'Usuário removido'
  const nomePrestador = usuarioPrestador?.nome ?? 'Prestador removido'

  const avaliacao = (alvo: AvaliacaoDB['alvo']) => {
    const encontrada = banco().avaliacoes.find(
      (a) => a.solicitacaoId === solicitacao.id && a.alvo === alvo,
    )
    return encontrada ? montarAvaliacao(encontrada) : null
  }

  return {
    id: solicitacao.id,
    papel: solicitacao.contratadorUuid === leitorUuid ? 'contratador' : 'prestador',
    status: solicitacao.status,
    criadaEm: solicitacao.criadaEm,
    especialidade: solicitacao.especialidade,
    servico: solicitacao.servico,
    descricao: solicitacao.descricao,
    bairro: solicitacao.bairro,
    cidade: solicitacao.cidade,
    horarios: solicitacao.horarios,
    anexos: solicitacao.anexos,
    contratador: {
      uuid: solicitacao.contratadorUuid,
      nome: nomeContratador,
      foto: fotoOuAvatar(contratador?.foto, nomeContratador),
      contato: contratador?.contato ?? '',
    },
    prestador: {
      id: solicitacao.prestadorId,
      uuid: prestador?.usuarioUuid ?? '',
      nome: nomePrestador,
      foto: fotoOuAvatar(usuarioPrestador?.foto, nomePrestador),
      contato: usuarioPrestador?.contato ?? '',
      profissao: solicitacao.especialidade,
    },
    resposta: solicitacao.resposta,
    decididaEm: solicitacao.decididaEm,
    finalizadaEm: solicitacao.finalizadaEm,
    canceladaEm: solicitacao.canceladaEm,
    avaliacaoDoContratador: avaliacao('prestador'),
    avaliacaoDoPrestador: avaliacao('contratador'),
  }
}
