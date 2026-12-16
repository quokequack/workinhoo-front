import {
  banco,
  definirEmailEmRecuperacao,
  emailEmRecuperacao,
  encerrarSessao,
  iniciarSessao,
  proximoId,
  salvar,
  type UsuarioDB,
} from '@/mocks/api/banco'
import {
  BAIRROS,
  CATEGORIAS,
  CIDADES,
  ESPECIALIDADES,
  especialidadePorId,
} from '@/mocks/api/catalogo'
import {
  arquivoParaDataUrl,
  booleano,
  erroDeCampo,
  falha,
  lista,
  numero,
  ok,
  semConteudo,
  texto,
  type Corpo,
  type Requisicao,
} from '@/mocks/api/http'
import {
  avaliacoesRecebidas,
  montarAvaliacao,
  montarPrestador,
  montarUsuario,
  notaMedia,
  prestadorDoUsuario,
} from '@/mocks/api/montadores'
import type { Rota } from '@/mocks/api/rotas'
import { verificarRequisitosSenha, senhaEhForte } from '@/utils/senha'

export const CODIGO_DEMO = '12345678'

function exigirUsuario(usuario: UsuarioDB | null): UsuarioDB {
  if (!usuario) throw falha(401, 'Unauthenticated.')
  return usuario
}

function exigirPrestador(usuario: UsuarioDB | null) {
  const logado = exigirUsuario(usuario)
  const prestador = prestadorDoUsuario(logado.uuid)
  if (!prestador) throw falha(403, 'Esta ação é exclusiva para prestadores.')
  return { usuario: logado, prestador }
}

function validarSenhaForte(senha: string) {
  if (!senhaEhForte(verificarRequisitosSenha(senha))) {
    throw erroDeCampo(
      'senha',
      'A senha precisa ter 8 caracteres, letra maiúscula, minúscula, número e símbolo.',
    )
  }
}

function lerEspecialidadesCadastro(valor: unknown) {
  if (!valor || typeof valor !== 'object') return []
  return Object.entries(valor as Record<string, unknown>)
    .map(([id, subs]) => ({
      id: Number(id),
      precoBase: null,
      servicos: lista<string>(subs)
        .filter((s) => typeof s === 'string' && s !== '[]' && s.trim() !== '')
        .map((nome) => ({ nome: nome.trim(), preco: null })),
    }))
    .filter((e) => especialidadePorId(e.id))
}

function dadosPrestador(corpo: Corpo) {
  const cidadeId = numero(corpo, 'cidade_id')
  const atendeCidadeToda = booleano(corpo, 'atende_cidade_toda')
  const bairroIds = lista(corpo.bairros).map(Number).filter(Number.isFinite)
  const descricao = texto(corpo, 'descricao')

  if (!descricao) throw erroDeCampo('descricao', 'Conte um pouco sobre o seu trabalho.')
  if (!cidadeId || !CIDADES.some((c) => c.id === cidadeId)) {
    throw erroDeCampo('cidade_id', 'Selecione uma cidade válida.')
  }
  if (!atendeCidadeToda && bairroIds.length === 0) {
    throw erroDeCampo('bairros', 'Selecione ao menos um bairro ou marque a cidade toda.')
  }

  return {
    descricao,
    instagram: texto(corpo, 'instagram'),
    cidadeId,
    atendeCidadeToda,
    bairroIds: atendeCidadeToda ? [] : bairroIds,
    latitude: numero(corpo, 'latitude'),
    longitude: numero(corpo, 'longitude'),
  }
}

async function cadastrar({ corpo, arquivos }: Requisicao) {
  const dadosUsuario = (corpo.usuario ?? {}) as Corpo
  const email = texto(dadosUsuario, 'email').toLowerCase()
  const nome = texto(dadosUsuario, 'nome')
  const senha = texto(dadosUsuario, 'senha')
  const isPrestador = booleano(dadosUsuario, 'is_prestador')

  if (!nome) throw erroDeCampo('usuario.nome', 'Informe seu nome.')
  if (banco().usuarios.some((u) => u.email.toLowerCase() === email)) {
    throw erroDeCampo('usuario.email', 'Este e-mail já está cadastrado.')
  }
  validarSenhaForte(senha)

  const arquivoFoto = arquivos['usuario.foto']?.[0]
  const foto = arquivoFoto ? await arquivoParaDataUrl(arquivoFoto, 360) : ''

  const usuario: UsuarioDB = {
    uuid: crypto.randomUUID(),
    nome,
    email,
    senha,
    contato: texto(dadosUsuario, 'contato').replace(/\D/g, ''),
    foto,
    is_prestador: isPrestador,
    email_verificado: false,
    criado_em: new Date().toISOString(),
  }

  const novoPrestador = isPrestador
    ? {
        id: proximoId(banco().prestadores),
        usuarioUuid: usuario.uuid,
        ...dadosPrestador((corpo.prestador ?? {}) as Corpo),
        especialidades: lerEspecialidadesCadastro(
          ((corpo.prestador ?? {}) as Corpo).especialidades,
        ),
        precosReferencia: { hora: null, diaria: null, quinzena: null, mes: null },
        formasPagamento: ['Pix', 'Dinheiro'],
        extras: [],
      }
    : null

  if (novoPrestador && novoPrestador.especialidades.length === 0) {
    throw erroDeCampo('prestador.especialidades', 'Selecione ao menos uma especialidade.')
  }

  banco().usuarios.push(usuario)
  if (novoPrestador) banco().prestadores.push(novoPrestador)
  salvar()
  return ok({ message: 'Cadastro realizado com sucesso.' }, 201)
}

function entrar({ corpo }: Requisicao) {
  const credencial = texto(corpo, 'credencial').toLowerCase()
  const senha = texto(corpo, 'senha')
  const digitos = credencial.replace(/\D/g, '')
  const usuario = banco().usuarios.find(
    (u) => u.email.toLowerCase() === credencial || (digitos.length >= 10 && u.contato === digitos),
  )
  if (!usuario || usuario.senha !== senha) {
    throw erroDeCampo('credencial', 'E-mail ou senha incorretos.')
  }
  iniciarSessao(usuario.uuid)
  return ok({ message: 'Login realizado.' })
}

function resumoContratador(usuario: UsuarioDB) {
  const minhas = banco().solicitacoes.filter((s) => s.contratadorUuid === usuario.uuid)
  const recebidas = avaliacoesRecebidas(usuario.uuid, 'contratador')
  return {
    solicitacoes: minhas.length,
    emAndamento: minhas.filter((s) => s.status === 'aceita').length,
    concluidas: minhas.filter((s) => s.status === 'concluida').length,
    notaMedia: notaMedia(recebidas),
    totalAvaliacoes: recebidas.length,
  }
}

async function atualizarFoto(usuario: UsuarioDB | null, { arquivos }: Requisicao) {
  const logado = exigirUsuario(usuario)
  const arquivo = arquivos.foto?.[0]
  if (!arquivo) throw erroDeCampo('foto', 'Escolha uma foto.')
  logado.foto = await arquivoParaDataUrl(arquivo, 360)
  salvar()
  return ok(montarUsuario(logado))
}

function excluirConta(usuario: UsuarioDB | null, { corpo }: Requisicao) {
  const logado = exigirUsuario(usuario)
  if (texto(corpo, 'senha') !== logado.senha) throw erroDeCampo('senha', 'Senha incorreta.')

  const dados = banco()
  const prestador = prestadorDoUsuario(logado.uuid)
  dados.usuarios = dados.usuarios.filter((u) => u.uuid !== logado.uuid)
  if (prestador) {
    dados.prestadores = dados.prestadores.filter((p) => p.id !== prestador.id)
    dados.portfolio = dados.portfolio.filter((p) => p.prestadorId !== prestador.id)
  }
  dados.solicitacoes = dados.solicitacoes.filter(
    (s) => s.contratadorUuid !== logado.uuid && s.prestadorId !== prestador?.id,
  )
  dados.avaliacoes = dados.avaliacoes.filter(
    (a) => a.autorUuid !== logado.uuid && a.alvoUuid !== logado.uuid,
  )
  encerrarSessao()
  salvar()
  return semConteudo()
}

export const rotasConta: Rota[] = [
  ['GET', 'sanctum/csrf-cookie', () => semConteudo()],
  ['POST', 'api/signup', (req) => cadastrar(req)],
  ['POST', 'api/auth/login', (req) => entrar(req)],
  [
    'POST',
    'api/auth/logout',
    () => {
      encerrarSessao()
      return semConteudo()
    },
  ],
  ['GET', 'api/auth/me', (_req, usuario) => ok(montarUsuario(exigirUsuario(usuario)))],
  [
    'POST',
    'api/auth/email/verificacao',
    (_req, usuario) => {
      exigirUsuario(usuario)
      return ok({ message: 'Código enviado para o seu e-mail.' })
    },
  ],
  [
    'POST',
    'api/auth/email/verificar',
    ({ corpo }, usuario) => {
      const logado = exigirUsuario(usuario)
      if (texto(corpo, 'codigo').toLowerCase() !== CODIGO_DEMO) {
        throw falha(422, 'Código inválido ou expirado.')
      }
      logado.email_verificado = true
      salvar()
      return ok(montarUsuario(logado))
    },
  ],
  [
    'POST',
    'recuperar-senha/enviar-codigo',
    ({ corpo }) => {
      const email = texto(corpo, 'email').toLowerCase()
      if (!banco().usuarios.some((u) => u.email.toLowerCase() === email)) {
        throw erroDeCampo('email', 'Não encontramos uma conta com este e-mail.')
      }
      definirEmailEmRecuperacao(email)
      return ok({ message: 'Código enviado para o seu e-mail.' })
    },
  ],
  [
    'POST',
    'recuperar-senha/validar',
    ({ corpo }) => {
      if (!emailEmRecuperacao()) throw falha(422, 'Solicite um novo código.')
      if (texto(corpo, 'codigo').toLowerCase() !== CODIGO_DEMO) {
        throw falha(422, 'Código inválido ou expirado.')
      }
      return ok({ message: 'Código validado.' })
    },
  ],
  [
    'POST',
    'recuperar-senha/alterar',
    ({ corpo }) => {
      const email = emailEmRecuperacao()
      const usuario = banco().usuarios.find((u) => u.email.toLowerCase() === email)
      if (!usuario) throw falha(422, 'Solicite um novo código.')
      const senha = texto(corpo, 'senha')
      validarSenhaForte(senha)
      usuario.senha = senha
      definirEmailEmRecuperacao(null)
      salvar()
      return ok({ message: 'Senha alterada com sucesso.' })
    },
  ],

  [
    'GET',
    'api/cidades',
    ({ query }) => {
      const uf = (query.get('uf') ?? 'al').toLowerCase()
      return ok(CIDADES.filter((c) => c.uf === uf).map(({ id, nome }) => ({ id, nome })))
    },
  ],
  [
    'GET',
    'api/bairros',
    ({ query }) => {
      const cidade = Number(query.get('cidade'))
      return ok(
        BAIRROS.filter((b) => b.cidadeId === cidade)
          .sort((a, b) => a.nome.localeCompare(b.nome))
          .map(({ id, nome }) => ({ id, nome })),
      )
    },
  ],
  ['GET', 'api/especialidades', () => ok(ESPECIALIDADES)],
  [
    'GET',
    'api/categorias',
    () =>
      ok(
        CATEGORIAS.map((categoria) => ({
          slug: categoria.slug,
          nome: categoria.nome,
          descricao: categoria.descricao,
          imagem: categoria.imagem,
          especialidades: categoria.especialidades.map((id) => ({
            id,
            nome: especialidadePorId(id)?.nome ?? '',
            categoria: categoria.slug,
          })),
          totalPrestadores: banco().prestadores.filter((p) =>
            p.especialidades.some((e) => categoria.especialidades.includes(e.id)),
          ).length,
        })),
      ),
  ],

  [
    'GET',
    'api/perfil/prestador',
    (_req, usuario) => ok(montarPrestador(exigirPrestador(usuario).prestador)),
  ],
  [
    'GET',
    'api/perfil/resumo',
    (_req, usuario) => {
      const logado = exigirUsuario(usuario)
      return ok(resumoContratador(logado))
    },
  ],
  [
    'GET',
    'api/avaliacoes/recebidas',
    ({ query }, usuario) => {
      const logado = exigirUsuario(usuario)
      const alvo = query.get('como') === 'prestador' ? 'prestador' : 'contratador'
      return ok(avaliacoesRecebidas(logado.uuid, alvo).map(montarAvaliacao))
    },
  ],
  [
    'PUT',
    'api/perfil/usuario',
    ({ corpo }, usuario) => {
      const logado = exigirUsuario(usuario)
      const nome = texto(corpo, 'nome')
      const contato = texto(corpo, 'contato').replace(/\D/g, '')
      if (nome.length < 3) throw erroDeCampo('nome', 'Informe seu nome completo.')
      if (contato.length < 10) throw erroDeCampo('contato', 'Informe um telefone com DDD.')
      logado.nome = nome
      logado.contato = contato
      salvar()
      return ok(montarUsuario(logado))
    },
  ],
  [
    'PUT',
    'api/perfil/email',
    ({ corpo }, usuario) => {
      const logado = exigirUsuario(usuario)
      const email = texto(corpo, 'email').toLowerCase()
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
        throw erroDeCampo('email', 'Informe um e-mail válido.')
      if (banco().usuarios.some((u) => u.uuid !== logado.uuid && u.email.toLowerCase() === email)) {
        throw erroDeCampo('email', 'Este e-mail já está em uso.')
      }
      if (email !== logado.email) {
        logado.email = email
        logado.email_verificado = false
        salvar()
      }
      return ok(montarUsuario(logado))
    },
  ],
  ['POST', 'api/perfil/foto', (req, usuario) => atualizarFoto(usuario, req)],
  [
    'PUT',
    'api/perfil/senha',
    ({ corpo }, usuario) => {
      const logado = exigirUsuario(usuario)
      if (texto(corpo, 'senha_atual') !== logado.senha) {
        throw erroDeCampo('senha_atual', 'A senha atual está incorreta.')
      }
      const senha = texto(corpo, 'senha')
      validarSenhaForte(senha)
      logado.senha = senha
      salvar()
      return ok({ message: 'Senha alterada.' })
    },
  ],
  [
    'PUT',
    'api/perfil/prestador',
    ({ corpo }, usuario) => {
      const { prestador } = exigirPrestador(usuario)
      Object.assign(prestador, dadosPrestador(corpo))
      salvar()
      return ok(montarPrestador(prestador))
    },
  ],
  [
    'PUT',
    'api/perfil/prestador/servicos',
    ({ corpo }, usuario) => {
      const { prestador } = exigirPrestador(usuario)
      const especialidades = lista<Corpo>(corpo.especialidades)
        .map((e) => ({
          id: Number(e.id),
          precoBase: numero(e, 'precoBase'),
          servicos: lista<Corpo>(e.servicos)
            .map((s) => ({ nome: texto(s, 'nome'), preco: numero(s, 'preco') }))
            .filter((s) => s.nome),
        }))
        .filter((e) => especialidadePorId(e.id))
      if (especialidades.length === 0) {
        throw erroDeCampo('especialidades', 'Mantenha ao menos uma especialidade.')
      }
      const precos = (corpo.precosReferencia ?? {}) as Corpo
      prestador.especialidades = especialidades
      prestador.precosReferencia = {
        hora: numero(precos, 'hora'),
        diaria: numero(precos, 'diaria'),
        quinzena: numero(precos, 'quinzena'),
        mes: numero(precos, 'mes'),
      }
      prestador.formasPagamento = lista<string>(corpo.formasPagamento).filter(Boolean)
      prestador.extras = lista<Corpo>(corpo.extras)
        .map((s) => ({ nome: texto(s, 'nome'), preco: numero(s, 'preco') }))
        .filter((s) => s.nome)
      salvar()
      return ok(montarPrestador(prestador))
    },
  ],
  [
    'POST',
    'api/perfil/tornar-prestador',
    ({ corpo }, usuario) => {
      const logado = exigirUsuario(usuario)
      if (prestadorDoUsuario(logado.uuid)) throw falha(422, 'Você já é um prestador.')
      const especialidades = lerEspecialidadesCadastro(corpo.especialidades)
      if (especialidades.length === 0) {
        throw erroDeCampo('especialidades', 'Selecione ao menos uma especialidade.')
      }
      banco().prestadores.push({
        id: proximoId(banco().prestadores),
        usuarioUuid: logado.uuid,
        ...dadosPrestador(corpo),
        especialidades,
        precosReferencia: { hora: null, diaria: null, quinzena: null, mes: null },
        formasPagamento: ['Pix', 'Dinheiro'],
        extras: [],
      })
      logado.is_prestador = true
      salvar()
      return ok(montarUsuario(logado))
    },
  ],
  ['DELETE', 'api/perfil', (req, usuario) => excluirConta(usuario, req)],
]

export { exigirUsuario, exigirPrestador }
