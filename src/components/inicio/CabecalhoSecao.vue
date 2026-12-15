<script setup lang="ts">
withDefaults(
  defineProps<{
    titulo?: string
    subtitulo?: string
    alinhamento?: 'centro' | 'esquerda'
  }>(),
  { titulo: '', subtitulo: '', alinhamento: 'centro' },
)
</script>

<template>
  <div class="cabecalho-secao" :class="`cabecalho-secao--${alinhamento}`">
    <div class="cabecalho-secao__textos">
      <h2 class="cabecalho-secao__titulo">
        <slot name="titulo">{{ titulo }}</slot>
      </h2>
      <p v-if="subtitulo" class="cabecalho-secao__subtitulo">{{ subtitulo }}</p>
    </div>

    <slot name="acoes" />
  </div>
</template>

<style scoped>
.cabecalho-secao {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 1rem;
  width: 100%;
}

.cabecalho-secao--centro {
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.cabecalho-secao__textos {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.cabecalho-secao--centro .cabecalho-secao__textos {
  align-items: center;
}

.cabecalho-secao__titulo {
  margin: 0;
  color: var(--color-neutral-dark);
  font-size: 1.5rem;
  font-weight: 600;
  line-height: 1.25;
}

.cabecalho-secao__titulo :slotted(em) {
  font-style: normal;
  color: var(--color-primary-medium);
}

.cabecalho-secao__subtitulo {
  max-width: 40rem;
  margin: 0;
  color: var(--color-neutral-medium);
  font-size: 0.875rem;
  line-height: 1.5;
}

@media (min-width: 768px) {
  .cabecalho-secao__titulo {
    font-size: 2rem;
  }

  .cabecalho-secao__subtitulo {
    font-size: 1rem;
  }
}
</style>
