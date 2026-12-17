import { isAxiosError } from 'axios'

export function mensagemDeErro(
  erro: unknown,
  padrao = 'Algo deu errado. Tente novamente.',
): string {
  if (!isAxiosError(erro)) return padrao
  const dados = erro.response?.data as
    | { message?: string; errors?: Record<string, string[]> }
    | undefined
  const primeiroErro = dados?.errors ? Object.values(dados.errors)[0]?.[0] : undefined
  return primeiroErro ?? dados?.message ?? padrao
}

export function errosDeCampo(erro: unknown): Record<string, string> {
  if (!isAxiosError(erro)) return {}
  const errors = (erro.response?.data as { errors?: Record<string, string[]> } | undefined)?.errors
  if (!errors) return {}
  return Object.fromEntries(
    Object.entries(errors).map(([campo, mensagens]) => [campo, mensagens[0] ?? '']),
  )
}

export function statusDoErro(erro: unknown): number | undefined {
  return isAxiosError(erro) ? erro.response?.status : undefined
}
