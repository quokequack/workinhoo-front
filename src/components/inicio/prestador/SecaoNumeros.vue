<script setup lang="ts">
import { computed } from 'vue'
import SecaoInicio from '@/components/inicio/SecaoInicio.vue'
import CabecalhoSecao from '@/components/inicio/CabecalhoSecao.vue'
import solicitacoesRecebidasIcon from '@/assets/icons/solicitacoes-recebidas.svg'
import estrelaIcon from '@/assets/icons/estrela-hero.svg'
import grupoIcon from '@/assets/icons/grupo.svg'
import fotosIcon from '@/assets/icons/fotos.svg'
import especialidadesIcon from '@/assets/icons/especialidades-hero.svg'

const props = defineProps<{
  recebidas: number
  nota: number
  totalAvaliacoes: number
  portfolio: number
  especialidades: number
}>()

const doisDigitos = (valor: number) => String(valor).padStart(2, '0')

const statCards = computed(() => [
  {
    label: 'Solicitações recebidas',
    tom: 'roxo',
    valor: doisDigitos(props.recebidas),
    icone: solicitacoesRecebidasIcon,
  },
  {
    label: 'Avaliação média',
    tom: 'amarelo',
    valor: props.totalAvaliacoes > 0 ? props.nota.toFixed(1) : '—',
    icone: estrelaIcon,
  },
  {
    label: 'Avaliações recebidas',
    tom: 'verde',
    valor: doisDigitos(props.totalAvaliacoes),
    icone: grupoIcon,
  },
  {
    label: 'Trabalhos no portfólio',
    tom: 'lilas',
    valor: doisDigitos(props.portfolio),
    icone: fotosIcon,
  },
  {
    label: 'Especialidades',
    tom: 'rosa',
    valor: doisDigitos(props.especialidades),
    icone: especialidadesIcon,
  },
])
</script>

<template>
  <SecaoInicio>
    <CabecalhoSecao class="reveal" titulo="Seu perfil em números" />

    <div class="stats-grid reveal reveal--delay-1">
      <article
        v-for="stat in statCards"
        :key="stat.label"
        class="stat-card"
        :class="`stat-card--${stat.tom}`"
      >
        <div class="stat-card__icon-wrap">
          <img :src="stat.icone" alt="" class="stat-card__icon" />
        </div>
        <span class="stat-card__value">{{ stat.valor }}</span>
        <span class="stat-card__label">{{ stat.label }}</span>
      </article>
    </div>
  </SecaoInicio>
</template>

<style scoped>
.stats-grid {
  display: flex;
  gap: 0.75rem;
  width: calc(100% + 2rem);
  margin: -0.5rem -1rem -1rem;
  padding: 0.5rem 1rem 1rem;
  overflow-x: auto;
  scrollbar-width: none;
}

.stats-grid::-webkit-scrollbar {
  display: none;
}

.stat-card {
  position: relative;
  display: flex;
  flex: 0 0 10rem;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.35rem;
  padding: 1.25rem;
  border: 1px solid rgba(201, 211, 227, 0.6);
  border-radius: var(--raio-cartao);
  background: var(--color-neutral-light-white);
  box-shadow: 0 0.35rem 1rem rgba(22, 29, 39, 0.04);
  overflow: hidden;
  --tom: var(--color-primary-medium);
  --tom-claro: var(--color-primary-light);
  transition:
    transform 260ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 260ms ease,
    border-color 220ms ease;
}

.stat-card::after {
  content: '';
  position: absolute;
  top: -2.5rem;
  right: -2.5rem;
  width: 6rem;
  height: 6rem;
  border-radius: 50%;
  background: var(--tom-claro);
  opacity: 0.1;
  pointer-events: none;
}

.stat-card--amarelo {
  --tom: var(--color-warning-dark);
  --tom-claro: var(--color-warning-medium);
}

.stat-card--verde {
  --tom: var(--color-secondary-dark);
  --tom-claro: var(--color-secondary-medium);
}

.stat-card--lilas {
  --tom: var(--color-primary-light);
  --tom-claro: var(--color-primary-lightest);
}

.stat-card--rosa {
  --tom: var(--color-error-dark);
  --tom-claro: var(--color-error-medium);
}

.stat-card:hover {
  transform: translateY(-0.25rem);
  border-color: color-mix(in srgb, var(--tom-claro) 40%, white);
  box-shadow: 0 1rem 2rem rgba(22, 29, 39, 0.08);
}

.stat-card__icon-wrap {
  display: flex;
  width: 2.75rem;
  height: 2.75rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  margin-bottom: 0.65rem;
  border-radius: 0.8rem;
  background: linear-gradient(145deg, var(--tom-claro), var(--tom));
  box-shadow: 0 0.6rem 1.2rem color-mix(in srgb, var(--tom) 30%, transparent);
  transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
}

.stat-card:hover .stat-card__icon-wrap {
  transform: rotate(-6deg) scale(1.05);
}

.stat-card__icon {
  width: 1.25rem;
  height: 1.25rem;
  object-fit: contain;
}

.stat-card__value {
  color: var(--color-neutral-dark);
  font-size: 1.9rem;
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.03em;
}

.stat-card__label {
  color: var(--color-neutral-light);
  font-size: 0.8rem;
  font-weight: 500;
  line-height: 1.3;
}

@media (min-width: 768px) {
  .stats-grid {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    width: 100%;
    margin: 0;
    padding: 0;
    overflow: visible;
    gap: 1rem;
  }

  .stat-card {
    padding: 1.5rem;
  }

  .stat-card__value {
    font-size: 2.25rem;
  }

  .stat-card__label {
    font-size: 0.85rem;
  }
}

@media (hover: none) {
  .stat-card:hover {
    transform: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .stat-card,
  .stat-card__icon-wrap {
    transition: none !important;
  }
}
</style>
