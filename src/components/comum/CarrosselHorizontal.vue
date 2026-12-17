<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

withDefaults(defineProps<{ rotulo: string; larguraItem?: string }>(), {
  larguraItem: '15rem',
})

const ATRITO = 0.94
const VELOCIDADE_MINIMA = 0.02

const trilho = ref<HTMLElement | null>(null)
const noInicio = ref(true)
const noFim = ref(true)
const paginas = ref(1)
const paginaAtual = ref(0)
const arrastando = ref(false)

const rolavel = computed(() => !(noInicio.value && noFim.value))

function maximoRolagem(el: HTMLElement) {
  return Math.max(0, el.scrollWidth - el.clientWidth)
}

function atualizar() {
  const el = trilho.value
  if (!el) return
  const maximo = maximoRolagem(el)
  noInicio.value = el.scrollLeft <= 2
  noFim.value = el.scrollLeft >= maximo - 2
  paginas.value = maximo > 0 ? Math.max(2, Math.ceil(el.scrollWidth / el.clientWidth)) : 1
  paginaAtual.value = maximo > 0 ? Math.round((el.scrollLeft / maximo) * (paginas.value - 1)) : 0
}

function irPara(pagina: number) {
  const el = trilho.value
  if (!el) return
  pararInercia()
  el.scrollTo({ left: (pagina / (paginas.value - 1)) * maximoRolagem(el), behavior: 'smooth' })
}

function rolar(direcao: 1 | -1) {
  const el = trilho.value
  if (!el) return
  pararInercia()
  el.scrollBy({ left: direcao * el.clientWidth * 0.75, behavior: 'smooth' })
}

let ultimoX = 0
let ultimoTempo = 0
let deslocamentoTotal = 0
let velocidade = 0
let quadroInercia = 0

function pararInercia() {
  if (quadroInercia) cancelAnimationFrame(quadroInercia)
  quadroInercia = 0
}

function aplicarInercia() {
  const el = trilho.value
  if (!el) return
  let anterior = performance.now()

  const passo = (agora: number) => {
    const dt = Math.min(48, agora - anterior)
    anterior = agora
    el.scrollLeft -= velocidade * dt
    velocidade *= Math.pow(ATRITO, dt / 16)
    const travado =
      (velocidade > 0 && el.scrollLeft <= 0) ||
      (velocidade < 0 && el.scrollLeft >= maximoRolagem(el))
    if (Math.abs(velocidade) < VELOCIDADE_MINIMA || travado) {
      quadroInercia = 0
      return
    }
    quadroInercia = requestAnimationFrame(passo)
  }

  quadroInercia = requestAnimationFrame(passo)
}

function bloquearClique(evento: MouseEvent) {
  evento.preventDefault()
  evento.stopPropagation()
}

function iniciarArraste(evento: PointerEvent) {
  if (evento.pointerType !== 'mouse' || evento.button !== 0 || !rolavel.value) return
  pararInercia()
  ultimoX = evento.clientX
  ultimoTempo = performance.now()
  deslocamentoTotal = 0
  velocidade = 0
  arrastando.value = true
  window.addEventListener('pointermove', moverArraste)
  window.addEventListener('pointerup', finalizarArraste, { once: true })
}

function moverArraste(evento: PointerEvent) {
  const el = trilho.value
  if (!el) return
  const agora = performance.now()
  const dx = evento.clientX - ultimoX
  const dt = Math.max(1, agora - ultimoTempo)
  el.scrollLeft -= dx
  deslocamentoTotal += Math.abs(dx)
  velocidade = 0.75 * (dx / dt) + 0.25 * velocidade
  ultimoX = evento.clientX
  ultimoTempo = agora
}

function finalizarArraste() {
  window.removeEventListener('pointermove', moverArraste)
  arrastando.value = false
  if (performance.now() - ultimoTempo > 80) velocidade = 0
  if (Math.abs(velocidade) > VELOCIDADE_MINIMA) aplicarInercia()
  if (deslocamentoTotal > 6) {
    trilho.value?.addEventListener('click', bloquearClique, { capture: true, once: true })
    window.setTimeout(
      () => trilho.value?.removeEventListener('click', bloquearClique, { capture: true }),
      0,
    )
  }
}

let observadorTamanho: ResizeObserver | null = null
let observadorItens: MutationObserver | null = null

onMounted(() => {
  const el = trilho.value
  if (!el) return
  atualizar()
  observadorTamanho = new ResizeObserver(atualizar)
  observadorTamanho.observe(el)
  observadorItens = new MutationObserver(() => requestAnimationFrame(atualizar))
  observadorItens.observe(el, { childList: true })
})

onBeforeUnmount(() => {
  pararInercia()
  observadorTamanho?.disconnect()
  observadorItens?.disconnect()
  window.removeEventListener('pointermove', moverArraste)
})
</script>

<template>
  <div
    class="carrossel"
    :style="{
      '--largura-item': larguraItem,
      '--fade-esquerda': noInicio ? '0rem' : '3rem',
      '--fade-direita': noFim ? '0rem' : '3rem',
    }"
  >
    <div class="carrossel__palco">
      <div
        ref="trilho"
        class="carrossel__trilho"
        :class="{ 'carrossel__trilho--arrastando': arrastando }"
        role="region"
        :aria-label="rotulo"
        tabindex="0"
        @scroll.passive="atualizar"
        @pointerdown="iniciarArraste"
        @wheel.passive="pararInercia"
        @dragstart.prevent
      >
        <slot />
      </div>

      <button
        v-if="rolavel"
        type="button"
        class="carrossel__seta carrossel__seta--esquerda"
        :class="{ 'carrossel__seta--oculta': noInicio }"
        :tabindex="noInicio ? -1 : 0"
        aria-label="Voltar"
        @click="rolar(-1)"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M15 18l-6-6 6-6"
            stroke="currentColor"
            stroke-width="2.2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </button>

      <button
        v-if="rolavel"
        type="button"
        class="carrossel__seta carrossel__seta--direita"
        :class="{ 'carrossel__seta--oculta': noFim }"
        :tabindex="noFim ? -1 : 0"
        aria-label="Avançar"
        @click="rolar(1)"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M9 18l6-6-6-6"
            stroke="currentColor"
            stroke-width="2.2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </button>
    </div>

    <div v-if="rolavel" class="carrossel__pontos">
      <button
        v-for="pagina in paginas"
        :key="pagina"
        type="button"
        class="carrossel__ponto"
        :class="{ 'carrossel__ponto--ativo': pagina - 1 === paginaAtual }"
        :aria-label="`Ir para o grupo ${pagina}`"
        :aria-current="pagina - 1 === paginaAtual"
        @click="irPara(pagina - 1)"
      ></button>
    </div>
  </div>
</template>

<style scoped>
.carrossel {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  width: 100%;
  min-width: 0;
}

.carrossel__palco {
  position: relative;
}

.carrossel__trilho {
  display: flex;
  gap: 1rem;
  margin: -1.5rem -1.5rem -4rem;
  padding: 1.5rem 1.5rem 4rem;
  overflow-x: auto;
  overscroll-behavior-x: contain;
  scrollbar-width: none;
  cursor: grab;
  -webkit-mask-image: linear-gradient(
    90deg,
    transparent 0,
    #000 var(--fade-esquerda),
    #000 calc(100% - var(--fade-direita)),
    transparent 100%
  );
  mask-image: linear-gradient(
    90deg,
    transparent 0,
    #000 var(--fade-esquerda),
    #000 calc(100% - var(--fade-direita)),
    transparent 100%
  );
}

.carrossel__trilho::-webkit-scrollbar {
  display: none;
}

.carrossel__trilho:focus-visible {
  outline: none;
  box-shadow: var(--anel-foco);
  border-radius: 1rem;
}

.carrossel__trilho--arrastando {
  cursor: grabbing;
  user-select: none;
}

.carrossel__trilho--arrastando :deep(*) {
  pointer-events: none;
}

.carrossel__trilho > :deep(*) {
  flex: 0 0 min(var(--largura-item), 82%);
}

.carrossel__seta {
  position: absolute;
  top: 50%;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 3rem;
  height: 3rem;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: var(--color-neutral-light-white);
  color: var(--color-primary-darkest);
  cursor: pointer;
  box-shadow:
    0 0 0 1px rgba(201, 211, 227, 0.7),
    0 0.75rem 1.75rem rgba(22, 29, 39, 0.14);
  transform: translateY(-50%);
  transition:
    transform 260ms cubic-bezier(0.22, 1, 0.36, 1),
    opacity 260ms ease,
    background 220ms ease,
    color 220ms ease;
}

.carrossel__seta--esquerda {
  left: -1.5rem;
}

.carrossel__seta--direita {
  right: -1.5rem;
}

.carrossel__seta:hover {
  background: var(--color-primary-medium);
  color: var(--color-neutral-light-white);
  transform: translateY(-50%) scale(1.06);
}

.carrossel__seta:focus-visible {
  outline: none;
  box-shadow:
    var(--anel-foco),
    0 0.75rem 1.75rem rgba(22, 29, 39, 0.14);
}

.carrossel__seta--oculta {
  opacity: 0;
  pointer-events: none;
  transform: translateY(-50%) scale(0.8);
}

.carrossel__pontos {
  position: relative;
  z-index: 1;
  display: flex;
  justify-content: center;
  gap: 0.4rem;
}

.carrossel__ponto {
  width: 0.5rem;
  height: 0.5rem;
  padding: 0;
  border: none;
  border-radius: 999px;
  background: var(--color-neutral-light-dark);
  cursor: pointer;
  transition:
    width 320ms cubic-bezier(0.22, 1, 0.36, 1),
    background 220ms ease;
}

.carrossel__ponto:hover {
  background: var(--color-primary-light);
}

.carrossel__ponto--ativo {
  width: 1.75rem;
  background: var(--color-primary-medium);
}

.carrossel__ponto:focus-visible {
  outline: none;
  box-shadow: var(--anel-foco);
}

@media (max-width: 80rem) {
  .carrossel__seta--esquerda {
    left: -0.75rem;
  }

  .carrossel__seta--direita {
    right: -0.75rem;
  }
}

@media (max-width: 40rem), (hover: none) {
  .carrossel__seta {
    display: none;
  }

  .carrossel__trilho {
    cursor: auto;
  }
}

@media (prefers-reduced-motion: reduce) {
  .carrossel__seta,
  .carrossel__ponto {
    transition: none;
  }
}
</style>
