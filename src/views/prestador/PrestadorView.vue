<script setup lang="ts">
import { computed, watchEffect } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import LayoutLogado from '@/components/layout/LayoutLogado.vue'
import PerfilCabecalho from '@/components/prestador/PerfilCabecalho.vue'
import PerfilAbas from '@/components/prestador/PerfilAbas.vue'
import { prestadorMock } from '@/mocks/prestador'

const route = useRoute()
const router = useRouter()

const prestadorId = computed(() => Number(route.params.id))

watchEffect(() => {
  if (prestadorId.value !== prestadorMock.id) {
    router.replace({
      name: 'nao-encontrada',
      params: { caminho: route.path.slice(1).split('/') },
    })
  }
})

const totalAvaliacoes = computed(() => prestadorMock.avaliacoes.length)

const notaMedia = computed(() => {
  if (prestadorMock.avaliacoes.length === 0) return 0

  const soma = prestadorMock.avaliacoes.reduce((acc, avaliacao) => acc + avaliacao.nota, 0)
  return soma / prestadorMock.avaliacoes.length
})

const prestadorComResumo = computed(() => ({
  ...prestadorMock,
  nota: Number(notaMedia.value.toFixed(1)),
  totalAvaliacoes: totalAvaliacoes.value,
}))
</script>

<template>
  <LayoutLogado>
    <div class="perfil-prestador">
      <PerfilCabecalho :prestador="prestadorComResumo" />

      <PerfilAbas />

      <router-view v-slot="{ Component }">
        <Transition name="tab-fade" mode="out-in">
          <component :is="Component" :prestador="prestadorComResumo" />
        </Transition>
      </router-view>
    </div>
  </LayoutLogado>
</template>

<style scoped>
.perfil-prestador {
  position: relative;
  z-index: 0;
  width: min(90%, var(--largura-conteudo));
  margin-inline: auto;
  padding: 2rem 0 4rem;
  animation: page-fade-up 0.75s cubic-bezier(0.22, 1, 0.36, 1);
}

.perfil-prestador::after {
  content: '';
  position: absolute;
  inset: 0 auto auto 50%;
  z-index: -1;
  width: min(80vw, 42rem);
  height: 14rem;
  transform: translateX(-50%);
  background: radial-gradient(
    circle,
    color-mix(in srgb, var(--color-primary-lightest) 24%, transparent) 0%,
    transparent 72%
  );
  filter: blur(2.25rem);
  opacity: 0.7;
  pointer-events: none;
}

.tab-fade-enter-active,
.tab-fade-leave-active {
  transition:
    opacity 220ms ease,
    transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
    filter 220ms ease;
  will-change: opacity, transform, filter;
}

.tab-fade-enter-from {
  opacity: 0;
  transform: translateY(0.5rem) scale(0.992);
  filter: blur(0.25rem);
}

.tab-fade-leave-to {
  opacity: 0;
  transform: translateY(-0.375rem) scale(0.996);
  filter: blur(0.125rem);
}

@keyframes page-fade-up {
  from {
    opacity: 0;
    transform: translateY(0.875rem);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 48rem) {
  .perfil-prestador {
    padding: 1.5rem 0 3rem;
  }

  .perfil-prestador::after {
    width: min(96vw, 28rem);
    height: 10rem;
    opacity: 0.6;
    filter: blur(1.75rem);
  }
}

@media (prefers-reduced-motion: reduce) {
  .perfil-prestador,
  .tab-fade-enter-active,
  .tab-fade-leave-active {
    animation: none !important;
    transition: none !important;
  }
}
</style>
