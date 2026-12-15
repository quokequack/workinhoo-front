import { iniciais } from '@/utils/formatos'

const PALETA = [
  ['#3e3aa8', '#a6a4df'],
  ['#25936e', '#9ee6ce'],
  ['#333088', '#e4e9f1'],
  ['#1d7258', '#e7f4eb'],
  ['#6b68ca', '#f5f7fa'],
]

export function avatarPadrao(nome: string): string {
  const soma = [...nome].reduce((total, letra) => total + letra.charCodeAt(0), 0)
  const [fundo, texto] = PALETA[soma % PALETA.length] ?? PALETA[0]!
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="${fundo}"/><text x="48" y="50" dominant-baseline="middle" text-anchor="middle" font-family="Poppins, Arial, sans-serif" font-size="36" font-weight="600" fill="${texto}">${iniciais(nome) || '?'}</text></svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

export function fotoOuAvatar(foto: string | null | undefined, nome: string): string {
  return foto ? foto : avatarPadrao(nome)
}
