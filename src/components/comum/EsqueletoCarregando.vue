<script setup lang="ts">
withDefaults(defineProps<{ linhas?: number; altura?: string; colunas?: number }>(), {
  linhas: 3,
  altura: '6rem',
  colunas: 1,
})
</script>

<template>
  <div
    class="esqueleto"
    :style="{ '--esqueleto-colunas': colunas }"
    role="status"
    aria-live="polite"
    aria-label="Carregando"
  >
    <div v-for="i in linhas" :key="i" class="esqueleto__bloco" :style="{ height: altura }"></div>
  </div>
</template>

<style scoped>
.esqueleto {
  display: grid;
  grid-template-columns: repeat(var(--esqueleto-colunas), minmax(0, 1fr));
  gap: 1rem;
  width: 100%;
}

.esqueleto__bloco {
  border-radius: var(--raio-cartao);
  background: linear-gradient(
    100deg,
    var(--color-neutral-light-light) 20%,
    var(--color-neutral-light-lightest) 40%,
    var(--color-neutral-light-light) 60%
  );
  background-size: 220% 100%;
  animation: brilhar-esqueleto 1.4s ease-in-out infinite;
}

@keyframes brilhar-esqueleto {
  from {
    background-position: 120% 0;
  }

  to {
    background-position: -120% 0;
  }
}

@media (max-width: 48rem) {
  .esqueleto {
    grid-template-columns: 1fr;
  }
}

@media (prefers-reduced-motion: reduce) {
  .esqueleto__bloco {
    animation: none;
  }
}
</style>
