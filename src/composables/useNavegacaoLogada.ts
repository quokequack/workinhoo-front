import { computed } from 'vue'
import type { RouteLocationRaw } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import type { ItemNavegacao } from '@/types/navegacao'

export function useNavegacaoLogada() {
  const authStore = useAuthStore()

  return computed<(ItemNavegacao & { para: RouteLocationRaw })[]>(() =>
    authStore.isPrestador
      ? [
          { rotulo: 'Início', para: { name: 'inicio' } },
          { rotulo: 'Solicitações', para: { name: 'solicitacoes' } },
          { rotulo: 'Serviços', para: { name: 'perfil', query: { aba: 'servicos' } } },
          { rotulo: 'Portfólio', para: { name: 'perfil', query: { aba: 'portfolio' } } },
        ]
      : [
          { rotulo: 'Início', para: { name: 'inicio' } },
          { rotulo: 'Buscar', para: { name: 'buscar' } },
          { rotulo: 'Categorias', para: { name: 'categorias' } },
          { rotulo: 'Solicitações', para: { name: 'solicitacoes' } },
        ],
  )
}
