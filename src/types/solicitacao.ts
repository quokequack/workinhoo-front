import type { Avaliacao } from '@/types/prestador'

export type StatusSolicitacao =
  | 'aguardando'
  | 'respondida'
  | 'aceita'
  | 'recusada'
  | 'concluida'
  | 'cancelada'

export type PapelSolicitacao = 'contratador' | 'prestador'

export interface ParteSolicitacao {
  uuid: string
  nome: string
  foto: string
  contato: string
}

export interface PrestadorSolicitacao extends ParteSolicitacao {
  id: number
  profissao: string
}

export interface RespostaOrcamento {
  valor: number
  observacao: string
  respondidaEm: string
}

export interface Solicitacao {
  acordoId?: number | null
  reciboId?: number | null
  id: number
  papel: PapelSolicitacao
  status: StatusSolicitacao
  criadaEm: string
  especialidade: string
  servico: string | null
  descricao: string
  bairro: string
  cidade: string
  horarios: string[]
  anexos: string[]
  contratador: ParteSolicitacao
  prestador: PrestadorSolicitacao
  resposta: RespostaOrcamento | null
  decididaEm: string | null
  finalizadaEm: string | null
  canceladaEm: string | null
  avaliacaoDoContratador: Avaliacao | null
  avaliacaoDoPrestador: Avaliacao | null
}

export interface NovaSolicitacao {
  prestador_id: number
  especialidade: string
  servico: string | null
  descricao: string
  bairro: string
  cidade: string
  horarios: string[]
  anexos: File[]
}

export interface Recibo {
  numero: string
  emitidoEm: string
  solicitacao: Solicitacao
}
