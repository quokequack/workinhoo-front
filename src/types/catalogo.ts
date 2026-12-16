export interface EspecialidadeCatalogo {
  id: number
  nome: string
  categoria: string
}

export interface CategoriaServico {
  id?: number
  slug: string
  nome: string
  descricao: string
  imagem: string
  especialidades: EspecialidadeCatalogo[]
  totalPrestadores: number
}

export interface BairroCatalogo {
  id: number
  nome: string
  cidadeId: number
  latitude: number
  longitude: number
}
