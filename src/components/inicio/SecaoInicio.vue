<script setup lang="ts">
withDefaults(defineProps<{ fundo?: 'branco' | 'claro' }>(), { fundo: 'branco' })
</script>

<template>
  <section class="secao-inicio" :class="`secao-inicio--${fundo}`">
    <div class="secao-inicio__conteudo">
      <slot />
    </div>
  </section>
</template>

<style scoped>
.secao-inicio {
  padding: 2.5rem 0;
  scroll-margin-top: 6rem;
}

.secao-inicio--branco {
  background: var(--color-neutral-light-white);
}

.secao-inicio--claro {
  background: var(--color-neutral-light-lightest);
}

.secao-inicio__conteudo {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  width: min(90%, 75rem);
  margin: 0 auto;
}

@media (min-width: 768px) {
  .secao-inicio {
    padding: 3.5rem 0;
  }

  .secao-inicio__conteudo {
    gap: 2rem;
  }
}
</style>
