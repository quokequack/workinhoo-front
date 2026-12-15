<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import SecaoInicio from '@/components/inicio/SecaoInicio.vue'
import CabecalhoSecao from '@/components/inicio/CabecalhoSecao.vue'
import { useCarrosselPaginado } from '@/composables/useCarrosselPaginado'
import { listarCategorias } from '@/services/catalogo'
import type { CategoriaServico } from '@/types/catalogo'
import setaCategorias from '@/assets/icons/seta-categorias.svg'
import setaVerTodos from '@/assets/icons/seta-ver-todos.svg'

const POR_PAGINA = 7

const categorias = ref<CategoriaServico[]>([])

const { indice, animando, direcao, podeVoltar, podeAvancar, avancar, voltar, iniciarArraste } =
  useCarrosselPaginado(0, () => categorias.value.length - POR_PAGINA)

const categoriasVisiveis = computed(() =>
  categorias.value.slice(indice.value, indice.value + POR_PAGINA),
)

function linkCategoria(categoria: CategoriaServico) {
  return { name: 'categoria', params: { slug: categoria.slug } }
}

onMounted(async () => {
  categorias.value = await listarCategorias()
})
const classeTrilho = computed(() => (animando.value ? `carousel-track--${direcao.value}` : ''))
</script>

<template>
  <SecaoInicio id="servicos">
    <CabecalhoSecao class="reveal" titulo="Categorias de serviços" />

    <div class="categories__mobile reveal reveal--delay-1">
      <div class="categories__track">
        <RouterLink
          v-for="categoria in categorias"
          :key="categoria.slug"
          :to="linkCategoria(categoria)"
          class="category-card"
        >
          <img class="category-card__icon" :src="categoria.imagem" alt="" />
          <h3>{{ categoria.nome }}</h3>
          <p>+ {{ categoria.especialidades.length }} especialidades</p>
        </RouterLink>
      </div>

      <p class="categories__hint">Deslize para ver mais</p>
    </div>

    <div class="categories__desktop reveal reveal--delay-1">
      <div class="categories__carousel">
        <button
          type="button"
          class="categories__arrow"
          :class="{
            'categories__arrow--disabled': !podeVoltar || animando,
          }"
          :disabled="!podeVoltar || animando"
          aria-label="Voltar categorias"
          @click="voltar"
        >
          <img :src="setaCategorias" alt="" />
        </button>

        <div class="categories__desktop-viewport" @mousedown="iniciarArraste">
          <div class="categories__desktop-track" :class="classeTrilho">
            <RouterLink
              v-for="categoria in categoriasVisiveis"
              :key="categoria.slug"
              :to="linkCategoria(categoria)"
              class="category-card"
              draggable="false"
            >
              <img class="category-card__icon" :src="categoria.imagem" alt="" draggable="false" />
              <h3>{{ categoria.nome }}</h3>
              <p>+ {{ categoria.especialidades.length }} especialidades</p>
            </RouterLink>
          </div>
        </div>

        <button
          type="button"
          class="categories__arrow categories__arrow--next"
          :class="{
            'categories__arrow--disabled': !podeAvancar || animando,
          }"
          :disabled="!podeAvancar || animando"
          aria-label="Avançar categorias"
          @click="avancar"
        >
          <img :src="setaCategorias" alt="" />
        </button>
      </div>
    </div>

    <RouterLink :to="{ name: 'categorias' }" class="section-link reveal reveal--delay-2">
      <span>Ver todas</span>
      <img :src="setaVerTodos" alt="" />
    </RouterLink>
  </SecaoInicio>
</template>

<style scoped>
.section-link {
  align-self: center;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  text-decoration: none;
  color: var(--color-neutral-dark);
  font-size: 0.875rem;
  font-weight: 600;
  line-height: normal;
  transition:
    color 220ms ease,
    transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
    opacity 220ms ease;
}

.section-link:hover {
  color: var(--color-primary-medium);
  transform: translateX(0.1875rem);
}

.section-link:hover img {
  transform: translateX(0.125rem);
}

.section-link img {
  width: 0.375rem;
  height: 0.5625rem;
  transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
}

.categories__mobile {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 0.25rem;
  width: 100%;
}

.categories__desktop {
  display: none;
}

.categories__track {
  display: flex;
  gap: 1.25rem;
  overflow-x: auto;
  padding: 1rem 1rem 2rem;
  width: 100%;
  scrollbar-width: none;
  -ms-overflow-style: none;
  scroll-snap-type: x mandatory;
  cursor: grab;
}

.categories__track:active {
  cursor: grabbing;
}

.categories__track::-webkit-scrollbar {
  display: none;
}

.category-card {
  text-decoration: none;
  position: relative;
  flex: 0 0 6.6009rem;
  width: 6.6009rem;
  min-height: 5.9408rem;
  padding: 0.6601rem 0.99rem;
  border-radius: 0.75rem;
  background: var(--color-neutral-light-white);
  box-shadow:
    0 0.125rem 0.375rem rgba(0, 0, 0, 0.04),
    0 0.875rem 1.5rem rgba(22, 29, 39, 0.06);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 0.264rem;
  text-align: center;
  scroll-snap-align: start;
  border: 1px solid rgba(201, 211, 227, 0.55);
  transition:
    transform 260ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 260ms cubic-bezier(0.22, 1, 0.36, 1),
    border-color 220ms ease,
    background 220ms ease;
}

.category-card::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    140deg,
    rgba(166, 164, 223, 0.12) 0%,
    transparent 42%,
    transparent 100%
  );
  opacity: 0;
  transition: opacity 240ms ease;
  pointer-events: none;
  border-radius: inherit;
}

.category-card:hover {
  transform: translateY(-0.25rem);
  border-color: rgba(107, 104, 202, 0.3);
  box-shadow:
    0 0.4rem 1rem rgba(22, 29, 39, 0.08),
    0 1.25rem 2rem rgba(22, 29, 39, 0.08);
}

.category-card:hover::before {
  opacity: 1;
}

.category-card:hover .category-card__icon {
  transform: translateY(-0.125rem) scale(1.06);
}

.category-card__icon {
  width: 2.6404rem;
  height: 2.6404rem;
  object-fit: contain;
  flex-shrink: 0;
  transition: transform 260ms cubic-bezier(0.22, 1, 0.36, 1);
}

.category-card h3 {
  margin: 0;
  color: var(--color-neutral-lightest);
  text-align: center;
  font-size: 0.5281rem;
  font-weight: 600;
  line-height: normal;
  transition: color 220ms ease;
}

.category-card:hover h3 {
  color: var(--color-neutral-medium);
}

.category-card p {
  margin: 0;
  color: var(--color-neutral-light-dark);
  text-align: center;
  font-size: 0.3961rem;
  font-weight: 500;
  line-height: normal;
}

.categories__hint {
  display: flex;
  justify-content: flex-end;
  width: 100%;
  padding: 0 1.25rem;
  color: var(--color-neutral-lightest);
  font-size: 0.75rem;
  font-weight: 500;
  line-height: normal;
  opacity: 0.86;
  margin-top: -1.5rem;
}

@media (min-width: 768px) {
  .categories__mobile {
    display: none;
  }

  .categories__desktop {
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    align-items: center;
    width: 100%;
  }

  .categories__carousel {
    display: flex;
    width: 100%;
    align-items: center;
    justify-content: center;
    gap: 1.5rem;
    padding: 0.575rem 0;
  }

  .categories__desktop-viewport {
    position: relative;
    flex: 1;
    padding: 0.75rem 0;
    overflow: visible;
    cursor: grab;
  }

  .categories__desktop-viewport:active {
    cursor: grabbing;
  }

  .categories__desktop-track {
    position: relative;
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 1rem;
    width: 100%;
    transition:
      transform 300ms cubic-bezier(0.22, 1, 0.36, 1),
      opacity 300ms ease;
    will-change: transform, opacity;
    user-select: none;
  }

  .categories__desktop-track.carousel-track--next {
    animation: desktopTrackNext 300ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  .categories__desktop-track.carousel-track--prev {
    animation: desktopTrackPrev 300ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  .categories__arrow {
    display: flex;
    width: 2.75rem;
    height: 2.75rem;
    padding: 1rem;
    justify-content: center;
    align-items: center;
    flex-shrink: 0;
    border: none;
    border-radius: 0.75rem;
    background: var(--color-primary-medium);
    box-shadow: 0 0.875rem 1.5rem rgba(62, 58, 168, 0.18);
    cursor: pointer;
    transition:
      transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
      box-shadow 240ms ease,
      filter 220ms ease,
      opacity 220ms ease;
  }

  .categories__arrow:hover:not(.categories__arrow--disabled) {
    transform: translateY(-0.12rem);
    box-shadow: 0 1rem 1.8rem rgba(62, 58, 168, 0.24);
    filter: brightness(1.03);
  }

  .categories__arrow img {
    width: 1.25rem;
    height: 1.1875rem;
  }

  .categories__arrow--next img {
    transform: rotate(180deg);
  }

  .categories__arrow--disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .category-card {
    flex: unset;
    width: 100%;
    min-height: 8.5rem;
    padding: 1rem 0.875rem;
    border-radius: 0.9rem;
    gap: 0.5rem;
  }

  .category-card__icon {
    width: 3.25rem;
    height: 3.25rem;
  }

  .category-card h3 {
    font-size: 0.72rem;
  }

  .category-card p {
    font-size: 0.58rem;
  }

  .section-link {
    gap: 0.75rem;
    font-size: 0.875rem;
  }

  .section-link img {
    width: 0.5rem;
    height: 0.75rem;
  }
}

@media (hover: none) {
  .category-card:hover,
  .categories__arrow:hover,
  .section-link:hover {
    transform: none;
  }

  .category-card:hover::before {
    opacity: 0;
    transform: translateX(-130%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .section-link,
  .section-link img,
  .category-card,
  .category-card::before,
  .category-card__icon,
  .categories__arrow,
  .categories__desktop-track {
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
