export function formatarMoeda(valor: number | null | undefined): string {
  if (valor === null || valor === undefined) return ''
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export function formatarTelefone(valor: string | null | undefined): string {
  const digitos = (valor ?? '').replace(/\D/g, '').slice(0, 11)
  if (digitos.length > 10) return digitos.replace(/^(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3')
  if (digitos.length > 6) return digitos.replace(/^(\d{2})(\d{4})(\d{1,4})$/, '($1) $2-$3')
  if (digitos.length > 2) return digitos.replace(/^(\d{2})(\d+)$/, '($1) $2')
  return digitos
}

export function iniciais(nome: string): string {
  const partes = nome.trim().split(/\s+/).filter(Boolean)
  const primeira = partes[0]?.charAt(0) ?? ''
  const ultima = partes.length > 1 ? (partes.at(-1)?.charAt(0) ?? '') : ''
  return `${primeira}${ultima}`.toUpperCase()
}

export function primeiroNome(nome: string | null | undefined): string {
  return (nome ?? '').trim().split(/\s+/)[0] ?? ''
}

export function paraSlug(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export function normalizarBusca(texto: string): string {
  return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
}

export function pluralizar(quantidade: number, singular: string, plural: string): string {
  return `${quantidade} ${quantidade === 1 ? singular : plural}`
}
