import { nextTick, onBeforeUnmount, onMounted, type Ref } from 'vue'

interface OpcoesRevelar {
  seletor?: string
  classeVisivel?: string
  threshold?: number
  rootMargin?: string
}

export function useRevelarAoRolar(raiz: Ref<HTMLElement | null>, opcoes: OpcoesRevelar = {}) {
  const {
    seletor = '.reveal',
    classeVisivel = 'reveal--visivel',
    threshold = 0.15,
    rootMargin = '0px',
  } = opcoes

  let observer: IntersectionObserver | null = null

  onMounted(async () => {
    await nextTick()
    if (!raiz.value) return

    observer = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((entrada) => {
          if (entrada.isIntersecting) {
            entrada.target.classList.add(classeVisivel)
            observer?.unobserve(entrada.target)
          }
        })
      },
      { threshold, rootMargin },
    )

    raiz.value.querySelectorAll(seletor).forEach((el) => observer?.observe(el))
  })

  onBeforeUnmount(() => {
    observer?.disconnect()
    observer = null
  })
}
