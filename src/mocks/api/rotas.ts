import type { UsuarioDB } from '@/mocks/api/banco'
import type { Requisicao, RespostaSimulada } from '@/mocks/api/http'
import { rotasConta } from '@/mocks/api/rotas-conta'
import { rotasServicos } from '@/mocks/api/rotas-servicos'

export type Manipulador = (
  requisicao: Requisicao,
  usuario: UsuarioDB | null,
) => RespostaSimulada | Promise<RespostaSimulada>

export type Rota = [string, string, Manipulador]

interface RotaCompilada {
  metodo: string
  padrao: RegExp
  nomes: string[]
  manipulador: Manipulador
}

let compiladas: RotaCompilada[] | null = null

function compilar(): RotaCompilada[] {
  return [...rotasConta, ...rotasServicos].map(([metodo, caminho, manipulador]) => {
    const nomes: string[] = []
    const fonte = caminho.replace(/:([a-z]+)/gi, (_trecho, nome: string) => {
      nomes.push(nome)
      return '([^/]+)'
    })
    return { metodo, padrao: new RegExp(`^${fonte}$`), nomes, manipulador }
  })
}

export function encontrarRota(metodo: string, caminho: string) {
  compiladas ??= compilar()
  for (const rota of compiladas) {
    if (rota.metodo !== metodo) continue
    const resultado = rota.padrao.exec(caminho)
    if (!resultado) continue
    const parametros: Record<string, string> = {}
    rota.nomes.forEach((nome, i) => {
      parametros[nome] = decodeURIComponent(resultado[i + 1] ?? '')
    })
    return { manipulador: rota.manipulador, parametros }
  }
  return null
}
