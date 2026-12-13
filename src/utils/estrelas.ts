import estrelaCheia from '@/assets/icons/estrela-cheia.svg'
import estrelaMeia from '@/assets/icons/estrela-meia.svg'
import estrelaVazia from '@/assets/icons/estrela-vazia.svg'

export { estrelaCheia, estrelaMeia, estrelaVazia }

export function iconeEstrela(nota: number, indice: number): string {
  const posicao = indice + 1
  if (nota >= posicao) return estrelaCheia
  if (nota >= posicao - 0.5) return estrelaMeia
  return estrelaVazia
}
