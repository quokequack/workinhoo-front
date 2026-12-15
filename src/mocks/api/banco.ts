import type { PrecosReferencia, ServicoOferecido } from '@/types/prestador'
import type { StatusSolicitacao } from '@/types/solicitacao'
import { criarSemente } from '@/mocks/api/semente'
import { avisarDadosAlterados } from '@/utils/eventos'

export interface UsuarioDB {
  uuid: string
  nome: string
  email: string
  senha: string
  contato: string
  foto: string
  is_prestador: boolean
  email_verificado: boolean
  criado_em: string
}

export interface EspecialidadePrestadorDB {
  id: number
  precoBase: number | null
  servicos: ServicoOferecido[]
}

export interface PrestadorDB {
  id: number
  usuarioUuid: string
  descricao: string
  instagram: string
  cidadeId: number
  atendeCidadeToda: boolean
  bairroIds: number[]
  latitude: number | null
  longitude: number | null
  especialidades: EspecialidadePrestadorDB[]
  precosReferencia: PrecosReferencia
  formasPagamento: string[]
  extras: ServicoOferecido[]
}

export interface PortfolioDB {
  id: string
  prestadorId: number
  titulo: string
  descricao: string
  imagem: string
  categorias: string[]
  criadoEm: string
}

export interface RespostaDB {
  valor: number
  observacao: string
  respondidaEm: string
}

export interface SolicitacaoDB {
  id: number
  contratadorUuid: string
  prestadorId: number
  especialidade: string
  servico: string | null
  descricao: string
  bairro: string
  cidade: string
  horarios: string[]
  anexos: string[]
  status: StatusSolicitacao
  criadaEm: string
  resposta: RespostaDB | null
  decididaEm: string | null
  finalizadaEm: string | null
  canceladaEm: string | null
}

export interface AvaliacaoDB {
  id: number
  solicitacaoId: number | null
  autorUuid: string
  alvoUuid: string
  alvo: 'prestador' | 'contratador'
  nota: number
  texto: string
  tags: string[]
  criadaEm: string
}

export interface Banco {
  versao: number
  usuarios: UsuarioDB[]
  prestadores: PrestadorDB[]
  portfolio: PortfolioDB[]
  solicitacoes: SolicitacaoDB[]
  avaliacoes: AvaliacaoDB[]
  notificacoesLidas: Record<string, string[]>
}

export const VERSAO_BANCO = 1
const CHAVE_BANCO = 'workinhoo:api-simulada'
const CHAVE_SESSAO = 'workinhoo:sessao-simulada'
const CHAVE_RECUPERACAO = 'workinhoo:recuperacao-simulada'

let cache: Banco | null = null

function carregar(): Banco {
  try {
    const bruto = localStorage.getItem(CHAVE_BANCO)
    if (bruto) {
      const banco = JSON.parse(bruto) as Banco
      if (banco.versao === VERSAO_BANCO) return banco
    }
  } catch {
    localStorage.removeItem(CHAVE_BANCO)
  }
  const novo = criarSemente()
  localStorage.setItem(CHAVE_BANCO, JSON.stringify(novo))
  return novo
}

export function banco(): Banco {
  if (!cache) cache = carregar()
  return cache
}

export class EspacoInsuficienteError extends Error {}

export function salvar() {
  if (!cache) return
  try {
    localStorage.setItem(CHAVE_BANCO, JSON.stringify(cache))
  } catch {
    cache = carregar()
    throw new EspacoInsuficienteError('Sem espaço para salvar os dados simulados.')
  }
  avisarDadosAlterados()
}

export function restaurarBanco() {
  cache = criarSemente()
  localStorage.setItem(CHAVE_BANCO, JSON.stringify(cache))
  sessionStorage.removeItem(CHAVE_SESSAO)
  avisarDadosAlterados()
}

export function usuarioDaSessao(): UsuarioDB | null {
  const uuid = sessionStorage.getItem(CHAVE_SESSAO)
  if (!uuid) return null
  return banco().usuarios.find((u) => u.uuid === uuid) ?? null
}

export function iniciarSessao(uuid: string) {
  sessionStorage.setItem(CHAVE_SESSAO, uuid)
}

export function encerrarSessao() {
  sessionStorage.removeItem(CHAVE_SESSAO)
}

export function emailEmRecuperacao(): string | null {
  return sessionStorage.getItem(CHAVE_RECUPERACAO)
}

export function definirEmailEmRecuperacao(email: string | null) {
  if (email) sessionStorage.setItem(CHAVE_RECUPERACAO, email)
  else sessionStorage.removeItem(CHAVE_RECUPERACAO)
}

export function ouvirOutrasAbas() {
  window.addEventListener('storage', (evento) => {
    if (evento.key !== CHAVE_BANCO) return
    cache = null
    avisarDadosAlterados()
  })
}

export function proximoId(lista: { id: number }[]): number {
  return lista.reduce((maior, item) => Math.max(maior, item.id), 0) + 1
}
