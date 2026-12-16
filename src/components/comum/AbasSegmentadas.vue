<script setup lang="ts" generic="T extends string">
export interface Aba<V extends string> {
  valor: V
  rotulo: string
  contador?: number
}

defineProps<{ abas: Aba<T>[]; rotulo: string }>()

const modelo = defineModel<T>({ required: true })
</script>

<template>
  <div class="abas" role="tablist" :aria-label="rotulo">
    <button
      v-for="aba in abas"
      :key="aba.valor"
      type="button"
      role="tab"
      class="abas__botao"
      :class="{ 'abas__botao--ativa': modelo === aba.valor }"
      :aria-selected="modelo === aba.valor"
      @click="modelo = aba.valor"
    >
      <span class="abas__rotulo">{{ aba.rotulo }}</span>
      <span v-if="aba.contador !== undefined" class="abas__contador">{{ aba.contador }}</span>
    </button>
  </div>
</template>

<style scoped>
.abas {
  display: flex;
  gap: 0.6rem;
  width: calc(100% + 2rem);
  margin: -0.5rem -1rem -1rem;
  padding: 0.5rem 1rem 1.5rem;
  overflow-x: auto;
  scroll-padding-inline: 1rem;
  scrollbar-width: none;
}

.abas::-webkit-scrollbar {
  display: none;
}

.abas__botao {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  flex-shrink: 0;
  min-height: 2.6rem;
  padding: 0.5rem 1.1rem;
  border: none;
  border-radius: 0.875rem;
  background: var(--color-neutral-light-white);
  color: var(--color-primary-darkest);
  font-size: 0.85rem;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  box-shadow:
    0 0 0 0.0625rem rgba(22, 29, 39, 0.05),
    0 0.375rem 1.125rem rgba(0, 0, 0, 0.06);
  transition:
    transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 240ms cubic-bezier(0.22, 1, 0.36, 1),
    color 180ms ease,
    background 220ms ease;
}

.abas__botao:hover {
  color: var(--color-primary-medium);
  transform: translateY(-0.125rem);
}

.abas__botao:focus-visible {
  outline: 0.1875rem solid color-mix(in srgb, var(--color-primary-light) 58%, white);
  outline-offset: 0.1875rem;
}

.abas__botao--ativa,
.abas__botao--ativa:hover {
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--color-primary-darkest) 92%, white) 0%,
    var(--color-primary-darkest) 100%
  );
  color: var(--color-neutral-light-white);
  box-shadow:
    0 0.125rem 0.375rem rgba(22, 29, 39, 0.08),
    0 0.5rem 1.25rem rgba(22, 29, 39, 0.14);
}

.abas__contador {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 1.4rem;
  height: 1.4rem;
  padding: 0 0.35rem;
  border-radius: 999px;
  background: color-mix(in srgb, var(--color-primary-lightest) 35%, white);
  color: var(--color-primary-dark);
  font-size: 0.7rem;
  font-weight: 700;
}

.abas__botao--ativa .abas__contador {
  background: rgba(255, 255, 255, 0.18);
  color: var(--color-neutral-light-white);
}

@media (prefers-reduced-motion: reduce) {
  .abas__botao {
    transition: none;
  }
}
</style>
