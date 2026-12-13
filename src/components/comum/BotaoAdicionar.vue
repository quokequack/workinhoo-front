<template>
  <button type="button" class="btn-secundario botao-adicionar">
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path
        d="M12 5v14M5 12h14"
        fill="none"
        stroke="currentColor"
        stroke-width="2.2"
        stroke-linecap="round"
      />
    </svg>
    <slot />
  </button>
</template>

<style scoped>
.botao-adicionar {
  align-self: center;
}
</style>
