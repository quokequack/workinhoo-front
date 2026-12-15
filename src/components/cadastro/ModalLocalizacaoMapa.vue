<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import type { Icon, LatLngExpression, Map, Marker } from 'leaflet'
import iconeMarcador from 'leaflet/dist/images/marker-icon.png'
import iconeMarcador2x from 'leaflet/dist/images/marker-icon-2x.png'
import sombraMarcador from 'leaflet/dist/images/marker-shadow.png'
import ModalBase from '@/components/comum/ModalBase.vue'

const CENTRO_PADRAO: [number, number] = [-9.665, -35.735]

const props = defineProps<{
  aberto: boolean
  latitude: number | null
  longitude: number | null
}>()

const emit = defineEmits<{
  fechar: []
  confirmar: [latitude: number, longitude: number]
}>()

const mapaRef = ref<HTMLDivElement | null>(null)
const posicao = ref<[number, number] | null>(null)

let mapa: Map | null = null
let marcador: Marker | null = null
let icone: Icon | null = null

function destruirMapa() {
  mapa?.remove()
  mapa = null
  marcador = null
}

function posicionarMarcador(L: typeof import('leaflet'), coordenadas: [number, number]) {
  posicao.value = coordenadas
  if (marcador) {
    marcador.setLatLng(coordenadas)
    return
  }
  if (!mapa || !icone) return
  marcador = L.marker(coordenadas, { icon: icone, draggable: true }).addTo(mapa)
  marcador.on('dragend', () => {
    const { lat, lng } = marcador!.getLatLng()
    posicao.value = [lat, lng]
  })
}

async function criarMapa() {
  const L = (await import('leaflet')).default
  await import('leaflet/dist/leaflet.css')
  await nextTick()
  if (!props.aberto || !mapaRef.value) return

  destruirMapa()
  icone ??= L.icon({
    iconUrl: iconeMarcador,
    iconRetinaUrl: iconeMarcador2x,
    shadowUrl: sombraMarcador,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
  })

  const inicial: LatLngExpression = posicao.value ?? CENTRO_PADRAO
  mapa = L.map(mapaRef.value).setView(inicial, 13)
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap',
    maxZoom: 19,
  }).addTo(mapa)

  if (posicao.value) posicionarMarcador(L, posicao.value)
  mapa.on('click', (e) => posicionarMarcador(L, [e.latlng.lat, e.latlng.lng]))
}

async function usarLocalizacaoAtual() {
  if (!navigator.geolocation) return
  const L = (await import('leaflet')).default
  navigator.geolocation.getCurrentPosition(({ coords }) => {
    const coordenadas: [number, number] = [coords.latitude, coords.longitude]
    posicionarMarcador(L, coordenadas)
    mapa?.setView(coordenadas, 15)
  })
}

function confirmar() {
  if (!posicao.value) return
  emit('confirmar', ...posicao.value)
}

watch(
  () => props.aberto,
  (aberto) => {
    if (!aberto) return
    posicao.value =
      props.latitude !== null && props.longitude !== null ? [props.latitude, props.longitude] : null
    criarMapa()
  },
  { immediate: true },
)

onBeforeUnmount(destruirMapa)
</script>

<template>
  <ModalBase :aberto="aberto" rotulo="Sua localização" largura="36rem" @fechar="emit('fechar')">
    <div class="modal-cabecalho">
      <h2 class="modal-titulo">Sua localização</h2>
      <p class="modal-subtitulo">Clique no mapa ou arraste o marcador para ajustar</p>
    </div>

    <div ref="mapaRef" class="mapa"></div>

    <button type="button" class="mapa-gps" @click="usarLocalizacaoAtual">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2" />
        <path
          d="M12 2v3M12 19v3M2 12h3M19 12h3"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
        />
      </svg>
      Usar localização atual
    </button>

    <div class="modal-rodape">
      <button type="button" class="btn-secundario" @click="emit('fechar')">Cancelar</button>
      <button type="button" class="btn-primario" :disabled="!posicao" @click="confirmar">
        Confirmar
      </button>
    </div>
  </ModalBase>
</template>

<style scoped>
.mapa {
  width: 100%;
  height: 20rem;
  overflow: hidden;
  border: 1px solid var(--color-neutral-light-light);
  border-radius: var(--raio-campo);
}

.mapa-gps {
  display: inline-flex;
  align-items: center;
  align-self: flex-start;
  gap: 0.4rem;
  margin-top: 0.75rem;
  padding: 0.3rem 0.5rem;
  border: none;
  border-radius: var(--raio-sm);
  background: none;
  color: var(--color-primary-medium);
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s ease;
}

.mapa-gps:hover {
  background: var(--color-neutral-light-lightest);
}

@media (min-width: 48rem) {
  .mapa {
    height: 23.75rem;
  }
}
</style>
