<script setup lang="ts">
defineProps<{
  titulo: string
  descricao: string
  rotuloBotao: string
}>()

const emit = defineEmits<{ acao: [] }>()
</script>

<template>
  <div class="chamada-aba">
    <p class="chamada-aba__titulo">{{ titulo }}</p>
    <p class="chamada-aba__descricao">{{ descricao }}</p>
    <button class="btn-primario chamada-aba__botao" type="button" @click="emit('acao')">
      {{ rotuloBotao }}
    </button>
  </div>
</template>

<style scoped>
.chamada-aba {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-top: 1.375rem;
  padding-top: 1.25rem;
  border-top: 0.0625rem solid var(--color-neutral-light-light);
  text-align: center;
}

.chamada-aba__titulo {
  margin: 1.25rem 0 0.625rem;
  color: var(--color-neutral-dark);
  font-size: 1.5625rem;
  font-weight: 800;
  line-height: 1.2;
}

.chamada-aba__descricao {
  margin: 0 0 1.125rem;
  color: var(--color-neutral-light);
  font-size: 0.875rem;
}

.chamada-aba__botao {
  width: min(100%, 15rem);
}

@media (max-width: 40rem) {
  .chamada-aba__titulo {
    font-size: 1.5rem;
  }
}

@media (max-width: 30rem) {
  .chamada-aba__titulo {
    font-size: 1.375rem;
  }

  .chamada-aba__descricao {
    font-size: 0.8125rem;
  }
}
</style>
