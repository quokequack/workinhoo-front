import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const DURACAO_ANIMACAO = 320
const LIMITE_ARRASTE = 60

export function useCarrosselPaginado(minimo: number, maximo: () => number) {
  const indice = ref(minimo)
  const animando = ref(false)
  const direcao = ref<'next' | 'prev'>('next')

  const podeVoltar = computed(() => indice.value > minimo)
  const podeAvancar = computed(() => indice.value < maximo())

  function mover(passo: 1 | -1) {
    if (animando.value || (passo > 0 ? !podeAvancar.value : !podeVoltar.value)) return
    direcao.value = passo > 0 ? 'next' : 'prev'
    animando.value = true
    indice.value += passo
    window.setTimeout(() => {
      animando.value = false
    }, DURACAO_ANIMACAO)
  }

  const avancar = () => mover(1)
  const voltar = () => mover(-1)

  let arrastando = false
  let inicioX = 0
  let deltaX = 0

  function liberarCursor() {
    document.body.style.userSelect = ''
    document.body.style.cursor = ''
  }

  function iniciarArraste(evento: MouseEvent) {
    if (window.innerWidth < 768 || animando.value) return
    arrastando = true
    inicioX = evento.clientX
    deltaX = 0
    document.body.style.userSelect = 'none'
    document.body.style.cursor = 'grabbing'
  }

  function moverArraste(evento: MouseEvent) {
    if (arrastando) deltaX = evento.clientX - inicioX
  }

  function finalizarArraste() {
    if (!arrastando) return
    if (deltaX <= -LIMITE_ARRASTE) avancar()
    else if (deltaX >= LIMITE_ARRASTE) voltar()
    arrastando = false
    deltaX = 0
    liberarCursor()
  }

  onMounted(() => {
    window.addEventListener('mousemove', moverArraste)
    window.addEventListener('mouseup', finalizarArraste)
    document.documentElement.addEventListener('mouseleave', finalizarArraste)
  })

  onBeforeUnmount(() => {
    window.removeEventListener('mousemove', moverArraste)
    window.removeEventListener('mouseup', finalizarArraste)
    document.documentElement.removeEventListener('mouseleave', finalizarArraste)
    if (arrastando) liberarCursor()
  })

  return { indice, animando, direcao, podeVoltar, podeAvancar, avancar, voltar, iniciarArraste }
}
