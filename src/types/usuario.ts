export interface AuthUser {
  uuid: string
  nome: string
  email: string
  is_prestador: boolean
  foto?: string | null
  contato?: string
  email_verificado?: boolean
  prestador_id?: number | null
  criado_em?: string
}

export interface ResumoContratador {
  solicitacoes: number
  emAndamento: number
  concluidas: number
  notaMedia: number
  totalAvaliacoes: number
}
