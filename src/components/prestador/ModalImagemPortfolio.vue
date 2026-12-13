<script setup lang="ts">
import { computed } from 'vue'
import type { PortfolioItem } from '@/types/prestador'
import ModalBase from '@/components/comum/ModalBase.vue'

const props = defineProps<{
  aberto: boolean
  item: PortfolioItem | null
}>()

const emit = defineEmits<{
  fechar: []
}>()

const categoriasTexto = computed(() => {
  if (!props.item?.categorias?.length) return []
  return props.item.categorias.slice(0, 2)
})
</script>

<template>
  <ModalBase
    :aberto="aberto && !!item"
    :rotulo="item?.titulo ?? 'Trabalho do portfólio'"
    largura="31.25rem"
    @fechar="emit('fechar')"
  >
    <template v-if="item">
      <img
        class="portfolio-imagem"
        :src="item.imagemUrl"
        :alt="item.alt"
        width="720"
        height="720"
      />

      <div class="portfolio-conteudo">
        <h2 class="portfolio-titulo">{{ item.titulo }}</h2>
        <p class="portfolio-descricao">{{ item.descricao }}</p>

        <div v-if="categoriasTexto.length" class="portfolio-tags">
          <span v-for="categoria in categoriasTexto" :key="categoria" class="portfolio-tag">
            {{ categoria }}
          </span>
        </div>
      </div>

      <p class="portfolio-data">{{ item.data }}</p>
    </template>
  </ModalBase>
</template>

<style scoped>
.portfolio-imagem {
  width: 100%;
  margin: 2.25rem 0 0;
  border-radius: 0.875rem;
  height: auto;
  display: block;
  object-fit: contain;
  background: var(--color-neutral-light-medium);
  box-shadow:
    0 1rem 2rem rgba(12, 18, 28, 0.1),
    0 0.125rem 0.5rem rgba(12, 18, 28, 0.06);
  transition:
    transform 0.35s ease,
    box-shadow 0.35s ease,
    filter 0.35s ease;
}

.portfolio-conteudo {
  padding-top: 1.25rem;
}

.portfolio-titulo {
  font-size: 1.5rem;
  line-height: 1.08;
  font-weight: 700;
  color: var(--color-neutral-dark);
  margin: 0 0 0.625rem;
  letter-spacing: -0.02em;
  animation: fade-up 0.45s ease both;
  animation-delay: 0.06s;
}

.portfolio-descricao {
  max-width: 45rem;
  font-size: 0.8125rem;
  line-height: 1.45;
  font-weight: 400;
  color: #5f7088;
  margin: 0 0 0.625rem;
  animation: fade-up 0.45s ease both;
  animation-delay: 0.1s;
}

.portfolio-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.625rem;
  animation: fade-up 0.45s ease both;
  animation-delay: 0.14s;
}

.portfolio-tag {
  display: inline-flex;
  align-items: center;
  min-height: 2rem;
  padding: 0 0.875rem;
  border-radius: 0.625rem;
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--color-primary-lightest) 88%, white) 0%,
    var(--color-primary-lightest) 100%
  );
  color: var(--color-neutral-dark);
  font-size: 0.8125rem;
  font-weight: 600;
  white-space: nowrap;
  box-shadow:
    0 0.375rem 0.875rem rgba(22, 29, 39, 0.06),
    inset 0 0 0 0.0625rem rgba(255, 255, 255, 0.65);
  transition:
    transform 0.18s ease,
    box-shadow 0.18s ease,
    filter 0.18s ease;
}

.portfolio-tag:hover {
  transform: translateY(-0.0625rem);
  box-shadow:
    0 0.625rem 1.25rem rgba(22, 29, 39, 0.1),
    inset 0 0 0 0.0625rem rgba(255, 255, 255, 0.72);
  filter: brightness(1.01);
}

.portfolio-data {
  font-size: 0.8125rem;
  line-height: 1;
  font-weight: 600;
  color: var(--color-neutral-lightest);
  white-space: nowrap;
  text-align: right;
  margin-top: 1.5rem;
  animation: fade-up 0.45s ease both;
  animation-delay: 0.18s;
}

@keyframes fade-up {
  from {
    opacity: 0;
    transform: translateY(0.375rem);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 40rem) {
  .portfolio-titulo {
    font-size: 1.25rem;
    line-height: 1.12;
  }

  .portfolio-descricao {
    font-size: 0.8125rem;
    line-height: 1.5;
  }

  .portfolio-tag {
    min-height: 1.875rem;
    padding: 0 0.75rem;
    font-size: 0.75rem;
  }

  .portfolio-data {
    font-size: 0.75rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .portfolio-imagem,
  .portfolio-titulo,
  .portfolio-descricao,
  .portfolio-tags,
  .portfolio-data,
  .portfolio-tag {
    animation: none !important;
    transition: none !important;
  }
}
</style>
