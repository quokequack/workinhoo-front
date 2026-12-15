<script setup lang="ts">
withDefaults(
  defineProps<{ titulo: string; texto?: string; imagem?: string; compacto?: boolean }>(),
  {
    texto: '',
    imagem: '',
    compacto: false,
  },
)
</script>

<template>
  <div class="estado-vazio" :class="{ 'estado-vazio--compacto': compacto }">
    <img v-if="imagem" :src="imagem" alt="" class="estado-vazio__imagem" />
    <div class="estado-vazio__textos">
      <h3 class="estado-vazio__titulo">{{ titulo }}</h3>
      <p v-if="texto" class="estado-vazio__texto">{{ texto }}</p>
    </div>
    <div v-if="$slots.default" class="estado-vazio__acoes">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.estado-vazio {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.25rem;
  padding: 2.5rem 1.5rem;
  border: 1.5px dashed var(--color-neutral-light-medium);
  border-radius: var(--raio-cartao);
  background: var(--color-neutral-light-white);
  text-align: center;
  animation: surgir 0.5s cubic-bezier(0.22, 1, 0.36, 1);
}

.estado-vazio--compacto {
  padding: 1.75rem 1.25rem;
  gap: 0.9rem;
}

.estado-vazio__imagem {
  width: min(11rem, 60%);
  height: auto;
}

.estado-vazio--compacto .estado-vazio__imagem {
  width: min(7.5rem, 50%);
}

.estado-vazio__textos {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  max-width: 28rem;
}

.estado-vazio__titulo {
  font-size: 1.05rem;
  font-weight: 600;
  color: var(--color-neutral-dark);
}

.estado-vazio__texto {
  font-size: 0.875rem;
  line-height: 1.5;
  color: var(--color-neutral-medium);
}

.estado-vazio__acoes {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.75rem;
}
</style>
