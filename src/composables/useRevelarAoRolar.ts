import { nextTick, onBeforeUnmount, onMounted, type Ref } from 'vue'

interface OpcoesRevelar {
  threshold?: number
  rootMargin?: string
}

export function useRevelarAoRolar(raiz: Ref<HTMLElement | null>, opcoes: OpcoesRevelar = {}) {
  const { threshold = 0.12, rootMargin = '0px' } = opcoes

  let observer: IntersectionObserver | null = null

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

    raiz.value.querySelectorAll('.reveal').forEach((el) => observer?.observe(el))
  })

  onBeforeUnmount(() => {
    observer?.disconnect()
    observer = null
  })
}
