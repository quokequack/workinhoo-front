export interface Solicitacao {
  clienteNome: string
  dataRecebida: string
  servicoSolicitado: string
  localAtendimento?: string
  faixaHorario?: string
  descricao?: string
}
