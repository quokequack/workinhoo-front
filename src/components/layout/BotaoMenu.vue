<script setup lang="ts">
defineProps<{ aberto: boolean }>()
</script>

<template>
  <button
    class="botao-menu"
    :class="{ 'botao-menu--aberto': aberto }"
    type="button"
    :aria-label="aberto ? 'Fechar menu' : 'Abrir menu'"
    :aria-expanded="aberto"
  >
    <span class="botao-menu__linha"></span>
    <span class="botao-menu__linha"></span>
    <span class="botao-menu__linha"></span>
  </button>
</template>

<style scoped>
.botao-menu {
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  gap: 0.3125rem;
  width: 2.75rem;
  height: 2.75rem;
  padding: 0;
  border: none;
  border-radius: var(--raio-botao);
  background: var(--color-primary-medium);
  box-shadow: 0 10px 24px rgba(62, 58, 168, 0.24);
  cursor: pointer;
  transition:
    transform 0.25s ease,
    box-shadow 0.3s ease;
}

.botao-menu:hover {
  transform: translateY(-1px) scale(1.03);
  box-shadow: 0 14px 28px rgba(62, 58, 168, 0.34);
}

.botao-menu:active {
  transform: scale(0.94);
}

.botao-menu__linha {
  display: block;
  width: 1.1rem;
  height: 0.14rem;
  border-radius: 999px;
  background: var(--color-neutral-light-white);
  transform-origin: center;
  transition:
    transform 0.42s cubic-bezier(0.23, 1, 0.32, 1),
    opacity 0.28s ease;
}

.botao-menu--aberto .botao-menu__linha:nth-child(1) {
  transform: translateY(0.45rem) rotate(45deg);
}

.botao-menu--aberto .botao-menu__linha:nth-child(2) {
  opacity: 0;
  transform: scaleX(0);
}

.botao-menu--aberto .botao-menu__linha:nth-child(3) {
  transform: translateY(-0.45rem) rotate(-45deg);
}

@media (min-width: 768px) {
  .botao-menu {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .botao-menu,
  .botao-menu__linha {
    transition: none;
  }
}
</style>
