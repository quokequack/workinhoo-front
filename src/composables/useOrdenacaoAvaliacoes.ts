import { computed, ref, toValue, type MaybeRefOrGetter } from 'vue'
import type { Avaliacao } from '@/types/prestador'
import { dataParaTimestamp } from '@/utils/datas'

export type OrdemAvaliacoes = 'recentes' | 'maiores' | 'menores'

export const opcoesOrdemAvaliacoes = [
  { valor: 'recentes', rotulo: 'Mais recentes' },
  { valor: 'maiores', rotulo: 'Avaliações mais altas' },
  { valor: 'menores', rotulo: 'Avaliações mais baixas' },
] as const satisfies readonly { valor: OrdemAvaliacoes; rotulo: string }[]

export function useOrdenacaoAvaliacoes(avaliacoes: MaybeRefOrGetter<Avaliacao[]>) {
  const ordem = ref<OrdemAvaliacoes>('recentes')

  const avaliacoesOrdenadas = computed(() => {
    const lista = [...toValue(avaliacoes)]
    if (ordem.value === 'maiores') return lista.sort((a, b) => b.nota - a.nota)
    if (ordem.value === 'menores') return lista.sort((a, b) => a.nota - b.nota)
    return lista.sort((a, b) => dataParaTimestamp(b.data) - dataParaTimestamp(a.data))
  })

  return { ordem, avaliacoesOrdenadas }
}
