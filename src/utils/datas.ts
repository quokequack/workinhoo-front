const MESES = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
]

export function dataParaTimestamp(data: string): number {
  const numerica = data.match(/^(\d{2})\/(\d{2})\/(\d{4})$/)
  if (numerica) {
    return new Date(Number(numerica[3]), Number(numerica[2]) - 1, Number(numerica[1])).getTime()
  }

  const porExtenso = data.toLowerCase().match(/^(\p{L}+) de (\d{4})$/u)
  if (porExtenso) {
    const mes = MESES.indexOf(porExtenso[1] ?? '')
    if (mes >= 0) return new Date(Number(porExtenso[2]), mes, 1).getTime()
  }

  const timestamp = Date.parse(data)
  return Number.isNaN(timestamp) ? 0 : timestamp
}
