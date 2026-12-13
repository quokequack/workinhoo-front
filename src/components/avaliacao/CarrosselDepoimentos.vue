<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { Avaliacao } from '@/types/prestador'
import { iconeEstrela } from '@/utils/estrelas'
import aspasSuave from '@/assets/icons/aspas-suave.svg'
import aspasMedia from '@/assets/icons/aspas-media.svg'
import setaEsquerda from '@/assets/icons/seta-esquerda.svg'
import setaDireita from '@/assets/icons/seta-direita.svg'

const props = defineProps<{
  titulo: string
  avaliacoes: Avaliacao[]
}>()

const LIMITE_ARRASTE = 60
const ESPACO_DESKTOP = 14
const ESPACO_MOBILE = 14
const BORDA_MOBILE = 22

const slideAtual = ref(0)
const ehMobile = ref(false)
const larguraCarrossel = ref(0)

const carrossel = ref<HTMLElement | null>(null)
const arrastando = ref(false)
const inicioArraste = ref(0)
const deslocamento = ref(0)

const itensPorVez = computed(() => (ehMobile.value ? 1 : 3))
const totalSlides = computed(() => Math.max(1, props.avaliacoes.length - itensPorVez.value + 1))
const progresso = computed(() =>
  totalSlides.value <= 1 ? 100 : ((slideAtual.value + 1) / totalSlides.value) * 100,
)
const podeVoltar = computed(() => slideAtual.value > 0)
const podeAvancar = computed(() => slideAtual.value < totalSlides.value - 1)

const estiloTrilho = computed(() => {
  const transicao = arrastando.value ? 'none' : 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1)'

  if (ehMobile.value) {
    const passo = larguraCarrossel.value - BORDA_MOBILE * 2 + ESPACO_MOBILE
    const x = -(slideAtual.value * passo) + BORDA_MOBILE + deslocamento.value
    return { transform: `translateX(${x}px)`, transition: transicao }
  }

  const larguraSlide = 100 / itensPorVez.value
  const ajusteEspaco = (ESPACO_DESKTOP * slideAtual.value) / itensPorVez.value
  const arraste = arrastando.value ? ` + ${deslocamento.value}px` : ''
  return {
    transform: `translateX(calc(-${slideAtual.value * larguraSlide}% - ${ajusteEspaco}px${arraste}))`,
    transition: transicao,
  }
})

function voltar() {
  if (podeVoltar.value) slideAtual.value--
}

function avancar() {
  if (podeAvancar.value) slideAtual.value++
}

function iniciarArraste(evento: PointerEvent) {
  if (!carrossel.value) return
  arrastando.value = true
  inicioArraste.value = evento.clientX
  deslocamento.value = 0
  carrossel.value.setPointerCapture?.(evento.pointerId)
}

function moverArraste(evento: PointerEvent) {
  if (!arrastando.value) return
  deslocamento.value = evento.clientX - inicioArraste.value
}

function finalizarArraste() {
  if (!arrastando.value) return
  if (deslocamento.value <= -LIMITE_ARRASTE) avancar()
  else if (deslocamento.value >= LIMITE_ARRASTE) voltar()
  arrastando.value = false
  deslocamento.value = 0
}

function soltarArraste(evento: PointerEvent) {
  carrossel.value?.releasePointerCapture?.(evento.pointerId)
  finalizarArraste()
}

function atualizarViewport() {
  ehMobile.value = window.innerWidth <= 1080
  larguraCarrossel.value = carrossel.value?.clientWidth ?? 0
}

onMounted(() => {
  atualizarViewport()
  window.addEventListener('resize', atualizarViewport)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', atualizarViewport)
})

watch([itensPorVez, () => props.avaliacoes], () => {
  slideAtual.value = 0
})
</script>

<template>
  <div class="depoimentos">
    <aside class="depoimentos__lateral">
      <img
        class="depoimentos__aspas"
        :src="aspasSuave"
        alt=""
        width="80"
        height="60"
        aria-hidden="true"
      />

      <h2 class="depoimentos__titulo">{{ titulo }}</h2>

      <div class="depoimentos__controles">
        <button
          class="depoimentos__seta"
          :disabled="!podeVoltar"
          type="button"
          aria-label="Ver avaliações anteriores"
          @click="voltar"
        >
          <img :src="setaEsquerda" alt="" width="12" height="12" aria-hidden="true" />
        </button>

        <div class="depoimentos__progresso" aria-hidden="true">
          <div class="depoimentos__progresso-barra" :style="{ width: progresso + '%' }"></div>
        </div>

        <button
          class="depoimentos__seta"
          :disabled="!podeAvancar"
          type="button"
          aria-label="Ver próximas avaliações"
          @click="avancar"
        >
          <img :src="setaDireita" alt="" width="12" height="12" aria-hidden="true" />
        </button>
      </div>
    </aside>

    <div
      ref="carrossel"
      class="depoimentos__carrossel"
      @pointerdown="iniciarArraste"
      @pointermove="moverArraste"
      @pointerup="soltarArraste"
      @pointercancel="finalizarArraste"
      @pointerleave="finalizarArraste"
    >
      <div class="depoimentos__trilho" :style="estiloTrilho">
        <article v-for="avaliacao in avaliacoes" :key="avaliacao.id" class="depoimento">
          <img
            class="depoimento__aspas"
            :src="aspasMedia"
            alt=""
            width="20"
            height="20"
            aria-hidden="true"
          />

          <div class="depoimento__estrelas" :aria-label="`${avaliacao.nota} estrelas`">
            <img
              v-for="i in 5"
              :key="i"
              class="depoimento__estrela"
              :src="iconeEstrela(avaliacao.nota, i - 1)"
              alt=""
              width="16"
              height="16"
              aria-hidden="true"
            />
          </div>

          <p class="depoimento__texto">{{ avaliacao.texto }}</p>

          <div class="depoimento__autor">
            <img
              class="depoimento__avatar"
              :src="avaliacao.avatarUrl"
              :alt="`Foto de ${avaliacao.autor}`"
              width="44"
              height="44"
              loading="lazy"
            />
            <div>
              <div class="depoimento__nome">{{ avaliacao.autor }}</div>
              <div class="depoimento__data">{{ avaliacao.data }}</div>
            </div>
          </div>
        </article>
      </div>
    </div>
  </div>
</template>

<style scoped>
.depoimentos {
  display: grid;
  grid-template-columns: 10rem 1fr;
  gap: 1.5rem;
  align-items: stretch;
  overflow-x: hidden;
}

.depoimentos__lateral {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 0.5rem 0 0.375rem;
}

.depoimentos__aspas {
  animation: flutuar 6s ease-in-out infinite;
}

.depoimentos__titulo {
  max-width: 7.5rem;
  margin: 1.25rem 0 0;
  color: var(--color-neutral-dark);
  font-size: 1.5rem;
  font-weight: 600;
  line-height: 1.1;
}

.depoimentos__controles {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-top: 1.25rem;
}

.depoimentos__seta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  padding: 0;
  border: none;
  border-radius: 999rem;
  background: transparent;
  cursor: pointer;
  transition:
    transform 180ms ease,
    opacity 180ms ease;
}

.depoimentos__seta:hover:not(:disabled) {
  transform: translateX(0.0625rem) translateY(-0.0625rem);
}

.depoimentos__seta:disabled {
  cursor: not-allowed;
  opacity: 0.45;
}

.depoimentos__progresso {
  width: 6.875rem;
  height: 0.1875rem;
  border-radius: 999rem;
  background: var(--color-neutral-light-medium);
  overflow: hidden;
}

.depoimentos__progresso-barra {
  height: 100%;
  border-radius: 999rem;
  background: linear-gradient(
    90deg,
    var(--color-primary-medium) 0%,
    color-mix(in srgb, var(--color-primary-light) 72%, white) 100%
  );
  transition: width 220ms ease;
}

.depoimentos__carrossel {
  position: relative;
  width: 100%;
  padding-top: 0.375rem;
  overflow-x: hidden;
  touch-action: pan-y;
  cursor: grab;
  user-select: none;
}

.depoimentos__carrossel:active {
  cursor: grabbing;
}

.depoimentos__trilho {
  display: flex;
  gap: 0.875rem;
  will-change: transform;
}

.depoimento {
  position: relative;
  display: flex;
  flex: 0 0 calc((100% - 1.75rem) / 3);
  flex-direction: column;
  min-width: 0;
  min-height: 18.5rem;
  padding: 1rem 0.875rem 0.875rem;
  border: 0.0625rem solid var(--color-neutral-light-light);
  border-radius: 0.75rem;
  background: var(--color-neutral-light-white);
  transition:
    transform 220ms ease,
    border-color 220ms ease;
}

.depoimento:hover {
  transform: translateY(-0.1875rem);
  border-color: color-mix(in srgb, var(--color-primary-lightest) 65%, white);
}

.depoimento__aspas {
  position: absolute;
  top: 0.75rem;
  right: 0.875rem;
}

.depoimento__estrelas {
  display: flex;
  gap: 0.1875rem;
  margin-bottom: 0.875rem;
}

.depoimento__estrela {
  display: block;
  flex-shrink: 0;
  width: 1rem;
  height: 1rem;
}

.depoimento__texto {
  flex: 1 1 auto;
  margin: 0 0 1.125rem;
  color: var(--color-neutral-medium);
  font-size: 0.875rem;
  line-height: 1.55;
}

.depoimento__autor {
  display: flex;
  align-items: center;
  gap: 0.625rem;
  margin-top: auto;
  padding-top: 0.875rem;
  border-top: 0.0625rem solid var(--color-neutral-light-light);
}

.depoimento__avatar {
  flex-shrink: 0;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 999rem;
  object-fit: cover;
}

.depoimento__nome {
  color: var(--color-neutral-dark);
  font-size: 0.875rem;
  font-weight: 700;
}

.depoimento__data {
  color: var(--color-neutral-lightest);
  font-size: 0.8125rem;
}

@keyframes flutuar {
  0%,
  100% {
    transform: translate3d(0, 0, 0);
  }

  50% {
    transform: translate3d(0, -0.3125rem, 0);
  }
}

@media (max-width: 67.5rem) {
  .depoimentos {
    grid-template-columns: 1fr;
  }

  .depoimentos__lateral {
    gap: 1rem;
  }

  .depoimentos__titulo {
    max-width: none;
  }

  .depoimentos__progresso {
    width: 100%;
  }

  .depoimento {
    flex: 0 0 calc(100% - 2.75rem);
    min-height: 19rem;
  }
}

@media (max-width: 48rem) {
  .depoimentos__titulo {
    font-size: 1.375rem;
  }
}

@media (max-width: 40rem) {
  .depoimento__texto,
  .depoimento__nome {
    font-size: 0.75rem;
  }

  .depoimento__data {
    font-size: 0.71875rem;
  }

  .depoimentos__seta {
    width: 1.875rem;
    height: 1.875rem;
  }
}

@media (max-width: 30rem) {
  .depoimentos__controles {
    gap: 0.625rem;
  }

  .depoimento {
    min-height: 18rem;
  }
}

@media (hover: none) {
  .depoimento:hover,
  .depoimentos__seta:hover:not(:disabled) {
    transform: none;
  }

  .depoimento:hover {
    border-color: var(--color-neutral-light-light);
  }
}

@media (prefers-reduced-motion: reduce) {
  .depoimentos__aspas,
  .depoimentos__seta,
  .depoimentos__progresso-barra,
  .depoimentos__trilho,
  .depoimento {
    animation: none !important;
    transition: none !important;
  }
}
</style>
