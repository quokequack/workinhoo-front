import { computed } from 'vue'
import type { RouteLocationRaw } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import type { ItemNavegacao } from '@/types/navegacao'

function secaoDoInicio(hash: string): RouteLocationRaw {
  return { name: 'inicio', hash }
}

export function useNavegacaoLogada() {
  const authStore = useAuthStore()

  return computed<(ItemNavegacao & { para: RouteLocationRaw })[]>(() =>
    authStore.isPrestador
      ? [
          { rotulo: 'Início', para: secaoDoInicio('#inicio') },
          { rotulo: 'Solicitações', para: secaoDoInicio('#solicitacoes') },
          { rotulo: 'Serviços', para: secaoDoInicio('#servicos') },
          { rotulo: 'Avaliações', para: secaoDoInicio('#avaliacoes') },
        ]
      : [
          { rotulo: 'Início', para: secaoDoInicio('#inicio') },
          { rotulo: 'Serviços', para: secaoDoInicio('#servicos') },
          { rotulo: 'Solicitações', para: secaoDoInicio('#solicitacoes') },
        ],
  )
}
