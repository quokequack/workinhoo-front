export type TipoNotificacao =
  | 'nova-solicitacao'
  | 'orcamento-recebido'
  | 'orcamento-aceito'
  | 'orcamento-recusado'
  | 'solicitacao-cancelada'
  | 'servico-concluido'
  | 'avaliar'
  | 'avaliacao-recebida'

export interface Notificacao {
  id: string
  tipo: TipoNotificacao
  titulo: string
  texto: string
  criadaEm: string
  solicitacaoId: number | null
  lida: boolean
}
