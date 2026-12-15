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
    titulo: 'Solicitações recebidas',
    label: 'Solicitações recebidas',
    valor: doisDigitos(props.recebidas),
    icone: solicitacoesRecebidasIcon,
  },
  {
    titulo: 'Avaliação média',
    label: 'Avaliação média',
    valor: props.totalAvaliacoes > 0 ? props.nota.toFixed(1) : '—',
    icone: estrelaIcon,
  },
  {
    titulo: 'Total de avaliações',
    label: 'Avaliações recebidas',
    valor: doisDigitos(props.totalAvaliacoes),
    icone: grupoIcon,
  },
  {
    titulo: 'Portfólio',
    label: 'Trabalhos publicados',
    valor: doisDigitos(props.portfolio),
    icone: fotosIcon,
  },
  {
    titulo: 'Especialidades',
    label: 'Especialidades cadastradas',
    valor: doisDigitos(props.especialidades),
    icone: especialidadesIcon,
  },
])
</script>

<template>
  <SecaoInicio>
    <CabecalhoSecao class="reveal" titulo="Seu perfil em números" />

    <div class="stats-grid reveal reveal--delay-1">
      <article v-for="stat in statCards" :key="stat.label" class="stat-card">
        <span class="stat-card__title">{{ stat.titulo }}</span>
        <div class="stat-card__icon-wrap">
          <img :src="stat.icone" :alt="stat.label" class="stat-card__icon" />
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
  width: 100%;
  overflow-x: auto;
  padding: 0.5rem 0 0.75rem;
  scrollbar-width: none;
}

.stats-grid::-webkit-scrollbar {
  display: none;
}

.stat-card {
  flex: 0 0 8.5rem;
  min-height: 8rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 1.25rem 0.75rem;
  border: 1px solid rgba(201, 211, 227, 0.6);
  border-radius: 0.9rem;
  background: var(--color-neutral-light-white);
  text-align: center;
  box-shadow: 0 0.125rem 0.5rem rgba(22, 29, 39, 0.04);
  transition:
    transform 260ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 260ms ease,
    border-color 220ms ease;
}

.stat-card__title {
  font-weight: 600;
  font-size: 1rem;
  text-align: center;
  line-height: 1.25;
  min-height: 2.5rem;
}

.stat-card:hover {
  transform: translateY(-0.25rem);
  border-color: rgba(107, 104, 202, 0.32);
  box-shadow: 0 0.5rem 1.25rem rgba(22, 29, 39, 0.09);
}

.stat-card__icon-wrap {
  width: 3rem;
  height: 3rem;
  border-radius: 50%;
  background-color: var(--color-neutral-light-dark);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
}

.stat-card:hover .stat-card__icon-wrap {
  transform: scale(1.08);
}

.stat-card__icon {
  width: 1.375rem;
  height: 1.375rem;
  object-fit: contain;
}

.stat-card__value {
  font-size: 1.625rem;
  font-weight: 700;
  color: var(--color-neutral-dark);
  line-height: 1;
}

.stat-card__label {
  font-size: 0.65rem;
  color: var(--color-neutral-lightest);
  font-weight: 500;
  line-height: 1.3;
}

@media (min-width: 768px) {
  .stats-grid {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    overflow: visible;
    padding: 0.5rem 0;
    gap: 1rem;
  }

  .stat-card {
    flex: unset;
    min-height: 9.5rem;
    padding: 1.5rem 1rem;
    gap: 0.75rem;
  }

  .stat-card__icon-wrap {
    width: 3.5rem;
    height: 3.5rem;
  }

  .stat-card__icon {
    width: 1.375rem;
    height: 1.375rem;
  }

  .stat-card__value {
    font-size: 2rem;
  }

  .stat-card__label {
    font-size: 0.75rem;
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
    animation: none !important;
    transition: none !important;
  }
}
</style>
