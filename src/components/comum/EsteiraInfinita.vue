<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

const props = withDefaults(
  defineProps<{ rotulo: string; velocidade?: number; larga?: boolean; reverso?: boolean }>(),
  { velocidade: 26, larga: false, reverso: false },
)

const ATRITO = 0.95
const SUAVIZACAO = 0.06

const trilho = ref<HTMLElement | null>(null)
const grupo = ref<HTMLElement | null>(null)
const arrastando = ref(false)

let larguraGrupo = 0
let deslocamento = 0
let velocidadeAtual = 0
let inercia = 0
let pausada = false
let movimentoReduzido = false
let quadro = 0
let anterior = 0

let ultimoX = 0
let ultimoTempo = 0
let deslocamentoTotal = 0

function medir() {
  larguraGrupo = grupo.value?.offsetWidth ?? 0
}

function aplicar() {
  if (!trilho.value || larguraGrupo <= 0) return
  deslocamento = ((deslocamento % larguraGrupo) + larguraGrupo) % larguraGrupo
  trilho.value.style.transform = `translate3d(${-deslocamento}px, 0, 0)`
}

function passo(agora: number) {
  const dt = Math.min(48, agora - anterior)
  anterior = agora

  if (!arrastando.value) {
    if (Math.abs(inercia) > 0.01) {
      deslocamento += inercia * dt
      inercia *= Math.pow(ATRITO, dt / 16)
    } else {
      inercia = 0
      const sentido = props.reverso ? -1 : 1
      const alvo = pausada || movimentoReduzido ? 0 : (sentido * props.velocidade) / 1000
      velocidadeAtual += (alvo - velocidadeAtual) * Math.min(1, SUAVIZACAO * (dt / 16))
      deslocamento += velocidadeAtual * dt
    }
    aplicar()
  }

  quadro = requestAnimationFrame(passo)
}

function pausar() {
  pausada = true
}

function retomar() {
  pausada = false
}

function bloquearClique(evento: MouseEvent) {
  evento.preventDefault()
  evento.stopPropagation()
}

function iniciarArraste(evento: PointerEvent) {
  if (evento.pointerType === 'mouse' && evento.button !== 0) return
  arrastando.value = true
  inercia = 0
  velocidadeAtual = 0
  ultimoX = evento.clientX
  ultimoTempo = performance.now()
  deslocamentoTotal = 0
  window.addEventListener('pointermove', moverArraste)
  window.addEventListener('pointerup', finalizarArraste, { once: true })
  window.addEventListener('pointercancel', finalizarArraste, { once: true })
}

function moverArraste(evento: PointerEvent) {
  const agora = performance.now()
  const dx = evento.clientX - ultimoX
  const dt = Math.max(1, agora - ultimoTempo)
  deslocamento -= dx
  deslocamentoTotal += Math.abs(dx)
  inercia = 0.75 * (-dx / dt) + 0.25 * inercia
  ultimoX = evento.clientX
  ultimoTempo = agora
  aplicar()
}

function finalizarArraste() {
  window.removeEventListener('pointermove', moverArraste)
  window.removeEventListener('pointerup', finalizarArraste)
  window.removeEventListener('pointercancel', finalizarArraste)
  arrastando.value = false
  if (performance.now() - ultimoTempo > 80) inercia = 0
  if (deslocamentoTotal > 6) {
    trilho.value?.addEventListener('click', bloquearClique, { capture: true, once: true })
    window.setTimeout(
      () => trilho.value?.removeEventListener('click', bloquearClique, { capture: true }),
      0,
    )
  }
}

function rolarComRoda(evento: WheelEvent) {
  if (Math.abs(evento.deltaX) <= Math.abs(evento.deltaY)) return
  evento.preventDefault()
  inercia = 0
  deslocamento += evento.deltaX
  aplicar()
}

let observadorTamanho: ResizeObserver | null = null
let consultaMovimento: MediaQueryList | null = null

function atualizarMovimento() {
  movimentoReduzido = consultaMovimento?.matches ?? false
}

onMounted(() => {
  consultaMovimento = window.matchMedia('(prefers-reduced-motion: reduce)')
  atualizarMovimento()
  consultaMovimento.addEventListener('change', atualizarMovimento)
  medir()
  if (grupo.value) {
    observadorTamanho = new ResizeObserver(medir)
    observadorTamanho.observe(grupo.value)
  }
  anterior = performance.now()
  quadro = requestAnimationFrame(passo)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(quadro)
  observadorTamanho?.disconnect()
  consultaMovimento?.removeEventListener('change', atualizarMovimento)
  finalizarArraste()
})
</script>

<template>
  <div
    class="esteira"
    :class="{ 'esteira--larga': larga }"
    role="region"
    :aria-label="rotulo"
    @mouseenter="pausar"
    @mouseleave="retomar"
    @focusin="pausar"
    @focusout="retomar"
  >
    <div
      ref="trilho"
      class="esteira__trilho"
      :class="{ 'esteira__trilho--arrastando': arrastando }"
      @pointerdown="iniciarArraste"
      @wheel="rolarComRoda"
      @dragstart.prevent
    >
      <div ref="grupo" class="esteira__grupo">
        <slot />
      </div>
      <div class="esteira__grupo" aria-hidden="true" inert>
        <slot />
      </div>
    </div>
  </div>
</template>

<style scoped>
.esteira {
  position: relative;
  width: 100%;
  margin: -1.5rem 0 -4rem;
  padding: 1.5rem 0 4rem;
  overflow: hidden;
  -webkit-mask-image: linear-gradient(
    90deg,
    transparent 0,
    #000 4rem,
    #000 calc(100% - 4rem),
    transparent
  );
  mask-image: linear-gradient(90deg, transparent 0, #000 4rem, #000 calc(100% - 4rem), transparent);
}

.esteira__trilho {
  display: flex;
  width: max-content;
  cursor: grab;
  touch-action: pan-y;
  will-change: transform;
}

.esteira__trilho--arrastando {
  cursor: grabbing;
  user-select: none;
}

.esteira__trilho--arrastando :deep(*) {
  pointer-events: none;
}

.esteira__grupo {
  display: flex;
  gap: 1rem;
  padding-right: 1rem;
}

.esteira--larga {
  width: 100vw;
  max-width: 100vw;
  margin-inline: calc(50% - 50vw);
  -webkit-mask-image: linear-gradient(90deg, transparent 0, #000 8%, #000 92%, transparent);
  mask-image: linear-gradient(90deg, transparent 0, #000 8%, #000 92%, transparent);
}

@media (hover: none) {
  .esteira__trilho {
    cursor: auto;
  }
}
</style>
