<script setup lang="ts">
import { computed } from 'vue'
import type { Prestador, BarraRating } from '@/types/prestador'
import EstadoVazio from '@/components/comum/EstadoVazio.vue'
import ChamadaAba from '@/components/prestador/ChamadaAba.vue'
import CarrosselDepoimentos from '@/components/avaliacao/CarrosselDepoimentos.vue'
import MenuOrdenacao from '@/components/comum/MenuOrdenacao.vue'
import { opcoesOrdemAvaliacoes, useOrdenacaoAvaliacoes } from '@/composables/useOrdenacaoAvaliacoes'
import { estrelaCheia, iconeEstrela } from '@/utils/estrelas'

const props = defineProps<{
  prestador: Prestador
  ehProprio: boolean
  podeAvaliar: boolean
}>()

const emit = defineEmits<{ avaliar: []; solicitar: [especialidade: string] }>()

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

    <div v-if="prestador.avaliacoes.length > 1" class="avaliacoes-toolbar">
      <MenuOrdenacao v-model="ordem" :opcoes="opcoesOrdemAvaliacoes" />
    </div>

    <CarrosselDepoimentos
      v-if="prestador.avaliacoes.length"
      titulo="O que os clientes dizem"
      :avaliacoes="avaliacoesOrdenadas"
    />

    <EstadoVazio
      v-else
      compacto
      titulo="Ainda não há avaliações"
      texto="As avaliações aparecem aqui depois que um serviço contratado pela Workinhoo é concluído."
    />

    <ChamadaAba
      v-if="podeAvaliar"
      titulo="Sua experiência pode ajudar outras pessoas"
      descricao="Seu serviço com este profissional foi concluído. Conte como foi o atendimento e ajude a comunidade."
      rotulo-botao="Avaliar prestador"
      @acao="emit('avaliar')"
    />
  </div>
</template>

<style scoped>
.panel-avaliacoes {
  padding: 1.5rem;
  animation: fade-panel 0.5s cubic-bezier(0.22, 1, 0.36, 1) both;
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
  animation: surgir 0.5s cubic-bezier(0.22, 1, 0.36, 1) both;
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
}

@media (max-width: 30rem) {
  .panel-avaliacoes {
    padding: 0.875rem;
  }

  .rating-summary__score {
    font-size: 3.125rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .panel-avaliacoes,
  .avaliacoes-header,
  .rating-bar-fill {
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
</style>
