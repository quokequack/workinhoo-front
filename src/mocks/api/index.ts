import {
  AxiosError,
  AxiosHeaders,
  type AxiosInstance,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios'
import { EspacoInsuficienteError, ouvirOutrasAbas, usuarioDaSessao } from '@/mocks/api/banco'
import { falha, lerFormulario, RespostaSimulada, type Corpo } from '@/mocks/api/http'
import { encontrarRota } from '@/mocks/api/rotas'

function esperar() {
  return new Promise((resolver) => setTimeout(resolver, 220 + Math.random() * 380))
}

function normalizarCaminho(config: InternalAxiosRequestConfig) {
  const bruto = config.url ?? ''
  const url = new URL(bruto, 'http://simulado.local/')
  const parametros = new URLSearchParams(url.search)
  Object.entries((config.params ?? {}) as Record<string, unknown>).forEach(([chave, valor]) => {
    if (valor === undefined || valor === null || valor === '') return
    if (Array.isArray(valor)) valor.forEach((v) => parametros.append(chave, String(v)))
    else parametros.set(chave, String(valor))
  })
  return { caminho: url.pathname.replace(/^\/+|\/+$/g, ''), query: parametros }
}

function lerCorpo(dados: unknown): { corpo: Corpo; arquivos: Record<string, File[]> } {
  if (dados instanceof FormData) return lerFormulario(dados)
  if (typeof dados === 'string' && dados) {
    try {
      return { corpo: JSON.parse(dados) as Corpo, arquivos: {} }
    } catch {
      return { corpo: {}, arquivos: {} }
    }
  }
  if (dados && typeof dados === 'object') return { corpo: dados as Corpo, arquivos: {} }
  return { corpo: {}, arquivos: {} }
}

async function responder(config: InternalAxiosRequestConfig): Promise<RespostaSimulada> {
  const metodo = (config.method ?? 'get').toUpperCase()
  const { caminho, query } = normalizarCaminho(config)
  const rota = encontrarRota(metodo, caminho)
  if (!rota) return falha(404, `Rota simulada não encontrada: ${metodo} /${caminho}`)

  try {
    const { corpo, arquivos } = lerCorpo(config.data)
    return await rota.manipulador(
      { metodo, caminho, parametros: rota.parametros, query, corpo, arquivos },
      usuarioDaSessao(),
    )
  } catch (erro) {
    if (erro instanceof RespostaSimulada) return erro
    if (erro instanceof EspacoInsuficienteError) {
      return falha(413, 'O armazenamento do navegador está cheio. Use imagens menores.')
    }
    return falha(500, 'Erro inesperado na API simulada.')
  }
}

async function adaptadorSimulado(config: InternalAxiosRequestConfig): Promise<AxiosResponse> {
  await esperar()
  const resultado = await responder(config)
  const resposta: AxiosResponse = {
    data: resultado.dados,
    status: resultado.status,
    statusText: String(resultado.status),
    headers: new AxiosHeaders({ 'content-type': 'application/json' }),
    config,
    request: {},
  }

  if (resultado.status >= 400) {
    throw new AxiosError(
      `Request failed with status code ${resultado.status}`,
      resultado.status >= 500 ? AxiosError.ERR_BAD_RESPONSE : AxiosError.ERR_BAD_REQUEST,
      config,
      {},
      resposta,
    )
  }

  return resposta
}

export function ativarApiSimulada(instancia: AxiosInstance) {
  instancia.defaults.adapter = adaptadorSimulado
  ouvirOutrasAbas()
}
