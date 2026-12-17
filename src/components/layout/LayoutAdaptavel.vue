<script setup lang="ts">
import { ref } from 'vue'
import LayoutLogado from '@/components/layout/LayoutLogado.vue'
import CabecalhoPublico from '@/components/layout/CabecalhoPublico.vue'
import RodapeSite from '@/components/layout/RodapeSite.vue'
import { useRevelarAoRolar } from '@/composables/useRevelarAoRolar'
import { useAuthStore } from '@/stores/auth'
import type { ColunaRodape } from '@/types/navegacao'

const authStore = useAuthStore()

const colunasRodape: ColunaRodape[] = [
  {
    titulo: 'Links rápidos',
    links: [
      { rotulo: 'Página inicial', para: { name: 'pagina-inicial' } },
      { rotulo: 'Entrar', para: { name: 'entrar' } },
      { rotulo: 'Cadastrar', para: { name: 'cadastrar' } },
    ],
  },
  {
    titulo: 'Suporte',
    links: [
      { rotulo: 'Central de ajuda', para: { name: 'ajuda' } },
      { rotulo: 'Termos de uso', para: { name: 'termos' } },
      { rotulo: 'Privacidade', para: { name: 'privacidade' } },
    ],
  },
]

const conteudo = ref<HTMLElement | null>(null)
useRevelarAoRolar(conteudo)
</script>

<template>
  <LayoutLogado v-if="authStore.isAuthenticated">
    <slot />
  </LayoutLogado>

  <div v-else class="layout-publico">
    <CabecalhoPublico />
    <main ref="conteudo" class="layout-publico__conteudo">
      <slot />
    </main>
    <RodapeSite :colunas="colunasRodape" />
  </div>
</template>

<style scoped>
.layout-publico {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: var(--color-neutral-light-white);
  overflow-x: clip;
}

.layout-publico__conteudo {
  flex: 1;
  padding-top: 5rem;
}

@media (min-width: 768px) {
  .layout-publico__conteudo {
    padding-top: 0;
  }
}
</style>
