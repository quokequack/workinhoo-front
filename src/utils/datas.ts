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

export function formatarData(iso: string | null | undefined): string {
  if (!iso) return ''
  const data = new Date(iso)
  if (Number.isNaN(data.getTime())) return iso
  return data.toLocaleDateString('pt-BR')
}

export function formatarDataHora(iso: string | null | undefined): string {
  if (!iso) return ''
  const data = new Date(iso)
  if (Number.isNaN(data.getTime())) return iso
  return `${data.toLocaleDateString('pt-BR')} às ${data.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  })}`
}

export function formatarMesAno(iso: string | null | undefined): string {
  if (!iso) return ''
  const data = new Date(iso)
  if (Number.isNaN(data.getTime())) return iso
  const mes = MESES[data.getMonth()] ?? ''
  return `${mes.charAt(0).toUpperCase()}${mes.slice(1)} de ${data.getFullYear()}`
}

export function tempoRelativo(iso: string | null | undefined): string {
  if (!iso) return ''
  const diferenca = Date.now() - new Date(iso).getTime()
  const minutos = Math.round(diferenca / 60000)
  if (minutos < 1) return 'agora mesmo'
  if (minutos < 60) return `há ${minutos} min`
  const horas = Math.round(minutos / 60)
  if (horas < 24) return `há ${horas} h`
  const dias = Math.round(horas / 24)
  if (dias === 1) return 'ontem'
  if (dias < 30) return `há ${dias} dias`
  return formatarData(iso)
}
