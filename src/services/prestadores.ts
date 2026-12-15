import api from '@/services/api'
import type { PortfolioItem, Prestador, PrestadorResumo } from '@/types/prestador'

export type OrdemBusca = 'relevancia' | 'nota' | 'avaliacoes' | 'preco' | 'distancia'

export interface FiltrosBusca {
  q?: string
  especialidade?: number | null
  categoria?: string | null
  cidade?: number | null
  bairro?: number | null
  lat?: number | null
  lng?: number | null
  nota_min?: number | null
  ordem?: OrdemBusca
}

export interface ResultadoBusca {
  itens: PrestadorResumo[]
  total: number
  bairroDetectado: { id: number; nome: string; cidade: string } | null
}

export async function buscarPrestadores(filtros: FiltrosBusca): Promise<ResultadoBusca> {
  const { data } = await api.get<ResultadoBusca>('api/prestadores', { params: filtros })
  return data
}

export async function listarDestaques(): Promise<PrestadorResumo[]> {
  const { data } = await api.get<PrestadorResumo[]>('api/prestadores/destaques')
  return data
}

export async function listarRanking(filtro: {
  especialidade?: number | null
  categoria?: string | null
}): Promise<PrestadorResumo[]> {
  const { data } = await api.get<PrestadorResumo[]>('api/prestadores/ranking', { params: filtro })
  return data
}

export async function buscarPrestador(id: number): Promise<Prestador> {
  const { data } = await api.get<Prestador>(`api/prestadores/${id}`)
  return data
}

export async function buscarAvaliacaoPendente(prestadorId: number): Promise<number | null> {
  const { data } = await api.get<{ solicitacaoId: number | null }>(
    `api/prestadores/${prestadorId}/avaliacao-pendente`,
  )
  return data.solicitacaoId
}

export async function listarPortfolio(prestadorId: number): Promise<PortfolioItem[]> {
  const { data } = await api.get<PortfolioItem[]>(`api/prestadores/${prestadorId}/portfolios`)
  return data
}
