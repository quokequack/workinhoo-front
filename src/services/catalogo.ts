import api from '@/services/api'
import type { CategoriaServico } from '@/types/catalogo'

interface CategoriaApi {
  id: number
  slug: string
  nome: string
  qtd_prestadores: number
  especialidades: { id: number; nome: string }[]
}
const imagens = import.meta.glob<string>('/src/assets/images/categorias/*.webp', {
  eager: true,
  import: 'default',
})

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
  const { data } = await api.get<CategoriaApi[]>('api/categorias-servicos')
  return data.map((categoria) => ({
    id: categoria.id,
    slug: categoria.slug,
    nome: categoria.nome,
    descricao: `Encontre profissionais de ${categoria.nome.toLocaleLowerCase('pt-BR')}.`,
    imagem: imagens[`/src/assets/images/categorias/${categoria.slug}.webp`] ?? '',
    totalPrestadores: categoria.qtd_prestadores,
    especialidades: categoria.especialidades.map((especialidade) => ({
      ...especialidade,
      categoria: categoria.slug,
    })),
  }))
}

export async function buscarBairroProximo(latitude: number, longitude: number) {
  const { data } = await api.get<BairroProximo>('api/bairros/proximo', {
    params: { latitude, longitude },
  })
  return data
}
