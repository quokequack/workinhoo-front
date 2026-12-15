import api from '@/services/api'

export interface Opcao<T> {
  value: T
  label: string
}

interface ItemCatalogo {
  id: number
  nome: string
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
