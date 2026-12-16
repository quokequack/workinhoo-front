import api from '@/services/api'
import { listarCategorias } from '@/services/catalogo'
import {
  adaptarPortfolio,
  adaptarPrestador,
  adaptarResumo,
  type PortfolioApi,
  type PrestadorApi,
} from '@/services/adaptadores'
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
  page?: number
}
export interface ResultadoBusca {
  itens: PrestadorResumo[]
  total: number
  bairroDetectado: { id: number; nome: string; cidade: string } | null
  pagina?: number
  ultimaPagina?: number
}
interface PaginaApi {
  data: PrestadorApi[]
  meta: { total: number; current_page: number; last_page: number }
  bairroDetectado?: ResultadoBusca['bairroDetectado']
}
async function parametros(filtros: FiltrosBusca) {
  let categoriaId: number | undefined
  if (filtros.categoria) {
    const categorias = await listarCategorias()
    categoriaId = categorias.find((categoria) => categoria.slug === filtros.categoria)?.id
    if (categoriaId === undefined) throw new Error('Categoria não encontrada.')
  }
  return {
    q: filtros.q,
    especialidade_id: filtros.especialidade ?? undefined,
    categoria_id: categoriaId,
    cidade_id: filtros.cidade ?? undefined,
    bairro_id: filtros.bairro ?? undefined,
    latitude: filtros.lat ?? undefined,
    longitude: filtros.lng ?? undefined,
    nota_min: filtros.nota_min ?? undefined,
    ordem: filtros.ordem,
    page: filtros.page,
  }
}
export async function buscarPrestadores(filtros: FiltrosBusca): Promise<ResultadoBusca> {
  const { data } = await api.get<PaginaApi>('api/prestadores', {
    params: await parametros(filtros),
  })
  return {
    itens: data.data.map(adaptarResumo),
    total: data.meta.total,
    pagina: data.meta.current_page,
    ultimaPagina: data.meta.last_page,
    bairroDetectado: data.bairroDetectado ?? null,
  }
}
export async function listarDestaques(): Promise<PrestadorResumo[]> {
  const { data } = await api.get<PrestadorApi[]>('api/prestadores/destaques')
  return data.map(adaptarResumo)
}
export async function listarRanking(filtro: {
  especialidade?: number | null
  categoria?: string | null
}): Promise<PrestadorResumo[]> {
  const { data } = await api.get<PrestadorApi[]>('api/prestadores/destaques', {
    params: await parametros(filtro),
  })
  return data.map(adaptarResumo)
}
export async function buscarPrestador(id: number): Promise<Prestador> {
  const { data } = await api.get<PrestadorApi>(`api/prestadores/${id}`)
  return adaptarPrestador(data)
}
export async function buscarAvaliacaoPendente(prestadorId: number): Promise<number | null> {
  const { data } = await api.get<{ solicitacaoId: number | null }>(
    `api/prestadores/${prestadorId}/avaliacao-pendente`,
  )
  return data.solicitacaoId
}
export async function listarPortfolio(prestadorId: number): Promise<PortfolioItem[]> {
  const { data } = await api.get<PortfolioApi[]>(`api/prestadores/${prestadorId}/portfolios`)
  return data.map(adaptarPortfolio)
}
