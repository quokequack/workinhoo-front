<script setup lang="ts">
import { computed, ref } from 'vue'
import CabecalhoLogado from '@/components/layout/CabecalhoLogado.vue'
import RodapeSite from '@/components/layout/RodapeSite.vue'
import { useRevelarAoRolar } from '@/composables/useRevelarAoRolar'
import { useNavegacaoLogada } from '@/composables/useNavegacaoLogada'
import { useAuthStore } from '@/stores/auth'
import type { ColunaRodape } from '@/types/navegacao'

const CATEGORIAS_POPULARES = [
  'Eletricistas',
  'Pedreiros',
  'Diaristas',
  'Encanadores',
  'Professores',
  'Mecânicos',
]

const authStore = useAuthStore()
const navegacao = useNavegacaoLogada()

const colunasRodape = computed<ColunaRodape[]>(() => [
  {
    titulo: 'Navegação',
    links: [
      ...navegacao.value,
      { rotulo: 'Ajuda' },
      ...(authStore.isPrestador ? [] : [{ rotulo: 'Tornar-se prestador' }]),
    ],
  },
  {
    titulo: 'Categorias populares',
    links: CATEGORIAS_POPULARES.map((rotulo) => ({ rotulo })),
  },
])

const conteudo = ref<HTMLElement | null>(null)
useRevelarAoRolar(conteudo)
</script>

<template>
  <div id="inicio" class="pagina-logada">
    <CabecalhoLogado />

    <main ref="conteudo" class="pagina-logada__conteudo">
      <slot />
    </main>

    <RodapeSite :colunas="colunasRodape" />
  </div>
</template>

<style scoped>
.pagina-logada {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: var(--color-neutral-light-white);
  overflow-x: clip;
}

.pagina-logada__conteudo {
  flex: 1;
  padding-top: 9rem;
}

@media (min-width: 768px) {
  .pagina-logada__conteudo {
    padding-top: 0;
  }
}
</style>
