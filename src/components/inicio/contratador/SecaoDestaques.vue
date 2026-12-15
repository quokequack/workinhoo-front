<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import SecaoInicio from '@/components/inicio/SecaoInicio.vue'
import CabecalhoSecao from '@/components/inicio/CabecalhoSecao.vue'
import { useCarrosselPaginado } from '@/composables/useCarrosselPaginado'
import { listarDestaques } from '@/services/prestadores'
import { useAoAlterarDados } from '@/composables/useAoAlterarDados'
import { fotoOuAvatar } from '@/utils/avatar'
import type { PrestadorResumo } from '@/types/prestador'
import estrelaPrestadorImg from '@/assets/icons/estrela-card.svg'
import pinLocalizacaoImg from '@/assets/icons/pin-card.svg'
import setaCarrosselImg from '@/assets/icons/seta-carrossel.svg'
import prestadoresVazioImg from '@/assets/images/ilustracoes/prestadores-vazio.webp'

const POR_VEZ = 5
const POSICAO_CENTRAL = Math.floor(POR_VEZ / 2)

const prestadoresDestaque = ref<PrestadorResumo[]>([])
const carregado = ref(false)

async function carregar() {
  try {
    prestadoresDestaque.value = await listarDestaques()
  } catch {
    prestadoresDestaque.value = []
  } finally {
    carregado.value = true
  }
}

onMounted(carregar)
useAoAlterarDados(carregar)

const { indice, animando, direcao, podeVoltar, podeAvancar, avancar, voltar, iniciarArraste } =
  useCarrosselPaginado(POSICAO_CENTRAL, () =>
    Math.max(POSICAO_CENTRAL, prestadoresDestaque.value.length - 3),
  )

const prestadoresVisiveis = computed(() => {
  const inicio = Math.max(0, indice.value - POSICAO_CENTRAL)
  return prestadoresDestaque.value.slice(inicio, inicio + POR_VEZ)
})

const classeTrilho = computed(() => (animando.value ? `carousel-track--${direcao.value}` : ''))

function ehCentral(prestador: PrestadorResumo) {
  const lista = prestadoresVisiveis.value
  const central = lista[Math.min(POSICAO_CENTRAL, Math.floor((lista.length - 1) / 2))]
  return central?.id === prestador.id
}

function area(prestador: PrestadorResumo) {
  return prestador.atendeCidadeToda ? 'Cidade toda' : `${prestador.bairrosAtendidos} bairros`
}
</script>

<template>
  <SecaoInicio>
    <CabecalhoSecao class="reveal" subtitulo="Baseado em avaliações e serviços concluídos">
      <template #titulo>Prestadores <em>em destaque</em></template>
    </CabecalhoSecao>

    <template v-if="!carregado">
      <div class="featured__carregando" aria-hidden="true"></div>
    </template>

    <template v-else-if="prestadoresDestaque.length > 0">
      <div class="featured__mobile reveal reveal--delay-1">
        <div class="featured__track">
          <article
            v-for="prestador in prestadoresDestaque"
            :key="prestador.id"
            class="provider-card"
          >
            <div class="provider-card__glow"></div>

            <div class="provider-card__info">
              <div class="provider-card__photo-group">
                <div class="provider-card__avatar">
                  <img
                    class="provider-card__photo"
                    :src="fotoOuAvatar(prestador.foto, prestador.nome)"
                    :alt="`Foto de ${prestador.nome}`"
                    width="75"
                    height="75"
                    loading="lazy"
                  />
                </div>

                <div class="provider-card__name-group">
                  <h3>{{ prestador.nome }}</h3>
                  <p class="provider-card__role" :title="prestador.profissao">
                    {{ prestador.profissao }}
                  </p>
                </div>
              </div>

              <div class="provider-card__meta">
                <div class="provider-card__meta-item">
                  <div class="provider-card__meta-icon provider-card__meta-icon--star">
                    <img :src="estrelaPrestadorImg" alt="" />
                  </div>
                  <div class="provider-card__meta-text">
                    <span class="provider-card__meta-value">{{ prestador.nota.toFixed(1) }}</span>
                    <span class="provider-card__meta-label"
                      ><b>{{ prestador.totalAvaliacoes }}</b> avaliações</span
                    >
                  </div>
                </div>

                <div class="provider-card__meta-item">
                  <div class="provider-card__meta-icon provider-card__meta-icon--pin">
                    <img :src="pinLocalizacaoImg" alt="" />
                  </div>
                  <div class="provider-card__meta-text">
                    <span class="provider-card__meta-value">{{ prestador.cidade }}</span>
                    <span class="provider-card__meta-label">{{ area(prestador) }}</span>
                  </div>
                </div>
              </div>
            </div>

            <hr class="provider-card__divider" />

            <div class="provider-card__actions">
              <RouterLink
                :to="{ name: 'prestador-sobre', params: { id: prestador.id } }"
                class="provider-card__btn provider-card__btn--primary"
              >
                Ver perfil
              </RouterLink>
            </div>
          </article>
        </div>
      </div>

      <div class="featured__desktop reveal reveal--delay-1">
        <div class="featured__desktop-viewport" @mousedown="iniciarArraste">
          <div class="featured__desktop-track" :class="classeTrilho">
            <article
              v-for="prestador in prestadoresVisiveis"
              :key="prestador.id"
              class="provider-card"
              :class="{ 'provider-card--central': ehCentral(prestador) }"
            >
              <div class="provider-card__glow"></div>

              <div class="provider-card__info">
                <div class="provider-card__photo-group">
                  <div class="provider-card__avatar">
                    <img
                      class="provider-card__photo"
                      :src="fotoOuAvatar(prestador.foto, prestador.nome)"
                      :alt="`Foto de ${prestador.nome}`"
                      loading="lazy"
                    />
                  </div>

                  <div class="provider-card__name-group">
                    <h3>{{ prestador.nome }}</h3>
                    <p class="provider-card__role" :title="prestador.profissao">
                      {{ prestador.profissao }}
                    </p>
                  </div>
                </div>

                <div class="provider-card__meta">
                  <div class="provider-card__meta-item">
                    <div class="provider-card__meta-icon provider-card__meta-icon--star">
                      <img :src="estrelaPrestadorImg" alt="" />
                    </div>
                    <div class="provider-card__meta-text">
                      <span class="provider-card__meta-value">{{ prestador.nota.toFixed(1) }}</span>
                      <span class="provider-card__meta-label"
                        ><b>{{ prestador.totalAvaliacoes }}</b> avaliações</span
                      >
                    </div>
                  </div>

                  <div class="provider-card__meta-item">
                    <div class="provider-card__meta-icon provider-card__meta-icon--pin">
                      <img :src="pinLocalizacaoImg" alt="" />
                    </div>
                    <div class="provider-card__meta-text">
                      <span class="provider-card__meta-value">{{ prestador.cidade }}</span>
                      <span class="provider-card__meta-label">{{ area(prestador) }}</span>
                    </div>
                  </div>
                </div>
              </div>

              <hr class="provider-card__divider" />

              <div class="provider-card__actions">
                <RouterLink
                  :to="{ name: 'prestador-sobre', params: { id: prestador.id } }"
                  class="provider-card__btn provider-card__btn--primary"
                >
                  Ver perfil
                </RouterLink>
                <RouterLink
                  :to="{
                    name: 'prestador-sobre',
                    params: { id: prestador.id },
                    query: { solicitar: '1' },
                  }"
                  class="provider-card__btn provider-card__btn--outline"
                >
                  Solicitar serviço
                </RouterLink>
              </div>
            </article>
          </div>
        </div>

        <div class="featured__nav">
          <button
            type="button"
            class="featured__nav-btn featured__nav-btn--prev"
            :disabled="!podeVoltar || animando"
            aria-label="Voltar prestadores"
            @click="voltar"
          >
            <img :src="setaCarrosselImg" alt="" />
          </button>

          <button
            type="button"
            class="featured__nav-btn featured__nav-btn--next"
            :disabled="!podeAvancar || animando"
            aria-label="Avançar prestadores"
            @click="avancar"
          >
            <img :src="setaCarrosselImg" alt="" />
          </button>
        </div>
      </div>
    </template>

    <template v-else>
      <div class="featured__empty reveal reveal--delay-1">
        <h3 class="featured__empty-title">Ainda não temos prestadores em destaque</h3>
        <p class="featured__empty-text">
          Estamos cadastrando novos profissionais na plataforma. Em breve você encontrará os
          melhores prestadores da sua região aqui.
        </p>
        <img
          :src="prestadoresVazioImg"
          alt="Nenhum prestador em destaque"
          class="featured__empty-img"
        />
        <RouterLink
          :to="{ name: 'tornar-se-prestador' }"
          class="provider-card__btn provider-card__btn--primary featured__empty-cta"
        >
          Quero ser prestador
        </RouterLink>
      </div>
    </template>
  </SecaoInicio>
</template>

<style scoped>
.featured__mobile {
  width: 100%;
}

.featured__desktop {
  display: none;
}

.featured__track {
  display: flex;
  gap: 1rem;
  overflow-x: auto;
  overflow-y: hidden;
  padding: 1rem;
  width: 100%;
  scrollbar-width: none;
  -ms-overflow-style: none;
  scroll-snap-type: x mandatory;
  cursor: grab;
}

.featured__track:active {
  cursor: grabbing;
}

.featured__track::-webkit-scrollbar {
  display: none;
}

.provider-card {
  position: relative;
  flex: 0 0 12.5rem;
  width: 12.5rem;
  padding: 1rem;
  border-radius: 0.9rem;
  background: var(--color-neutral-light-lightest);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  border: 1px solid rgba(201, 211, 227, 0.55);
  scroll-snap-align: start;
  transition:
    transform 280ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 280ms cubic-bezier(0.22, 1, 0.36, 1),
    border-color 220ms ease,
    background 220ms ease,
    opacity 260ms ease;
}

.provider-card__glow {
  position: absolute;
  inset: auto auto -2.5rem -2rem;
  width: 5rem;
  height: 5rem;
  border-radius: 999px;
  background: rgba(107, 104, 202, 0.13);
  filter: blur(18px);
  opacity: 0;
  pointer-events: none;
  transition: opacity 260ms ease;
}

.provider-card:hover {
  transform: translateY(-0.32rem);
  border-color: rgba(107, 104, 202, 0.26);
}

.provider-card:hover .provider-card__glow {
  opacity: 1;
}

.provider-card:hover .provider-card__avatar {
  transform: translateY(-0.1rem) scale(1.04);
  box-shadow:
    0 0.25rem 0.875rem rgba(22, 29, 39, 0.1),
    0 1rem 2rem rgba(22, 29, 39, 0.08);
}

.provider-card__info {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  position: relative;
  z-index: 1;
}

.provider-card__photo-group {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.provider-card__avatar {
  width: 4.5rem;
  height: 4.5rem;
  border-radius: 50%;
  border: 2.5px solid var(--color-primary-medium);
  padding: 3px;
  background: var(--color-neutral-light-white);
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  overflow: hidden;
  transition:
    transform 240ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 260ms cubic-bezier(0.22, 1, 0.36, 1);
}

.provider-card__photo {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
  display: block;
  flex-shrink: 0;
}

.provider-card__name-group {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.2rem;
  width: 100%;
  min-width: 0;
  text-align: center;
}

.provider-card__name-group h3,
.provider-card__role {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
}

.provider-card__name-group h3 {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--color-neutral-dark);
  margin: 0;
  white-space: nowrap;
}

.provider-card__role {
  font-size: 0.6875rem;
  color: var(--color-neutral-lightest);
  margin: 0;
  white-space: nowrap;
}

.provider-card__meta {
  display: flex;
  width: 100%;
  justify-content: space-between;
  align-items: flex-start;
  padding: 0 0.25rem;
}

.provider-card__meta-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
  flex: 1;
}

.provider-card__meta-icon {
  display: flex;
  width: 1.75rem;
  height: 1.75rem;
  justify-content: center;
  align-items: center;
  border-radius: 50%;
  flex-shrink: 0;
  transition:
    transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 220ms ease;
}

.provider-card:hover .provider-card__meta-icon {
  transform: scale(1.06);
  box-shadow: 0 0.5rem 1rem rgba(22, 29, 39, 0.08);
}

.provider-card__meta-icon--star {
  background: var(--color-warning-light);
}

.provider-card__meta-icon--pin {
  background: #e7f4e8;
}

.provider-card__meta-icon img {
  width: 0.9rem;
  height: 0.9rem;
  object-fit: contain;
}

.provider-card__meta-text {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.15rem;
}

.provider-card__meta-value {
  font-size: 0.7rem;
  font-weight: 600;
  color: var(--color-neutral-dark);
  white-space: nowrap;
}

.provider-card__meta-label {
  font-size: 0.6rem;
  color: #778191;
  white-space: nowrap;
}

.provider-card__divider {
  width: 100%;
  height: 1px;
  background: var(--color-neutral-light-dark);
  border: none;
  margin: 0;
  opacity: 0.75;
}

.provider-card__actions {
  display: flex;
  gap: 0.4rem;
  width: 100%;
  position: relative;
  z-index: 1;
}

.provider-card__btn {
  position: relative;
  text-decoration: none;
  display: inline-flex;
  justify-content: center;
  align-items: center;
  padding: 0.5rem 0;
  border-radius: 0.5rem;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  border: none;
  white-space: nowrap;
  flex: 1;
  min-width: 0;
  overflow: hidden;
  transition:
    transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 240ms cubic-bezier(0.22, 1, 0.36, 1),
    background 220ms ease,
    border-color 220ms ease,
    color 220ms ease;
}

.provider-card__btn::before {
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

.provider-card__btn:hover::before {
  transform: translateX(130%);
}

.provider-card__btn:hover {
  transform: translateY(-0.1rem);
}

.provider-card__btn:active {
  transform: scale(0.985);
}

.provider-card__btn--primary {
  background: var(--color-primary-medium);
  color: var(--color-neutral-light-white);
  box-shadow: 0 0.75rem 1.5rem rgba(62, 58, 168, 0.16);
}

.provider-card__btn--primary:hover {
  background: var(--color-primary-dark);
  box-shadow: 0 1rem 1.75rem rgba(62, 58, 168, 0.24);
}

.provider-card__btn--outline {
  background: transparent;
  color: var(--color-primary-darkest);
  border: 1px solid var(--color-primary-darkest);
}

.provider-card__btn--outline:hover {
  background: rgba(62, 58, 168, 0.06);
  border-color: var(--color-primary-medium);
  color: var(--color-primary-medium);
}

.featured__carregando {
  width: 100%;
  height: 18rem;
  border-radius: 1rem;
  background: linear-gradient(
    100deg,
    rgba(228, 233, 241, 0.6) 30%,
    rgba(245, 247, 250, 0.95) 50%,
    rgba(228, 233, 241, 0.6) 70%
  );
  background-size: 200% 100%;
  animation: carregandoDestaques 1.4s ease-in-out infinite;
}

@keyframes carregandoDestaques {
  from {
    background-position: 100% 0;
  }

  to {
    background-position: -100% 0;
  }
}

.featured__empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  text-align: center;
  padding: 1.5rem 1rem;
}

.featured__empty-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--color-neutral-dark);
}

.featured__empty-text {
  font-size: 0.875rem;
  color: var(--color-neutral-medium);
  max-width: 20rem;
}

.featured__empty-img {
  width: 10rem;
  height: auto;
}

.featured__empty-cta {
  margin-top: 0.5rem;
  flex: unset;
  width: auto;
  padding: 0.75rem 2rem;
  border-radius: 0.75rem;
}

@media (min-width: 768px) {
  .featured__mobile {
    display: none;
  }

  .featured__desktop {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
  }

  .featured__desktop-viewport {
    position: relative;
    width: 100%;
    padding: 1.4rem 0;
    overflow: visible;
    cursor: grab;
  }

  .featured__desktop-viewport:active {
    cursor: grabbing;
  }

  .featured__desktop-track {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 1.25rem;
    width: 100%;
    padding: 1rem 3rem;
    box-sizing: border-box;
    min-height: 24rem;
    transition:
      transform 300ms cubic-bezier(0.22, 1, 0.36, 1),
      opacity 300ms ease;
    will-change: transform, opacity;
    user-select: none;
  }

  .featured__desktop-track.carousel-track--next {
    animation: desktopTrackNext 300ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  .featured__desktop-track.carousel-track--prev {
    animation: desktopTrackPrev 300ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  .featured__desktop .provider-card {
    display: flex;
    width: 14rem;
    min-width: 14rem;
    padding: 1.25rem 0.875rem;
    flex-direction: column;
    align-items: center;
    gap: 1rem;
    flex-shrink: 0;
    border-radius: 1rem;
    background: var(--color-neutral-light-lightest);
    box-shadow: 0 0.5rem 1.2rem rgba(22, 29, 39, 0.06);
    transform: scale(0.94);
    opacity: 0.88;
  }

  .featured__desktop .provider-card--central {
    width: 16rem;
    min-width: 16rem;
    padding: 1.55rem 1.1rem;
    gap: 1.2rem;
    border-radius: 1.08rem;
    background: var(--color-neutral-light-lightest);
    box-shadow:
      0 0.5rem 1.25rem rgba(86, 86, 86, 0.08),
      0 1.4rem 2.4rem rgba(22, 29, 39, 0.08);
    transform: scale(1);
    opacity: 1;
  }

  .featured__desktop .provider-card__avatar {
    width: 4.75rem;
    height: 4.75rem;
  }

  .featured__desktop .provider-card__btn {
    font-size: 0.62rem;
    padding: 0.5rem 0;
  }

  .featured__nav {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 0.5rem;
  }

  .featured__nav-btn {
    display: flex;
    width: 2.75rem;
    height: 2.75rem;
    justify-content: center;
    align-items: center;
    border-radius: 50%;
    border: 1.5px solid var(--color-primary-medium);
    background: var(--color-neutral-light-white);
    box-shadow: 0 0.875rem 1.5rem rgba(22, 29, 39, 0.08);
    cursor: pointer;
    padding: 0;
    transition:
      transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
      box-shadow 240ms ease,
      background 220ms ease,
      border-color 220ms ease,
      opacity 220ms ease;
  }

  .featured__nav-btn:hover:not(:disabled) {
    transform: translateY(-0.12rem);
    background: rgba(62, 58, 168, 0.05);
    border-color: var(--color-primary-light);
  }

  .featured__nav-btn img {
    width: 0.8rem;
    height: auto;
  }

  .featured__nav-btn--prev img {
    transform: rotate(180deg);
  }

  .featured__nav-btn:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  .featured__empty-title {
    font-size: 1.5rem;
  }

  .featured__empty-text {
    max-width: 30rem;
  }

  .featured__empty-img {
    width: 14rem;
  }

  .provider-card:hover {
    transform: translateY(-0.32rem);
    border-color: rgba(107, 104, 202, 0.26);
    box-shadow:
      0 0.5rem 1.25rem rgba(22, 29, 39, 0.08),
      0 1.4rem 2.6rem rgba(22, 29, 39, 0.08);
  }
}

@media (hover: none) {
  .provider-card:hover,
  .provider-card__btn:hover,
  .featured__nav-btn:hover {
    transform: none;
  }

  .provider-card:hover .provider-card__glow {
    opacity: 0;
    transform: translateX(-130%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .provider-card,
  .provider-card__glow,
  .provider-card__avatar,
  .provider-card__meta-icon,
  .provider-card__btn,
  .provider-card__btn::before,
  .featured__nav-btn,
  .featured__desktop-track {
    animation: none !important;
    transition: none !important;
  }
}

@keyframes desktopTrackNext {
  0% {
    opacity: 0.72;
    transform: translateX(22px);
  }

  100% {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes desktopTrackPrev {
  0% {
    opacity: 0.72;
    transform: translateX(-22px);
  }

  100% {
    opacity: 1;
    transform: translateX(0);
  }
}
</style>
