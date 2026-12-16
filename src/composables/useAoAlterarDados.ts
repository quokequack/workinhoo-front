import { onBeforeUnmount, onMounted } from 'vue'
import { EVENTO_DADOS_ALTERADOS } from '@/utils/eventos'

export function useAoAlterarDados(recarregar: () => void) {
  let agendado: ReturnType<typeof setTimeout> | null = null

  function aoAlterar() {
    if (agendado) clearTimeout(agendado)
    agendado = setTimeout(recarregar, 120)
  }

  onMounted(() => window.addEventListener(EVENTO_DADOS_ALTERADOS, aoAlterar))
  onBeforeUnmount(() => {
    window.removeEventListener(EVENTO_DADOS_ALTERADOS, aoAlterar)
    if (agendado) clearTimeout(agendado)
  })
}
