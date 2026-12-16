<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import type { PrestadorResumo } from '@/types/prestador'
import { fotoOuAvatar } from '@/utils/avatar'
import { formatarMoeda, pluralizar } from '@/utils/formatos'
import estrelaIcon from '@/assets/icons/estrela-card.svg'
import pinIcon from '@/assets/icons/pin-card.svg'

const props = withDefaults(
  defineProps<{ prestador: PrestadorResumo; posicao?: number | null; destaque?: boolean }>(),
  { posicao: null, destaque: false },
)

const profissaoPrincipal = computed(
  () =>
    props.prestador.especialidades[0] ?? (props.prestador.profissao ?? '').split(' | ')[0] ?? '',
)
const outrasEspecialidades = computed(() => props.prestador.especialidades.slice(1, 3))
const restantes = computed(() => Math.max(0, props.prestador.especialidades.length - 3))

const area = computed(() =>
  props.prestador.atendeCidadeToda
    ? 'Cidade toda'
    : pluralizar(props.prestador.bairrosAtendidos, 'bairro', 'bairros'),
)

const distancia = computed(() => {
  const km = props.prestador.distanciaKm
  if (km === null || km === undefined || !Number.isFinite(km)) return ''
  return km < 1
    ? `${Math.round(km * 1000)} m de você`
    : `${km.toFixed(1).replace('.', ',')} km de você`
})

const perfil = computed(() => ({ name: 'prestador-sobre', params: { id: props.prestador.id } }))
const solicitar = computed(() => ({ ...perfil.value, query: { solicitar: '1' } }))
</script>

<template>
  <article
    class="cartao-prestador"
    :class="{
      'cartao-prestador--destaque': destaque,
      [`cartao-prestador--pos-${posicao}`]: posicao !== null && posicao <= 3,
    }"
  >
    <div class="cartao-prestador__brilho"></div>

    <span v-if="posicao !== null" class="cartao-prestador__posicao">{{ posicao }}º</span>

    <div class="cartao-prestador__topo">
      <div class="cartao-prestador__avatar">
        <img
          :src="fotoOuAvatar(prestador.foto, prestador.nome)"
          :alt="`Foto de ${prestador.nome}`"
          loading="lazy"
        />
      </div>

      <div class="cartao-prestador__identidade">
        <h3>{{ prestador.nome }}</h3>
        <p>{{ profissaoPrincipal }}</p>
      </div>
    </div>

    <ul class="cartao-prestador__tags" aria-label="Outras especialidades">
      <li v-for="especialidade in outrasEspecialidades" :key="especialidade">
        {{ especialidade }}
      </li>
      <li v-if="restantes > 0" class="cartao-prestador__tag-mais">+{{ restantes }}</li>
    </ul>

    <div class="cartao-prestador__meta">
      <div class="cartao-prestador__meta-item">
        <span class="cartao-prestador__meta-icone cartao-prestador__meta-icone--estrela">
          <img :src="estrelaIcon" alt="" />
        </span>
        <div>
          <strong>{{ prestador.totalAvaliacoes ? prestador.nota.toFixed(1) : 'Novo' }}</strong>
          <span>{{ pluralizar(prestador.totalAvaliacoes, 'avaliação', 'avaliações') }}</span>
        </div>
      </div>

      <div class="cartao-prestador__meta-item">
        <span class="cartao-prestador__meta-icone cartao-prestador__meta-icone--pin">
          <img :src="pinIcon" alt="" />
        </span>
        <div>
          <strong>{{ prestador.cidade }}</strong>
          <span>{{ area }}</span>
        </div>
      </div>
    </div>

    <div class="cartao-prestador__rodape-info">
      <span v-if="prestador.precoBase !== null" class="cartao-prestador__preco">
        A partir de <strong>{{ formatarMoeda(prestador.precoBase) }}</strong>
      </span>
      <span v-else class="cartao-prestador__preco">Preço sob consulta</span>
      <span v-if="distancia" class="cartao-prestador__distancia">{{ distancia }}</span>
    </div>

    <hr class="cartao-prestador__divisor" />

    <div class="cartao-prestador__acoes">
      <RouterLink :to="perfil" class="cartao-prestador__botao cartao-prestador__botao--primario">
        Ver perfil
      </RouterLink>
      <RouterLink :to="solicitar" class="cartao-prestador__botao cartao-prestador__botao--contorno">
        Solicitar
      </RouterLink>
    </div>
  </article>
</template>

<style scoped>
.cartao-prestador {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
  min-width: 0;
  padding: 1.25rem;
  border: 1px solid rgba(201, 211, 227, 0.55);
  border-radius: 0.9rem;
  background: var(--color-neutral-light-white);
  overflow: hidden;
  box-shadow: 0 0.5rem 1.5rem rgba(22, 29, 39, 0.04);
  animation: surgir 0.5s cubic-bezier(0.22, 1, 0.36, 1) both;
  transition:
    transform 280ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 280ms cubic-bezier(0.22, 1, 0.36, 1),
    border-color 220ms ease;
}

.cartao-prestador--destaque {
  background: var(--color-neutral-light-lightest);
}

.cartao-prestador:hover {
  transform: translateY(-0.32rem);
  border-color: rgba(107, 104, 202, 0.3);
  box-shadow:
    0 0.25rem 0.875rem rgba(22, 29, 39, 0.06),
    0 1.25rem 2.5rem rgba(22, 29, 39, 0.08);
}

.cartao-prestador__brilho {
  position: absolute;
  bottom: -2.5rem;
  left: -2rem;
  width: 6rem;
  height: 6rem;
  border-radius: 999px;
  background: rgba(107, 104, 202, 0.14);
  filter: blur(18px);
  opacity: 0;
  pointer-events: none;
  transition: opacity 260ms ease;
}

.cartao-prestador:hover .cartao-prestador__brilho {
  opacity: 1;
}

.cartao-prestador__posicao {
  position: absolute;
  top: 0.9rem;
  right: 0.9rem;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 2.25rem;
  height: 2.25rem;
  padding: 0 0.45rem;
  border-radius: 0.7rem;
  background: var(--color-neutral-light-lightest);
  color: var(--color-primary-dark);
  font-size: 0.85rem;
  font-weight: 700;
}

.cartao-prestador--pos-1 .cartao-prestador__posicao {
  background: linear-gradient(135deg, #fad189 0%, #f59e0b 100%);
  color: #5a3500;
  box-shadow: 0 0.5rem 1rem rgba(245, 158, 11, 0.3);
}

.cartao-prestador--pos-2 .cartao-prestador__posicao {
  background: linear-gradient(135deg, #eef2f7 0%, #c9d3e3 100%);
  color: var(--color-neutral-medium);
}

.cartao-prestador--pos-3 .cartao-prestador__posicao {
  background: linear-gradient(135deg, #f6d5bd 0%, #d99560 100%);
  color: #5c2f0e;
}

.cartao-prestador__topo {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 0.85rem;
  min-width: 0;
}

.cartao-prestador__posicao ~ .cartao-prestador__topo {
  padding-right: 2.5rem;
}

.cartao-prestador__avatar {
  flex-shrink: 0;
  width: 4rem;
  height: 4rem;
  padding: 3px;
  border: 2.5px solid var(--color-primary-medium);
  border-radius: 50%;
  background: var(--color-neutral-light-white);
  transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
}

.cartao-prestador:hover .cartao-prestador__avatar {
  transform: scale(1.05);
}

.cartao-prestador__avatar img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
}

.cartao-prestador__identidade {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  min-width: 0;
}

.cartao-prestador__identidade h3 {
  display: -webkit-box;
  overflow: hidden;
  font-size: 1rem;
  font-weight: 600;
  line-height: 1.25;
  color: var(--color-neutral-dark);
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
}

.cartao-prestador__identidade p {
  overflow: hidden;
  font-size: 0.8rem;
  color: var(--color-neutral-lightest);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cartao-prestador__tags {
  position: relative;
  z-index: 1;
  min-height: 1.45rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  list-style: none;
}

.cartao-prestador__tags li {
  padding: 0.2rem 0.6rem;
  border-radius: 999px;
  background: color-mix(in srgb, var(--color-primary-lightest) 24%, white);
  color: var(--color-primary-dark);
  font-size: 0.7rem;
  font-weight: 600;
}

.cartao-prestador__tags .cartao-prestador__tag-mais {
  background: var(--color-neutral-light-light);
  color: var(--color-neutral-medium);
}

.cartao-prestador__meta {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
}

.cartao-prestador__meta-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 0;
}

.cartao-prestador__meta-item div {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.cartao-prestador__meta-item strong {
  overflow: hidden;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--color-neutral-dark);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cartao-prestador__meta-item span:not(.cartao-prestador__meta-icone) {
  font-size: 0.68rem;
  color: #778191;
  white-space: nowrap;
}

.cartao-prestador__meta-icone {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 1.9rem;
  height: 1.9rem;
  border-radius: 50%;
}

.cartao-prestador__meta-icone img {
  width: 0.9rem;
  height: 0.9rem;
}

.cartao-prestador__meta-icone--estrela {
  background: var(--color-warning-light);
}

.cartao-prestador__meta-icone--pin {
  background: #e7f4e8;
}

.cartao-prestador__rodape-info {
  position: relative;
  z-index: 1;
  display: flex;
  margin-top: auto;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0.35rem 0.75rem;
  font-size: 0.75rem;
  color: var(--color-neutral-medium);
}

.cartao-prestador__preco strong {
  color: var(--color-secondary-darkest);
  font-weight: 700;
}

.cartao-prestador__distancia {
  color: var(--color-primary-medium);
  font-weight: 600;
}

.cartao-prestador__divisor {
  width: 100%;
  height: 1px;
  margin: 0;
  border: none;
  background: var(--color-neutral-light-medium);
}

.cartao-prestador__acoes {
  position: relative;
  z-index: 1;
  display: flex;
  gap: 0.5rem;
}

.cartao-prestador__botao {
  position: relative;
  display: inline-flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  min-width: 0;
  padding: 0.55rem 0;
  border-radius: 0.5rem;
  font-size: 0.85rem;
  font-weight: 600;
  text-decoration: none;
  white-space: nowrap;
  overflow: hidden;
  transition:
    transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 240ms cubic-bezier(0.22, 1, 0.36, 1),
    background 220ms ease,
    color 220ms ease;
}

.cartao-prestador__botao::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    120deg,
    transparent 0%,
    rgba(255, 255, 255, 0.22) 35%,
    transparent 70%
  );
  transform: translateX(-130%);
  transition: transform 480ms ease;
}

.cartao-prestador__botao:hover {
  transform: translateY(-0.1rem);
}

.cartao-prestador__botao:hover::before {
  transform: translateX(130%);
}

.cartao-prestador__botao--primario {
  background: var(--color-primary-medium);
  color: var(--color-neutral-light-white);
  box-shadow: 0 0.75rem 1.5rem rgba(62, 58, 168, 0.16);
}

.cartao-prestador__botao--primario:hover {
  background: var(--color-primary-dark);
}

.cartao-prestador__botao--contorno {
  border: 1px solid var(--color-primary-darkest);
  color: var(--color-primary-darkest);
}

.cartao-prestador__botao--contorno:hover {
  border-color: var(--color-primary-medium);
  background: rgba(62, 58, 168, 0.06);
  color: var(--color-primary-medium);
}

@media (prefers-reduced-motion: reduce) {
  .cartao-prestador,
  .cartao-prestador__botao,
  .cartao-prestador__botao::before,
  .cartao-prestador__avatar {
    animation: none;
    transition: none;
  }
}
</style>
