export interface ServicoOferecido {
  nome: string
  preco: number | null
}

export interface Especialidade {
  id: number
  nome: string
  precoBase: number | null
  servicos: ServicoOferecido[]
}

export interface AreaAtendida {
  cidadeId: number
  cidade: string
  estado: string
  atendeCidadeToda: boolean
  bairroIds: number[]
  bairros: string[]
}

export interface Avaliacao {
  id: number
  nota: number
  texto: string
  autor: string
  avatarUrl: string
  data: string
  tags?: string[]
}

export interface PortfolioItem {
  tipoMidia?: 'imagem' | 'video'
  id: number | string
  imagemUrl: string
  alt: string
  titulo: string
  descricao: string
  data: string
  categorias: string[]
}

export interface PrecosReferencia {
  hora: number | null
  diaria: number | null
  quinzena: number | null
  mes: number | null
}

export interface Localizacao {
  latitude: number
  longitude: number
}

export interface Prestador {
  id: number
  usuarioUuid: string
  nome: string
  roles: string[]
  nota: number
  totalAvaliacoes: number
  instagram: string
  fotoPerfil: string
  bio: string
  area: AreaAtendida
  especialidades: Especialidade[]
  portfolio: PortfolioItem[]
  avaliacoes: Avaliacao[]
  precosReferencia: PrecosReferencia
  formasPagamento: string[]
  extras: ServicoOferecido[]
  localizacao: Localizacao | null
  servicosConcluidos: number
  membroDesde: string
}

export interface PrestadorResumo {
  id: number
  nome: string
  foto: string
  profissao: string
  especialidades: string[]
  nota: number
  totalAvaliacoes: number
  cidade: string
  estado: string
  bairrosAtendidos: number
  atendeCidadeToda: boolean
  precoBase: number | null
  servicosConcluidos: number
  distanciaKm: number | null
}

export interface BarraRating {
  nota: number
  count: number
  percentual: number
}
