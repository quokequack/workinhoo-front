import api from '@/services/api'
import { adaptarPortfolio, type PortfolioApi } from '@/services/adaptadores'
import type { PortfolioItem } from '@/types/prestador'

export interface DadosItemPortfolio {
  titulo: string
  descricao: string
  categorias: string[]
}

export async function adicionarItemPortfolio(
  prestadorId: number,
  dados: DadosItemPortfolio,
  foto: File,
): Promise<PortfolioItem> {
  const formulario = new FormData()
  formulario.append('titulo', dados.titulo)
  formulario.append('descricao', dados.descricao)
  dados.categorias.forEach((categoria, i) => formulario.append(`categorias[${i}]`, categoria))
  formulario.append('midia', foto)
  const { data } = await api.post<PortfolioApi>(
    `api/prestadores/${prestadorId}/portfolios`,
    formulario,
  )
  return adaptarPortfolio(data)
}

export async function editarItemPortfolio(
  id: PortfolioItem['id'],
  dados: DadosItemPortfolio,
): Promise<PortfolioItem> {
  const { data } = await api.put<PortfolioApi>(`api/portfolios/${id}`, dados)
  return adaptarPortfolio(data)
}

export async function trocarFotoPortfolio(id: PortfolioItem['id'], foto: File) {
  const formulario = new FormData()
  formulario.append('midia', foto)
  formulario.append('_method', 'PATCH')
  const { data } = await api.post<PortfolioApi>(`api/portfolios/${id}/foto`, formulario)
  return adaptarPortfolio(data)
}

export async function removerFotoPortfolio(id: PortfolioItem['id']) {
  const { data } = await api.delete<PortfolioApi>(`api/portfolios/${id}/foto`)
  return adaptarPortfolio(data)
}

export async function excluirItemPortfolio(id: PortfolioItem['id']) {
  await api.delete(`api/portfolios/${id}`)
}
