import { nextTick, onBeforeUnmount, onMounted, type Ref } from 'vue'

interface OpcoesRevelar {
  threshold?: number
  rootMargin?: string
}

export function useRevelarAoRolar(raiz: Ref<HTMLElement | null>, opcoes: OpcoesRevelar = {}) {
  const { threshold = 0.12, rootMargin = '0px' } = opcoes

  let observer: IntersectionObserver | null = null
  let mutacoes: MutationObserver | null = null

  function observarPendentes() {
    raiz.value
      ?.querySelectorAll('.reveal:not(.reveal--visivel)')
      .forEach((el) => observer?.observe(el))
  }

  onMounted(async () => {
    await nextTick()
    if (!raiz.value) return

    observer = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((entrada) => {
          if (entrada.isIntersecting) {
            entrada.target.classList.add('reveal--visivel')
            observer?.unobserve(entrada.target)
          }
        })
      },
      { threshold, rootMargin },
    )

    observarPendentes()

    mutacoes = new MutationObserver(observarPendentes)
    mutacoes.observe(raiz.value, { childList: true, subtree: true })
  })

  onBeforeUnmount(() => {
    observer?.disconnect()
    mutacoes?.disconnect()
    observer = null
    mutacoes = null
  })
}
