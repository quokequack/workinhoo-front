<script setup lang="ts">
import { onMounted, ref } from 'vue'
import SecaoInicio from '@/components/inicio/SecaoInicio.vue'
import CabecalhoSecao from '@/components/inicio/CabecalhoSecao.vue'
import EsteiraInfinita from '@/components/comum/EsteiraInfinita.vue'
import { listarCategorias } from '@/services/catalogo'
import { pluralizar } from '@/utils/formatos'
import type { CategoriaServico } from '@/types/catalogo'

const categorias = ref<CategoriaServico[]>([])
const carregado = ref(false)

onMounted(async () => {
  try {
    categorias.value = await listarCategorias()
  } finally {
    carregado.value = true
  }
})
</script>

<template>
  <SecaoInicio id="servicos">
    <CabecalhoSecao
      class="reveal"
      subtitulo="Escolha uma área e encontre o profissional certo para o que você precisa"
    >
      <template #titulo>Categorias de <em>serviços</em></template>
    </CabecalhoSecao>

    <div v-if="!carregado" class="categorias-esqueleto" aria-hidden="true">
      <span v-for="n in 5" :key="n"></span>
    </div>

    <EsteiraInfinita v-else class="reveal reveal--delay-1" rotulo="Categorias de serviços" larga>
      <RouterLink
        v-for="(categoria, i) in categorias"
        :key="categoria.slug"
        :to="{ name: 'categoria', params: { slug: categoria.slug } }"
        class="categoria"
        :style="{ '--atraso': `${Math.min(i, 6) * 50}ms` }"
      >
        <span class="categoria__icone">
          <img :src="categoria.imagem" alt="" draggable="false" />
        </span>

        <span class="categoria__textos">
          <strong class="categoria__nome">{{ categoria.nome }}</strong>
          <span class="categoria__descricao">{{ categoria.descricao }}</span>
        </span>

        <span class="categoria__rodape">
          <span class="categoria__contagem">
            {{ pluralizar(categoria.especialidades.length, 'especialidade', 'especialidades') }}
          </span>
          <span class="categoria__seta" aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path
                d="M5 12h14M13 6l6 6-6 6"
                stroke="currentColor"
                stroke-width="2.2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </span>
        </span>
      </RouterLink>
    </EsteiraInfinita>

    <RouterLink :to="{ name: 'categorias' }" class="ver-todas reveal reveal--delay-2">
      Ver todas as categorias
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M5 12h14M13 6l6 6-6 6"
          stroke="currentColor"
          stroke-width="2.2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </RouterLink>
  </SecaoInicio>
</template>

<style scoped>
.categoria {
  position: relative;
  display: flex;
  flex: 0 0 14.5rem;
  width: 14.5rem;
  flex-direction: column;
  gap: 1rem;
  min-height: 15rem;
  padding: 1.25rem;
  border: 1px solid rgba(201, 211, 227, 0.6);
  border-radius: 1rem;
  background: var(--color-neutral-light-white);
  color: inherit;
  text-decoration: none;
  overflow: hidden;
  box-shadow: 0 0.375rem 1.25rem rgba(22, 29, 39, 0.04);
  animation: surgir 0.5s cubic-bezier(0.22, 1, 0.36, 1) both;
  animation-delay: var(--atraso);
  transition:
    transform 280ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 280ms cubic-bezier(0.22, 1, 0.36, 1),
    border-color 220ms ease;
}

.categoria::before {
  content: '';
  position: absolute;
  top: -3rem;
  right: -3rem;
  width: 8rem;
  height: 8rem;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(166, 164, 223, 0.28), transparent 70%);
  opacity: 0;
  transition: opacity 280ms ease;
  pointer-events: none;
}

.categoria:hover {
  transform: translateY(-0.3rem);
  border-color: rgba(107, 104, 202, 0.35);
  box-shadow:
    0 0.5rem 1.25rem rgba(22, 29, 39, 0.06),
    0 1.25rem 2.25rem rgba(62, 58, 168, 0.1);
}

.categoria:hover::before {
  opacity: 1;
}

.categoria:focus-visible {
  outline: none;
  box-shadow: var(--anel-foco);
}

.categoria__icone {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 3.5rem;
  height: 3.5rem;
  border-radius: 0.9rem;
  background: color-mix(in srgb, var(--color-primary-lightest) 35%, white);
  transition:
    background 280ms ease,
    transform 280ms cubic-bezier(0.22, 1, 0.36, 1);
}

.categoria__icone img {
  width: 2rem;
  height: 2rem;
  object-fit: contain;
  transition: filter 280ms ease;
}

.categoria:hover .categoria__icone {
  transform: scale(1.05) rotate(-3deg);
  background: linear-gradient(140deg, var(--color-primary-medium), var(--color-primary-darkest));
}

.categoria:hover .categoria__icone img {
  filter: brightness(0) invert(1);
}

.categoria__textos {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.categoria__nome {
  font-size: 1rem;
  font-weight: 600;
  line-height: 1.3;
  color: var(--color-neutral-dark);
}

.categoria__descricao {
  display: -webkit-box;
  overflow: hidden;
  font-size: 0.8rem;
  line-height: 1.45;
  color: var(--color-neutral-lightest);
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
}

.categoria__rodape {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-top: auto;
  padding-top: 0.85rem;
  border-top: 1px solid var(--color-neutral-light-light);
}

.categoria__contagem {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--color-primary-medium);
}

.categoria__seta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  background: var(--color-neutral-light-lightest);
  color: var(--color-primary-darkest);
  transition:
    transform 280ms cubic-bezier(0.22, 1, 0.36, 1),
    background 220ms ease,
    color 220ms ease;
}

.categoria:hover .categoria__seta {
  transform: translateX(0.2rem);
  background: var(--color-primary-medium);
  color: var(--color-neutral-light-white);
}

.categorias-esqueleto {
  display: flex;
  gap: 1rem;
  overflow: hidden;
}

.categorias-esqueleto span {
  flex: 0 0 14.5rem;
  height: 15rem;
  border-radius: 1rem;
  background: linear-gradient(
    100deg,
    rgba(228, 233, 241, 0.6) 30%,
    rgba(245, 247, 250, 0.95) 50%,
    rgba(228, 233, 241, 0.6) 70%
  );
  background-size: 200% 100%;
  animation: carregando-categorias 1.4s ease-in-out infinite;
}

.ver-todas {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  align-self: center;
  gap: 0.5rem;
  padding: 0.65rem 1.25rem;
  border: 1px solid var(--color-primary-darkest);
  border-radius: var(--raio-botao, 0.75rem);
  color: var(--color-primary-darkest);
  font-size: 0.875rem;
  font-weight: 600;
  text-decoration: none;
  transition:
    transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
    background 220ms ease,
    color 220ms ease;
}

.ver-todas svg {
  transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
}

.ver-todas:hover {
  transform: translateY(-0.1rem);
  background: var(--color-primary-darkest);
  color: var(--color-neutral-light-white);
}

.ver-todas:hover svg {
  transform: translateX(0.2rem);
}

@keyframes carregando-categorias {
  from {
    background-position: 100% 0;
  }

  to {
    background-position: -100% 0;
  }
}

@media (hover: none) {
  .categoria:hover,
  .ver-todas:hover {
    transform: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .categoria,
  .categoria__icone,
  .categoria__seta,
  .ver-todas {
    animation: none;
    transition: none;
  }
}
</style>
