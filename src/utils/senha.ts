export interface RequisitosSenha {
  tamanho: boolean
  maiuscula: boolean
  minuscula: boolean
  numero: boolean
  especial: boolean
}

export function verificarRequisitosSenha(senha: string): RequisitosSenha {
  return {
    tamanho: senha.length >= 8,
    maiuscula: /[A-Z]/.test(senha),
    minuscula: /[a-z]/.test(senha),
    numero: /[0-9]/.test(senha),
    especial: /[^A-Za-z0-9]/.test(senha),
  }
}

export function senhaEhForte(requisitos: RequisitosSenha): boolean {
  return Object.values(requisitos).every(Boolean)
}
