<script setup lang="ts">
import { ref } from 'vue'
import CabecalhoLogado from '@/components/layout/CabecalhoLogado.vue'
import RodapeLogado from '@/components/layout/RodapeLogado.vue'
import { useRevelarAoRolar } from '@/composables/useRevelarAoRolar'

defineProps<{
  navItems?: { label: string; href: string }[]
}>()

const conteudo = ref<HTMLElement | null>(null)
useRevelarAoRolar(conteudo)
</script>

<template>
  <div class="pagina-inicio">
    <CabecalhoLogado :nav-items="navItems" />

    <main id="inicio" ref="conteudo" class="pagina-inicio__conteudo">
      <slot />
    </main>

    <RodapeLogado />
  </div>
</template>

<style scoped>
.pagina-inicio {
  background: var(--color-neutral-light-white);
  overflow-x: clip;
}

.pagina-inicio__conteudo {
  padding-top: 9rem;
}

@media (min-width: 768px) {
  .pagina-inicio__conteudo {
    padding-top: 0;
  }
}
</style>
