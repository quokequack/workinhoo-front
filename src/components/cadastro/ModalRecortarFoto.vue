<script setup lang="ts">
import ModalBase from '@/components/comum/ModalBase.vue'
import { ref, watch, onUnmounted } from 'vue'

const props = defineProps<{ aberto: boolean; imagemSrc: string | null }>()
const emit = defineEmits<{ fechar: []; confirmar: [file: File] }>()

const canvasRef = ref<HTMLCanvasElement | null>(null)

const zoom = ref(1)
const offsetX = ref(0)
const offsetY = ref(0)

const arrastando = ref(false)
const dragStart = ref({ x: 0, y: 0 })
const offsetStart = ref({ x: 0, y: 0 })

const IMG_SIZE = 280

let imagemObj: HTMLImageElement | null = null

function carregarImagem() {
  if (!props.imagemSrc) return
  imagemObj = new Image()
  imagemObj.onload = () => {
    zoom.value = 1
    offsetX.value = 0
    offsetY.value = 0
    desenhar()
  }
  imagemObj.src = props.imagemSrc
}

function clampOffsets() {
  if (!imagemObj) return

  const ratio = Math.max(IMG_SIZE / imagemObj.width, IMG_SIZE / imagemObj.height)
  const w = imagemObj.width * ratio * zoom.value
  const h = imagemObj.height * ratio * zoom.value

  const maxX = (w - IMG_SIZE) / 2
  const maxY = (h - IMG_SIZE) / 2

  offsetX.value = Math.min(maxX, Math.max(-maxX, offsetX.value))
  offsetY.value = Math.min(maxY, Math.max(-maxY, offsetY.value))
}

function desenhar() {
  const canvas = canvasRef.value
  if (!canvas || !imagemObj) return
  const ctx = canvas.getContext('2d')!
  ctx.clearRect(0, 0, IMG_SIZE, IMG_SIZE)

  ctx.fillStyle = '#f0f0f0'
  ctx.fillRect(0, 0, IMG_SIZE, IMG_SIZE)

  const ratio = Math.max(IMG_SIZE / imagemObj.width, IMG_SIZE / imagemObj.height)
  const w = imagemObj.width * ratio * zoom.value
  const h = imagemObj.height * ratio * zoom.value
  const x = (IMG_SIZE - w) / 2 + offsetX.value
  const y = (IMG_SIZE - h) / 2 + offsetY.value

  ctx.save()
  ctx.beginPath()
  ctx.arc(IMG_SIZE / 2, IMG_SIZE / 2, IMG_SIZE / 2, 0, Math.PI * 2)
  ctx.clip()
  ctx.drawImage(imagemObj, x, y, w, h)
  ctx.restore()

  ctx.beginPath()
  ctx.arc(IMG_SIZE / 2, IMG_SIZE / 2, IMG_SIZE / 2 - 1, 0, Math.PI * 2)
  ctx.strokeStyle = 'rgba(0,0,0,0.08)'
  ctx.lineWidth = 2
  ctx.stroke()
}

watch(zoom, () => {
  clampOffsets()
  desenhar()
})
watch(() => props.imagemSrc, carregarImagem)
watch(
  () => props.aberto,
  (v) => {
    if (v) carregarImagem()
  },
)

function onMouseDown(e: MouseEvent) {
  arrastando.value = true
  dragStart.value = { x: e.clientX, y: e.clientY }
  offsetStart.value = { x: offsetX.value, y: offsetY.value }

  window.addEventListener('mousemove', onMouseMove)
  window.addEventListener('mouseup', onMouseUp)
}

function onMouseUp() {
  arrastando.value = false
  window.removeEventListener('mousemove', onMouseMove)
  window.removeEventListener('mouseup', onMouseUp)
}

function onMouseMove(e: MouseEvent) {
  if (!arrastando.value) return
  offsetX.value = offsetStart.value.x + (e.clientX - dragStart.value.x)
  offsetY.value = offsetStart.value.y + (e.clientY - dragStart.value.y)
  clampOffsets()
  desenhar()
}

function onTouchStart(e: TouchEvent) {
  const t = e.touches[0]
  if (!t) return
  arrastando.value = true
  dragStart.value = { x: t.clientX, y: t.clientY }
  offsetStart.value = { x: offsetX.value, y: offsetY.value }
}

function onTouchMove(e: TouchEvent) {
  if (!arrastando.value) return
  const t = e.touches[0]
  if (!t) return
  offsetX.value = offsetStart.value.x + (t.clientX - dragStart.value.x)
  offsetY.value = offsetStart.value.y + (t.clientY - dragStart.value.y)
  clampOffsets()
  desenhar()
}

function onTouchEnd() {
  arrastando.value = false
}

function confirmar() {
  const canvas = canvasRef.value
  if (!canvas) return
  canvas.toBlob((blob) => {
    if (!blob) return
    const file = new File([blob], 'foto-perfil.png', { type: 'image/png' })
    emit('confirmar', file)
  }, 'image/png')
}

onUnmounted(() => {
  window.removeEventListener('mousemove', onMouseMove)
  window.removeEventListener('mouseup', onMouseUp)
})
</script>

<template>
  <ModalBase
    :aberto="aberto"
    rotulo="Editar foto de perfil"
    largura="25rem"
    :fechar-ao-clicar-fora="false"
    @fechar="emit('fechar')"
  >
    <div class="modal-cabecalho">
      <h2 class="modal-titulo">Editar foto de perfil</h2>
      <p class="modal-subtitulo">Arraste para reposicionar e use o controle para ajustar o zoom.</p>
    </div>

    <div class="recorte">
      <div class="crop-wrapper">
        <canvas
          ref="canvasRef"
          :width="280"
          :height="280"
          class="crop-canvas"
          :class="{ 'cursor-grab': !arrastando, 'cursor-grabbing': arrastando }"
          @mousedown="onMouseDown"
          @touchstart.prevent="onTouchStart"
          @touchmove.prevent="onTouchMove"
          @touchend="onTouchEnd"
        />
        <div class="crop-dica">Arraste a imagem</div>
      </div>

      <div class="zoom-wrapper">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" class="zoom-icon">
          <circle cx="11" cy="11" r="8" stroke="currentColor" stroke-width="2" />
          <path
            d="M21 21l-4.35-4.35"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
          />
          <path d="M8 11h6" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        </svg>

        <input
          type="range"
          min="1"
          max="3"
          step="0.01"
          v-model.number="zoom"
          class="zoom-slider"
          aria-label="Zoom da foto"
        />

        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" class="zoom-icon">
          <circle cx="11" cy="11" r="8" stroke="currentColor" stroke-width="2" />
          <path
            d="M21 21l-4.35-4.35"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
          />
          <path d="M8 11h6M11 8v6" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        </svg>
      </div>
    </div>

    <div class="modal-rodape">
      <button class="btn-secundario" type="button" @click="emit('fechar')">Cancelar</button>
      <button class="btn-primario" type="button" @click="confirmar">Confirmar foto</button>
    </div>
  </ModalBase>
</template>

<style scoped>
.recorte {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.crop-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.crop-canvas {
  border-radius: 50%;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.22);
  display: block;
  max-width: 100%;
}

.cursor-grab {
  cursor: grab;
}

.cursor-grabbing {
  cursor: grabbing;
}

.crop-dica {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  font-size: 0.7rem;
  color: var(--color-neutral-medium);
  font-weight: 500;
}

.zoom-wrapper {
  display: flex;
  align-items: center;
  gap: 0.65rem;
}

.zoom-icon {
  color: var(--color-neutral-medium);
  flex-shrink: 0;
}

.zoom-slider {
  flex: 1;
  -webkit-appearance: none;
  appearance: none;
  height: 4px;
  border-radius: 4px;
  background: var(--color-neutral-light-medium);
  outline: none;
  cursor: pointer;
  transition: background 0.2s ease;
}

.zoom-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--color-primary-medium);
  cursor: pointer;
  box-shadow: 0 2px 6px rgba(62, 58, 168, 0.35);
  transition: transform 0.15s ease;
}

.zoom-slider::-webkit-slider-thumb:hover {
  transform: scale(1.2);
}

.zoom-slider::-moz-range-thumb {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--color-primary-medium);
  cursor: pointer;
  border: none;
  box-shadow: 0 2px 6px rgba(62, 58, 168, 0.35);
}
</style>
