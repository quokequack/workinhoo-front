<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

withDefaults(defineProps<{ rotulo: string; larguraItem?: string }>(), {
  larguraItem: '15rem',
})

const trilho = ref<HTMLElement | null>(null)
const noInicio = ref(true)
const noFim = ref(true)
const progresso = ref(0)
const proporcao = ref(1)
const arrastando = ref(false)

const rolavel = computed(() => !(noInicio.value && noFim.value))

const estiloIndicador = computed(() => ({
  width: `${Math.max(proporcao.value, 0.12) * 100}%`,
  transform: `translateX(${progresso.value * (1 / Math.max(proporcao.value, 0.12) - 1) * 100}%)`,
}))

function atualizar() {
  const el = trilho.value
  if (!el) return
  const maximo = el.scrollWidth - el.clientWidth
  noInicio.value = el.scrollLeft <= 4
  noFim.value = el.scrollLeft >= maximo - 4
  proporcao.value = el.scrollWidth > 0 ? Math.min(1, el.clientWidth / el.scrollWidth) : 1
  progresso.value = maximo > 0 ? Math.min(1, Math.max(0, el.scrollLeft / maximo)) : 0
}

function rolar(direcao: 1 | -1) {
  const el = trilho.value
  if (!el) return
  el.scrollBy({ left: direcao * el.clientWidth * 0.8, behavior: 'smooth' })
}

let inicioX = 0
let inicioScroll = 0
let moveu = false

function bloquearClique(evento: MouseEvent) {
  evento.preventDefault()
  evento.stopPropagation()
}

function iniciarArraste(evento: PointerEvent) {
  const el = trilho.value
  if (!el || evento.pointerType !== 'mouse' || evento.button !== 0 || !rolavel.value) return
  inicioX = evento.clientX
  inicioScroll = el.scrollLeft
  moveu = false
  arrastando.value = true
  window.addEventListener('pointermove', moverArraste)
  window.addEventListener('pointerup', finalizarArraste, { once: true })
}

function moverArraste(evento: PointerEvent) {
  const el = trilho.value
  if (!el) return
  const deslocamento = evento.clientX - inicioX
  if (Math.abs(deslocamento) > 6) moveu = true
  el.scrollLeft = inicioScroll - deslocamento
}

function finalizarArraste() {
  window.removeEventListener('pointermove', moverArraste)
  arrastando.value = false
  if (moveu) {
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
      '--fade-esquerda': noInicio ? '0rem' : '2.5rem',
      '--fade-direita': noFim ? '0rem' : '2.5rem',
    }"
  >
    <div
      ref="trilho"
      class="carrossel__trilho"
      :class="{ 'carrossel__trilho--arrastando': arrastando }"
      role="region"
      :aria-label="rotulo"
      tabindex="0"
      @scroll.passive="atualizar"
      @pointerdown="iniciarArraste"
      @dragstart.prevent
    >
      <slot />
    </div>

    <div v-if="rolavel" class="carrossel__controles">
      <div class="carrossel__progresso" aria-hidden="true">
        <span class="carrossel__indicador" :style="estiloIndicador"></span>
      </div>

      <div class="carrossel__setas">
        <button
          type="button"
          class="carrossel__seta"
          :disabled="noInicio"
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
          type="button"
          class="carrossel__seta"
          :disabled="noFim"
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
    </div>
  </div>
</template>

<style scoped>
.carrossel {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  width: 100%;
  min-width: 0;
}

.carrossel__trilho {
  display: flex;
  gap: 1rem;
  margin: -0.75rem -0.5rem;
  padding: 0.75rem 0.5rem 1.25rem;
  overflow-x: auto;
  overscroll-behavior-x: contain;
  scroll-snap-type: x mandatory;
  scroll-padding-inline: 0.5rem;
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
  scroll-snap-type: none;
  cursor: grabbing;
  user-select: none;
}

.carrossel__trilho--arrastando :deep(*) {
  pointer-events: none;
}

.carrossel__trilho > :deep(*) {
  flex: 0 0 min(var(--largura-item), 82%);
  scroll-snap-align: start;
}

.carrossel__controles {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.carrossel__progresso {
  position: relative;
  flex: 1;
  height: 0.25rem;
  border-radius: 999px;
  background: var(--color-neutral-light-light);
  overflow: hidden;
}

.carrossel__indicador {
  position: absolute;
  inset: 0 auto 0 0;
  border-radius: inherit;
  background: linear-gradient(90deg, var(--color-primary-medium), var(--color-primary-light));
  transition: width 200ms ease;
}

.carrossel__setas {
  display: flex;
  gap: 0.5rem;
}

.carrossel__seta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.75rem;
  height: 2.75rem;
  padding: 0;
  border: 1px solid rgba(201, 211, 227, 0.9);
  border-radius: 50%;
  background: var(--color-neutral-light-white);
  color: var(--color-primary-darkest);
  cursor: pointer;
  box-shadow: 0 0.5rem 1.25rem rgba(22, 29, 39, 0.06);
  transition:
    transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
    background 220ms ease,
    color 220ms ease,
    border-color 220ms ease,
    opacity 220ms ease;
}

.carrossel__seta:hover:not(:disabled) {
  transform: translateY(-0.1rem);
  border-color: var(--color-primary-medium);
  background: var(--color-primary-medium);
  color: var(--color-neutral-light-white);
}

.carrossel__seta:focus-visible {
  outline: none;
  box-shadow: var(--anel-foco);
}

.carrossel__seta:disabled {
  opacity: 0.4;
  cursor: not-allowed;
  box-shadow: none;
}

@media (max-width: 40rem) {
  .carrossel__setas {
    display: none;
  }
}

@media (hover: none) {
  .carrossel__trilho {
    cursor: auto;
  }
}

@media (prefers-reduced-motion: reduce) {
  .carrossel__seta,
  .carrossel__indicador {
    transition: none;
  }
}
</style>
