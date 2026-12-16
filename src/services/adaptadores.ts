import type {
  Avaliacao,
  PortfolioItem,
  Prestador,
  PrestadorResumo,
  PrecosReferencia,
  ServicoOferecido,
} from '@/types/prestador'

export interface PortfolioApi {
  uuid: string
  descricao: string
  titulo?: string
  categorias?: string[]
  midia_url: string | null
  tipo_midia?: 'imagem' | 'video'
  created_at?: string | null
}
export interface PrestadorApi {
  id: number
  uuid: string
  usuario_uuid?: string
  nome: string
  foto_url: string
  cidade: { id: number; nome: string; uf: string }
  bairros: { id: number; nome: string }[]
  atende_cidade_toda: boolean
  especialidades: {
    id: number
    nome: string
    preco_base?: number | string | null
    servicos?: (string | ServicoOferecido)[]
    servicos_detalhados?: ServicoOferecido[]
  }[]
  nota_media: number | string
  qtd_avaliacoes: number
  qtd_servicos_concluidos?: number
  preco_base?: number | string | null
  distancia_km?: number | string | null
  descricao?: string
  instagram?: string | null
  portfolio?: PortfolioApi[]
  avaliacoes?: {
    id: number
    nota: number
    comentario: string | null
    autor: string
    avatar_url?: string
    created_at: string
    tags?: string[]
  }[]
  precos_referencia?: PrecosReferencia
  formas_pagamento?: string[]
  extras?: ServicoOferecido[]
  localizacao?: { latitude: number; longitude: number } | null
  membro_desde?: string
}
function numeroOpcional(valor: number | string | null | undefined): number | null {
  if (valor === null || valor === undefined || valor === '') return null
  const numero = Number(valor)
  if (!Number.isFinite(numero)) return null
  return numero
}
export function adaptarPortfolio(item: PortfolioApi | PortfolioItem): PortfolioItem {
  if ('imagemUrl' in item) return item
  return {
    id: item.uuid,
    imagemUrl: item.midia_url ?? '',
    titulo: item.titulo ?? item.descricao,
    descricao: item.descricao,
    alt: item.titulo ?? item.descricao,
    categorias: item.categorias ?? [],
    data: item.created_at ?? '',
    tipoMidia: item.tipo_midia ?? 'imagem',
  }
}
export function adaptarResumo(item: PrestadorApi | PrestadorResumo): PrestadorResumo {
  if ('foto' in item) return item
  const especialidades = item.especialidades.map((especialidade) => especialidade.nome)
  const precos = item.especialidades
    .map((especialidade) => numeroOpcional(especialidade.preco_base))
    .filter((valor): valor is number => valor !== null)
  let precoBase = numeroOpcional(item.preco_base)
  if (precos.length) precoBase = Math.min(...precos)
  return {
    id: item.id,
    nome: item.nome,
    foto: item.foto_url,
    profissao: especialidades.join(' | '),
    especialidades,
    nota: Number(item.nota_media ?? 0),
    totalAvaliacoes: Number(item.qtd_avaliacoes ?? 0),
    cidade: item.cidade.nome,
    estado: item.cidade.uf,
    bairrosAtendidos: item.bairros.length,
    atendeCidadeToda: item.atende_cidade_toda,
    precoBase,
    servicosConcluidos: Number(item.qtd_servicos_concluidos ?? 0),
    distanciaKm: numeroOpcional(item.distancia_km),
  }
}
export function adaptarPrestador(item: PrestadorApi | Prestador): Prestador {
  if ('fotoPerfil' in item) return item
  const resumo = adaptarResumo(item)
  const avaliacoes: Avaliacao[] = (item.avaliacoes ?? []).map((avaliacao) => ({
    id: avaliacao.id,
    nota: Number(avaliacao.nota),
    texto: avaliacao.comentario ?? '',
    autor: avaliacao.autor,
    avatarUrl: avaliacao.avatar_url ?? '',
    data: avaliacao.created_at,
    tags: avaliacao.tags ?? [],
  }))
  return {
    id: item.id,
    usuarioUuid: item.usuario_uuid ?? '',
    nome: item.nome,
    roles: resumo.especialidades,
    nota: resumo.nota,
    totalAvaliacoes: resumo.totalAvaliacoes,
    instagram: item.instagram ?? '',
    fotoPerfil: item.foto_url,
    bio: item.descricao ?? '',
    area: {
      cidadeId: item.cidade.id,
      cidade: item.cidade.nome,
      estado: item.cidade.uf,
      atendeCidadeToda: item.atende_cidade_toda,
      bairroIds: item.bairros.map((bairro) => bairro.id),
      bairros: item.bairros.map((bairro) => bairro.nome),
    },
    especialidades: item.especialidades.map((especialidade) => ({
      id: especialidade.id,
      nome: especialidade.nome,
      precoBase: numeroOpcional(especialidade.preco_base),
      servicos: (especialidade.servicos_detalhados ?? especialidade.servicos ?? []).map(
        (servico) => {
          if (typeof servico === 'string') return { nome: servico, preco: null }
          return { nome: servico.nome, preco: numeroOpcional(servico.preco) }
        },
      ),
    })),
    portfolio: (item.portfolio ?? []).map(adaptarPortfolio),
    avaliacoes,
    precosReferencia: item.precos_referencia ?? {
      hora: null,
      diaria: null,
      quinzena: null,
      mes: null,
    },
    formasPagamento: item.formas_pagamento ?? [],
    extras: item.extras ?? [],
    localizacao: item.localizacao ?? null,
    servicosConcluidos: resumo.servicosConcluidos,
    membroDesde: item.membro_desde ?? '',
  }
}
