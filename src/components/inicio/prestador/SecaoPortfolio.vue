<script setup lang="ts">
import BotaoAdicionar from '@/components/comum/BotaoAdicionar.vue'
import SecaoInicio from '@/components/inicio/SecaoInicio.vue'
import CabecalhoSecao from '@/components/inicio/CabecalhoSecao.vue'
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import type { PortfolioItem } from '@/types/prestador'
import portfolioVazioImg from '@/assets/images/ilustracoes/portfolio-vazio.webp'

const props = defineProps<{ itens: PortfolioItem[] }>()

const router = useRouter()
const portfolioFotos = computed(() => props.itens.slice(0, 8))
const temPortfolio = computed(() => portfolioFotos.value.length > 0)

function gerenciar() {
  router.push({ name: 'perfil', query: { aba: 'portfolio' } })
}
</script>

<template>
  <SecaoInicio fundo="claro">
    <CabecalhoSecao
      class="reveal"
      titulo="Trabalhos publicados"
      subtitulo="Apresente seus melhores trabalhos e ajude os clientes a conhecerem a qualidade dos seus serviços antes do primeiro contato"
    />

    <template v-if="temPortfolio">
      <div class="portfolio-grid reveal reveal--delay-1">
        <RouterLink
          v-for="foto in portfolioFotos"
          :key="foto.id"
          :to="{ name: 'perfil', query: { aba: 'portfolio' } }"
          class="portfolio-grid__item"
          :title="foto.titulo"
        >
          <img :src="foto.imagemUrl" :alt="foto.alt || foto.titulo" loading="lazy" />
          <div class="portfolio-grid__overlay"></div>
        </RouterLink>
      </div>
    </template>

    <template v-else>
      <div class="portfolio-empty reveal reveal--delay-1">
        <img :src="portfolioVazioImg" alt="" class="portfolio-empty__img" />
        <h3>Seu portfólio está vazio</h3>
        <p>Mostre seus melhores trabalhos para transmitir mais confiança aos clientes.</p>
      </div>
    </template>

    <BotaoAdicionar class="reveal reveal--delay-2" @click="gerenciar"
      >Adicionar trabalho</BotaoAdicionar
    >
  </SecaoInicio>
</template>

<style scoped>
.portfolio-grid {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.5rem;
}

.portfolio-grid__item {
  position: relative;
  display: block;
  aspect-ratio: 1 / 1;
  border-radius: 0.6rem;
  overflow: hidden;
  cursor: pointer;
}

.portfolio-grid__item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 380ms cubic-bezier(0.22, 1, 0.36, 1);
}

.portfolio-grid__overlay {
  position: absolute;
  inset: 0;
  background: rgba(30, 29, 82, 0);
  transition: background 280ms ease;
}

.portfolio-grid__item:hover img {
  transform: scale(1.06);
}

.portfolio-grid__item:hover .portfolio-grid__overlay {
  background: rgba(30, 29, 82, 0.22);
}

.portfolio-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  padding: 2.5rem 1rem;
  text-align: center;
}

.portfolio-empty__img {
  width: 9rem;
  height: auto;
}

.portfolio-empty h3 {
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--color-neutral-dark);
  margin: 0;
}

.portfolio-empty p {
  font-size: 0.875rem;
  color: var(--color-neutral-lightest);
  margin: 0;
  max-width: 22rem;
}

@media (min-width: 768px) {
  .portfolio-grid {
    grid-template-columns: repeat(4, 1fr);
    gap: 0.75rem;
  }
}

@media (hover: none) {
  .portfolio-grid__item:hover img {
    transform: none;
  }

  .portfolio-grid__item:hover .portfolio-grid__overlay {
    background: rgba(30, 29, 82, 0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .portfolio-grid__item img,
  .portfolio-grid__overlay {
    animation: none !important;
    transition: none !important;
  }
}
</style>
