export type Corpo = Record<string, unknown>

export interface Requisicao {
  metodo: string
  caminho: string
  parametros: Record<string, string>
  query: URLSearchParams
  corpo: Corpo
  arquivos: Record<string, File[]>
}

export class RespostaSimulada {
  constructor(
    public status: number,
    public dados: unknown,
  ) {}
}

export function ok(dados: unknown = null, status = 200) {
  return new RespostaSimulada(status, dados)
}

export function semConteudo() {
  return new RespostaSimulada(204, '')
}

export function falha(status: number, message: string, errors?: Record<string, string[]>) {
  return new RespostaSimulada(status, errors ? { message, errors } : { message })
}

export function erroDeCampo(campo: string, mensagem: string) {
  return falha(422, mensagem, { [campo]: [mensagem] })
}

function definirCaminho(alvo: Corpo, chaves: string[], valor: unknown) {
  let atual: Corpo = alvo
  chaves.forEach((chave, i) => {
    const ultima = i === chaves.length - 1
    if (ultima) {
      atual[chave] = valor
      return
    }
    if (typeof atual[chave] !== 'object' || atual[chave] === null) atual[chave] = {}
    atual = atual[chave] as Corpo
  })
}

export function lerFormulario(formulario: FormData) {
  const corpo: Corpo = {}
  const arquivos: Record<string, File[]> = {}

  formulario.forEach((valor, nome) => {
    const chaves = nome
      .replace(/\]/g, '')
      .split('[')
      .filter((c) => c !== '')
    if (valor instanceof File) {
      const raiz = chaves.join('.')
      arquivos[raiz.replace(/\.\d+$/, '')] = [
        ...(arquivos[raiz.replace(/\.\d+$/, '')] ?? []),
        valor,
      ]
      return
    }
    definirCaminho(corpo, chaves, valor)
  })

  return { corpo, arquivos }
}

export function texto(corpo: Corpo, campo: string): string {
  const valor = corpo[campo]
  return typeof valor === 'string'
    ? valor.trim()
    : valor === undefined || valor === null
      ? ''
      : String(valor)
}

export function numero(corpo: Corpo, campo: string): number | null {
  const valor = corpo[campo]
  if (valor === null || valor === undefined || valor === '') return null
  const convertido = Number(valor)
  return Number.isFinite(convertido) ? convertido : null
}

export function booleano(corpo: Corpo, campo: string): boolean {
  const valor = corpo[campo]
  return valor === true || valor === 1 || valor === '1' || valor === 'true'
}

export function lista<T = unknown>(valor: unknown): T[] {
  if (Array.isArray(valor)) return valor as T[]
  if (valor && typeof valor === 'object') return Object.values(valor) as T[]
  return []
}

export async function arquivoParaDataUrl(arquivo: File, ladoMaximo = 720): Promise<string> {
  if (!arquivo.type.startsWith('image/')) {
    throw falha(422, 'Envie uma imagem nos formatos JPG, PNG ou WEBP.', {
      foto: ['Envie uma imagem nos formatos JPG, PNG ou WEBP.'],
    })
  }

  const imagem = await createImageBitmap(arquivo)
  const escala = Math.min(1, ladoMaximo / Math.max(imagem.width, imagem.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(imagem.width * escala)
  canvas.height = Math.round(imagem.height * escala)
  canvas.getContext('2d')?.drawImage(imagem, 0, 0, canvas.width, canvas.height)
  imagem.close()
  return canvas.toDataURL('image/webp', 0.82)
}
