<script setup lang="ts">
import { ref, computed } from 'vue'
import type { Prestador, PortfolioItem } from '@/types/prestador'
import ModalImagemPortfolio from '@/components/prestador/ModalImagemPortfolio.vue'
import ModalSolicitarOrcamento from '@/components/orcamento/ModalSolicitarOrcamento.vue'
import checkPurple from '@/assets/icons/check-roxo.svg'

const CHECK_PURPLE = checkPurple

const props = defineProps<{
  prestador: Prestador
}>()

const filtroAtivo = ref<string>('todos')
const modalAberto = ref(false)
const itemSelecionado = ref<PortfolioItem | null>(null)
const modalOrcamentoAberto = ref(false)

const todosServicos = computed<string[]>(() => {
  const set = new Set<string>()

  props.prestador.portfolio.forEach((item) => {
    item.categorias.forEach((categoria) => set.add(categoria))
  })

  return Array.from(set)
})

const itensFiltrados = computed(() => {
  if (filtroAtivo.value === 'todos') {
    return props.prestador.portfolio
  }

  return props.prestador.portfolio.filter((item) => item.categorias.includes(filtroAtivo.value))
})

function setFiltro(categoria: string) {
  filtroAtivo.value = categoria
}

function abrirModal(item: PortfolioItem) {
  itemSelecionado.value = item
  modalAberto.value = true
}

function fecharModal() {
  modalAberto.value = false
  itemSelecionado.value = null
}

function abrirModalOrcamento() {
  modalOrcamentoAberto.value = true
}

function fecharModalOrcamento() {
  modalOrcamentoAberto.value = false
}
</script>

<template>
  <div id="panel-portfolio" class="portfolio-panel" role="tabpanel" aria-labelledby="tab-portfolio">
    <h2 class="section-title">Trabalhos realizados</h2>
    <p class="section-subtitle">Confira alguns serviços já realizados por este profissional</p>

    <div class="portfolio-filters" role="group" aria-label="Filtrar por serviço">
      <button
        class="filter-btn"
        :class="{ active: filtroAtivo === 'todos' }"
        type="button"
        @click="setFiltro('todos')"
      >
        <img
          v-if="filtroAtivo === 'todos'"
          class="filter-btn__icon"
          :src="CHECK_PURPLE"
          alt=""
          width="14"
          height="14"
          aria-hidden="true"
        />
        <span>Todos</span>
      </button>

      <button
        v-for="servico in todosServicos"
        :key="servico"
        class="filter-btn"
        :class="{ active: filtroAtivo === servico }"
        type="button"
        @click="setFiltro(servico)"
      >
        <img
          v-if="filtroAtivo === servico"
          class="filter-btn__icon"
          :src="CHECK_PURPLE"
          alt=""
          width="14"
          height="14"
          aria-hidden="true"
        />
        <span>{{ servico }}</span>
      </button>
    </div>

    <div class="portfolio-grid">
      <button
        v-for="item in itensFiltrados"
        :key="item.id"
        class="portfolio-item"
        type="button"
        :aria-label="`Ver detalhes de ${item.titulo || item.alt}`"
        @click="abrirModal(item)"
      >
        <img :src="item.imagemUrl" :alt="item.alt" width="400" height="400" loading="lazy" />

        <div class="portfolio-item__overlay">
          <div class="portfolio-item__overlay-content">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M1.5 12S5.5 5 12 5s10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12Z"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2" />
            </svg>
            <span>Ver detalhes</span>
          </div>
        </div>
      </button>
    </div>

    <div class="portfolio-divider"></div>

    <div class="portfolio-cta">
      <p class="portfolio-cta__title">Gostou do trabalho deste profissional?</p>
      <p class="portfolio-cta__desc">Entre em contato e solicite informações sobre o serviço</p>
      <button class="btn btn-primary" type="button" @click="abrirModalOrcamento">
        Solicitar orçamento
      </button>
    </div>

    <ModalImagemPortfolio :aberto="modalAberto" :item="itemSelecionado" @fechar="fecharModal" />

    <ModalSolicitarOrcamento
      :aberto="modalOrcamentoAberto"
      :prestador="prestador"
      @fechar="fecharModalOrcamento"
    />
  </div>
</template>

<style scoped>
.portfolio-panel {
  padding: 0 1.5rem;
  animation: fade-up 0.7s cubic-bezier(0.22, 1, 0.36, 1);
}

.section-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--color-neutral-medium);
  margin-bottom: 0.25rem;
  line-height: 1.2;
}

.section-subtitle {
  font-size: 0.75rem;
  font-weight: 400;
  color: var(--color-neutral-light);
  margin-bottom: 1rem;
  line-height: 1.5;
}

.portfolio-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin: 1.25rem 0;
  animation: fade-up 0.8s cubic-bezier(0.22, 1, 0.36, 1);
}

.filter-btn {
  min-height: 1.75rem;
  padding: 0.25rem 0.875rem;
  border-radius: 9999rem;
  font-size: 0.75rem;
  font-weight: 500;
  background: var(--color-neutral-light-white);
  border: 0.0625rem solid var(--color-neutral-light-light);
  color: var(--color-neutral-light);
  transition:
    transform 180ms ease,
    box-shadow 180ms ease,
    border-color 180ms ease,
    color 180ms ease,
    background 180ms ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.375rem;
  cursor: pointer;
  box-shadow: 0 0.125rem 0.5rem rgba(0, 0, 0, 0.04);
}

.filter-btn__icon {
  flex-shrink: 0;
  width: 0.625rem;
  height: 0.625rem;
  display: block;
}

.filter-btn:hover {
  transform: translateY(-0.0625rem);
  border-color: var(--color-primary-medium);
  color: var(--color-primary-medium);
  background: var(--color-neutral-light-white);
  box-shadow: 0 0.5rem 1rem rgba(22, 29, 39, 0.08);
}

.filter-btn.active {
  background: var(--color-neutral-light-white);
  color: var(--color-primary-medium);
  border-color: var(--color-primary-medium);
  box-shadow:
    inset 0 0 0 0.0625rem var(--color-primary-lightest),
    0 0.5rem 1rem rgba(22, 29, 39, 0.07);
}

.portfolio-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.portfolio-item {
  position: relative;
  border: none;
  border-radius: 0.875rem;
  overflow: hidden;
  aspect-ratio: 1;
  background: var(--color-neutral-light-medium);
  cursor: pointer;
  padding: 0;
  isolation: isolate;
  transform: translateY(0);
  transition:
    transform 260ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 260ms cubic-bezier(0.22, 1, 0.36, 1),
    filter 260ms ease;
  box-shadow: 0 0.375rem 1.25rem rgba(22, 29, 39, 0.06);
}

.portfolio-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition:
    transform 360ms cubic-bezier(0.22, 1, 0.36, 1),
    filter 300ms ease;
}

.portfolio-item__overlay {
  position: absolute;
  inset: 0;
  background: rgba(22, 29, 39, 0);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition:
    background 260ms ease,
    opacity 260ms ease;
}

.portfolio-item__overlay-content {
  display: inline-flex;
  align-items: center;
  gap: 0.625rem;
  color: var(--color-neutral-light-white);
  font-size: 1rem;
  font-weight: 600;
  transform: translateY(0.25rem) scale(0.98);
  transition: transform 260ms cubic-bezier(0.22, 1, 0.36, 1);
}

.portfolio-item:hover {
  transform: translateY(-0.1875rem);
  box-shadow: 0 1rem 2rem rgba(22, 29, 39, 0.14);
}

.portfolio-item:hover img {
  transform: scale(1.05);
  filter: saturate(1.04);
}

.portfolio-item:hover .portfolio-item__overlay {
  opacity: 1;
  background: rgba(22, 29, 39, 0.44);
}

.portfolio-item:hover .portfolio-item__overlay-content {
  transform: translateY(0) scale(1);
}

.portfolio-divider {
  height: 0.0625rem;
  background: var(--color-neutral-light-light);
  margin: 0.625rem 0 1.25rem;
}

.portfolio-cta {
  text-align: center;
  padding: 0 1.5rem 0;
  animation: fade-up 0.95s cubic-bezier(0.22, 1, 0.36, 1);
}

.portfolio-cta__title {
  font-size: 1.5625rem;
  font-weight: 800;
  line-height: 1.2;
  color: var(--color-neutral-dark);
  margin-bottom: 0.625rem;
  margin-top: 1.25rem;
}

.portfolio-cta__desc {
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
  border-radius: 0.375rem;
  font-size: 0.875rem;
  font-weight: 600;
  transition:
    transform 180ms ease,
    box-shadow 180ms ease,
    background 180ms ease,
    filter 180ms ease;
  border: 0.125rem solid transparent;
  cursor: pointer;
}

.btn:hover {
  transform: translateY(-0.0625rem);
}

.btn-primary {
  background: var(--color-primary-dark);
  color: var(--color-neutral-light-white);
  box-shadow: 0 0.75rem 1.5rem rgba(22, 29, 39, 0.12);
}

.btn-primary:hover {
  background: var(--color-primary-dark);
  filter: saturate(1.05);
}

.sort-menu-enter-active,
.sort-menu-leave-active {
  transition:
    opacity 180ms ease,
    transform 180ms ease;
  transform-origin: top center;
}

.sort-menu-enter-from,
.sort-menu-leave-to {
  opacity: 0;
  transform: translateY(-0.375rem) scale(0.98);
}

.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.16s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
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

@media (max-width: 75rem) {
  .portfolio-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 56.25rem) {
  .portfolio-panel {
    padding: 0 1.25rem;
  }

  .portfolio-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 37.5rem) {
  .portfolio-panel {
    padding: 0 1rem;
  }

  .section-title {
    font-size: 1.125rem;
  }

  .section-subtitle {
    font-size: 0.75rem;
  }

  .portfolio-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.625rem;
  }

  .portfolio-item__overlay-content {
    font-size: 0.8125rem;
    gap: 0.5rem;
  }

  .portfolio-cta {
    padding-inline: 0;
  }

  .portfolio-cta__title {
    font-size: 1.5rem;
  }
}

@media (max-width: 30rem) {
  .portfolio-panel {
    padding: 0 0.875rem;
  }

  .portfolio-filters {
    gap: 0.375rem;
  }

  .filter-btn {
    font-size: 0.71875rem;
    padding: 0.25rem 0.75rem;
  }

  .portfolio-grid {
    grid-template-columns: 1fr;
  }

  .portfolio-item {
    aspect-ratio: 1 / 1;
  }
}

@media (hover: none) {
  .portfolio-item:hover,
  .filter-btn:hover,
  .btn:hover {
    transform: none;
  }

  .portfolio-item:hover .portfolio-item__overlay {
    opacity: 0;
    background: rgba(22, 29, 39, 0);
  }

  .portfolio-item:hover .portfolio-item__overlay-content {
    transform: translateY(0.25rem) scale(0.98);
  }

  .portfolio-item:hover img {
    transform: none;
    filter: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .portfolio-panel,
  .portfolio-filters,
  .portfolio-cta,
  .portfolio-item,
  .portfolio-item img,
  .portfolio-item__overlay,
  .portfolio-item__overlay-content,
  .filter-btn,
  .btn {
    animation: none !important;
    transition: none !important;
  }
}
</style>
