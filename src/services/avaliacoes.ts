import api from '@/services/api'
import type { Notificacao } from '@/types/notificacao'
import type { Solicitacao } from '@/types/solicitacao'

export interface NovaAvaliacao {
  solicitacao_id: number
  nota: number
  texto: string
  tags: string[]
}

export async function enviarAvaliacao(dados: NovaAvaliacao): Promise<Solicitacao> {
  const { data } = await api.post<Solicitacao>('api/avaliacoes', dados)
  return data
}

export async function listarNotificacoes(): Promise<Notificacao[]> {
  const { data } = await api.get<Notificacao[]>('api/notificacoes')
  return data
}

export async function marcarNotificacoesComoLidas(ids: string[]): Promise<Notificacao[]> {
  const { data } = await api.put<Notificacao[]>('api/notificacoes/lidas', { ids })
  return data
}
