import api from '@/services/api'
import type { CategoriaServico } from '@/types/catalogo'

export interface Opcao<T> {
  value: T
  label: string
}

interface ItemCatalogo {
  id: number
  nome: string
}

export interface BairroProximo {
  id: number
  nome: string
  cidadeId: number
  cidade: string
}

export async function listarCidades(uf = 'al'): Promise<Opcao<number>[]> {
  const { data } = await api.get<ItemCatalogo[]>('api/cidades', { params: { uf } })
  return data.map((c) => ({ value: c.id, label: c.nome }))
}

export async function listarBairros(cidadeId: number): Promise<Opcao<number>[]> {
  const { data } = await api.get<ItemCatalogo[]>('api/bairros', { params: { cidade: cidadeId } })
  return data.map((b) => ({ value: b.id, label: b.nome }))
}

export async function listarEspecialidades(): Promise<Opcao<string>[]> {
  const { data } = await api.get<ItemCatalogo[]>('api/especialidades')
  return data.map((e) => ({ value: String(e.id), label: e.nome }))
}

export async function listarCategorias(): Promise<CategoriaServico[]> {
  const { data } = await api.get<CategoriaServico[]>('api/categorias')
  return data
}

export async function buscarBairroProximo(latitude: number, longitude: number) {
  const { data } = await api.get<BairroProximo>('api/bairros/proximo', {
    params: { lat: latitude, lng: longitude },
  })
  return data
}
