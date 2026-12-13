<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Prestador, BarraRating } from '@/types/prestador'
import ModalAvaliarPrestador from '@/components/avaliacao/ModalAvaliarPrestador.vue'
import CarrosselDepoimentos from '@/components/avaliacao/CarrosselDepoimentos.vue'
import MenuOrdenacao from '@/components/comum/MenuOrdenacao.vue'
import { opcoesOrdemAvaliacoes, useOrdenacaoAvaliacoes } from '@/composables/useOrdenacaoAvaliacoes'
import { estrelaCheia, iconeEstrela } from '@/utils/estrelas'

const props = defineProps<{
  prestador: Prestador
}>()

const modalAvaliarAberto = ref(false)

const { ordem, avaliacoesOrdenadas } = useOrdenacaoAvaliacoes(() => props.prestador.avaliacoes)

const barras = computed<BarraRating[]>(() => {
  const total = props.prestador.avaliacoes.length

  return [5, 4, 3, 2, 1].map((nota) => {
    const count = props.prestador.avaliacoes.filter((a) => Math.floor(a.nota) === nota).length

    return {
      nota,
      count,
      percentual: total > 0 ? Math.round((count / total) * 100) : 0,
    }
  })
})
</script>

<template>
  <div
    id="panel-avaliacoes"
    class="panel-avaliacoes"
    role="tabpanel"
    aria-labelledby="tab-avaliacoes"
  >
    <div class="avaliacoes-header">
      <div class="rating-summary">
        <div class="rating-summary__score" :aria-label="`Nota ${prestador.nota.toFixed(1)}`">
          {{ prestador.nota.toFixed(1) }}
        </div>

        <div class="rating-summary__meta">
          <div class="stars" aria-hidden="true">
            <img
              v-for="i in 5"
              :key="i"
              class="estrela"
              :src="iconeEstrela(prestador.nota, i - 1)"
              alt=""
              width="30"
              height="30"
            />
          </div>

          <div class="rating-summary__total">
            Baseado em
            <strong>{{ String(prestador.totalAvaliacoes).padStart(2, '0') }}</strong> avaliações
          </div>
        </div>
      </div>

      <div class="rating-bars" aria-label="Distribuição das avaliações">
        <div v-for="barra in barras" :key="barra.nota" class="rating-row">
          <span class="rating-row__label">{{ barra.nota.toFixed(1) }}</span>

          <img
            class="rating-row__star"
            :src="estrelaCheia"
            alt=""
            width="14"
            height="14"
            aria-hidden="true"
          />

          <div class="rating-bar-track">
            <div class="rating-bar-fill" :style="{ width: barra.percentual + '%' }"></div>
          </div>

          <span class="rating-row__count">{{ barra.count }}</span>
        </div>
      </div>
    </div>

    <div class="section-divider"></div>

    <div class="avaliacoes-toolbar">
      <MenuOrdenacao v-model="ordem" :opcoes="opcoesOrdemAvaliacoes" />
    </div>

    <CarrosselDepoimentos titulo="O que os clientes dizem" :avaliacoes="avaliacoesOrdenadas" />

    <div class="section-divider section-divider--bottom"></div>

    <div class="avalie-banner">
      <p class="avalie-banner__title">Sua experiência pode ajudar outras pessoas</p>
      <p class="avalie-banner__desc">
        Conte como foi o atendimento e ajude a comunidade a encontrar profissionais de confiança na
        Workinhoo
      </p>
      <button class="btn btn-primary" type="button" @click="modalAvaliarAberto = true">
        Avaliar prestador
      </button>
    </div>

    <ModalAvaliarPrestador
      :aberto="modalAvaliarAberto"
      :prestador="prestador"
      @fechar="modalAvaliarAberto = false"
      @publicado="modalAvaliarAberto = false"
    />
  </div>
</template>

<style scoped>
.panel-avaliacoes {
  padding: 1.5rem;
  animation: fade-panel 0.7s cubic-bezier(0.22, 1, 0.36, 1);
}

.avaliacoes-header {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 3rem;
  background: var(--color-neutral-light-white);
  border: 0.0625rem solid var(--color-neutral-light-light);
  border-radius: 1rem;
  padding: 1.75rem 2rem;
  box-shadow:
    0 0.0625rem 0.1875rem rgba(22, 29, 39, 0.07),
    0 1rem 2.25rem rgba(22, 29, 39, 0.04);
  align-items: center;
  animation: fade-up 0.72s cubic-bezier(0.22, 1, 0.36, 1);
}

.rating-summary {
  display: flex;
  align-items: center;
  gap: 1.25rem;
}

.rating-summary__score {
  font-size: 4.25rem;
  font-weight: 800;
  color: var(--color-neutral-dark);
  line-height: 1;
  letter-spacing: -0.04em;
}

.rating-summary__meta {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.rating-summary__total {
  font-size: 0.875rem;
  color: var(--color-neutral-lightest);
}

.stars {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
}

.rating-summary:hover .estrela {
  filter: saturate(1.05);
}

.rating-bars {
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
}

.rating-row {
  display: grid;
  grid-template-columns: 2.125rem 1rem 1fr 1.25rem;
  align-items: center;
  gap: 0.625rem;
}

.rating-row__label,
.rating-row__count {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--color-neutral-medium);
}

.rating-row__count {
  text-align: right;
}

.rating-bar-track {
  width: 100%;
  height: 0.3125rem;
  background: var(--color-neutral-light-medium);
  border-radius: 9999rem;
  overflow: hidden;
}

.rating-bar-fill {
  height: 100%;
  background: linear-gradient(
    90deg,
    var(--color-primary-medium) 0%,
    color-mix(in srgb, var(--color-primary-light) 75%, white) 100%
  );
  border-radius: 9999rem;
  transition: width 260ms ease;
  box-shadow: 0 0 0.5rem color-mix(in srgb, var(--color-primary-lightest) 38%, transparent);
}

.avaliacoes-toolbar {
  display: flex;
  justify-content: flex-end;
  margin: 1.5625rem 0 1.125rem;
}

.estrela {
  display: block;
  flex-shrink: 0;
  transition: filter 220ms ease;
}

.section-divider {
  height: 0.0625rem;
  background: var(--color-neutral-light-light);
  margin: 2.5rem 0;
}

.section-divider--bottom {
  margin: 1.375rem 0 1.125rem;
}

.avalie-banner {
  text-align: center;
  padding: 0.375rem 0 0;
  animation: fade-up 0.98s cubic-bezier(0.22, 1, 0.36, 1);
}

.avalie-banner__title {
  font-size: 1.5625rem;
  font-weight: 800;
  line-height: 1.2;
  color: var(--color-neutral-dark);
  margin-bottom: 0.625rem;
  margin-top: 1.25rem;
}

.avalie-banner__desc {
  font-size: 0.875rem;
  color: var(--color-neutral-light);
  margin-bottom: 1.125rem;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 12.125rem;
  padding: 0.875rem 3.75rem;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  font-weight: 600;
  transition:
    transform 180ms ease,
    box-shadow 220ms ease,
    background 180ms ease,
    filter 180ms ease;
  border: 0.125rem solid transparent;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  isolation: isolate;
}

.btn::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    120deg,
    transparent 0%,
    rgba(255, 255, 255, 0.22) 38%,
    transparent 72%
  );
  transform: translateX(-130%);
  transition: transform 480ms ease;
  z-index: 0;
}

.btn:hover::before {
  transform: translateX(130%);
}

.btn > * {
  position: relative;
  z-index: 1;
}

.btn-primary {
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--color-primary-dark) 92%, white) 0%,
    var(--color-primary-dark) 100%
  );
  color: var(--color-neutral-light-white);
  box-shadow: 0 0.875rem 1.5rem rgba(22, 29, 39, 0.12);
}

.btn-primary:hover {
  background: linear-gradient(
    180deg,
    var(--color-primary-dark) 0%,
    var(--color-primary-medium) 100%
  );
  transform: translateY(-0.125rem);
  box-shadow: 0 1rem 2rem rgba(22, 29, 39, 0.16);
  filter: saturate(1.03);
}

.btn-primary:active {
  transform: scale(0.985);
}

@media (max-width: 67.5rem) {
  .avaliacoes-header {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }
}

@media (max-width: 48rem) {
  .panel-avaliacoes {
    padding: 1.25rem;
  }

  .avaliacoes-header {
    padding: 1.375rem 1.25rem;
  }

  .rating-summary {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.875rem;
  }

  .rating-summary__score {
    font-size: 3.5rem;
  }

  .btn {
    padding: 0.875rem 2rem;
    min-width: 100%;
    width: 100%;
    max-width: 18rem;
  }

  .avalie-banner {
    display: flex;
    flex-direction: column;
    align-items: center;
  }
}

@media (max-width: 40rem) {
  .avaliacoes-toolbar {
    justify-content: flex-start;
    margin: 1.25rem 0 1rem;
  }

  .panel-avaliacoes {
    padding: 1rem;
  }

  .avaliacoes-header {
    padding: 1.25rem 1rem;
    border-radius: 0.875rem;
  }

  .rating-row {
    grid-template-columns: 1.875rem 0.875rem 1fr 1.125rem;
    gap: 0.5rem;
  }

  .rating-row__label,
  .rating-row__count,
  .rating-summary__total {
    font-size: 0.75rem;
  }

  .avalie-banner__title {
    font-size: 1.5rem;
  }
}

@media (max-width: 30rem) {
  .panel-avaliacoes {
    padding: 0.875rem;
  }

  .rating-summary__score {
    font-size: 3.125rem;
  }

  .avalie-banner__title {
    font-size: 1.375rem;
  }

  .avalie-banner__desc {
    font-size: 0.8125rem;
  }

  .btn {
    max-width: 100%;
    padding: 0.8125rem 1.25rem;
  }
}

@media (hover: none) {
  .btn-primary:hover {
    transform: none;
  }

  .btn:hover::before {
    transform: translateX(-130%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .panel-avaliacoes,
  .avaliacoes-header,
  .avalie-banner,
  .rating-bar-fill,
  .btn,
  .btn::before {
    animation: none !important;
    transition: none !important;
  }
}

@keyframes fade-panel {
  from {
    opacity: 0;
    transform: translateY(0.75rem);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes fade-up {
  from {
    opacity: 0;
    transform: translateY(0.625rem);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
