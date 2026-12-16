<script setup lang="ts">
defineProps<{ mensagem: string }>()
const emit = defineEmits<{ tentar: [] }>()
</script>
<template>
  <div class="erro-carregamento" role="alert">
    <p>{{ mensagem }}</p>
    <button type="button" class="btn-secundario" @click="emit('tentar')">Tentar novamente</button>
  </div>
</template>
<style scoped>
.erro-carregamento {
  margin-block: 1rem;
  padding: 1rem;
  border: 1px solid var(--color-error-medium);
  border-radius: 0.75rem;
}
p {
  margin: 0 0 0.75rem;
  color: var(--color-error-dark);
}
</style>
