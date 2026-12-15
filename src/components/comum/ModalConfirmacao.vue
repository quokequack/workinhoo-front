<script setup lang="ts">
import ModalBase from '@/components/comum/ModalBase.vue'

withDefaults(
  defineProps<{
    aberto: boolean
    titulo: string
    texto?: string
    confirmarTexto?: string
    cancelarTexto?: string
    perigo?: boolean
    carregando?: boolean
  }>(),
  {
    texto: '',
    confirmarTexto: 'Confirmar',
    cancelarTexto: 'Voltar',
    perigo: false,
    carregando: false,
  },
)

const emit = defineEmits<{ fechar: []; confirmar: [] }>()
</script>

<template>
  <ModalBase
    :aberto="aberto"
    :rotulo="titulo"
    largura="28rem"
    :fechavel="!carregando"
    @fechar="emit('fechar')"
  >
    <div class="modal-cabecalho">
      <span class="confirmacao__icone" :class="{ 'confirmacao__icone--perigo': perigo }">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            v-if="perigo"
            d="M12 9v4m0 4h.01M10.3 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.7 3.86a2 2 0 00-3.4 0z"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            v-else
            d="M12 16v-4m0-4h.01M22 12a10 10 0 11-20 0 10 10 0 0120 0z"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </span>
      <h2 class="modal-titulo">{{ titulo }}</h2>
      <p v-if="texto" class="modal-subtitulo">{{ texto }}</p>
    </div>

    <slot />

    <div class="modal-rodape">
      <button class="btn-secundario" type="button" :disabled="carregando" @click="emit('fechar')">
        {{ cancelarTexto }}
      </button>
      <button
        class="btn-primario"
        :class="{ 'confirmacao__botao--perigo': perigo }"
        type="button"
        :disabled="carregando"
        @click="emit('confirmar')"
      >
        <svg
          v-if="carregando"
          class="spinner"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <circle
            cx="12"
            cy="12"
            r="9"
            stroke="currentColor"
            stroke-opacity="0.3"
            stroke-width="3"
          />
          <path
            d="M21 12a9 9 0 00-9-9"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
          />
        </svg>
        {{ confirmarTexto }}
      </button>
    </div>
  </ModalBase>
</template>

<style scoped>
.confirmacao__icone {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 3.25rem;
  height: 3.25rem;
  margin-bottom: 0.35rem;
  border-radius: 50%;
  background: color-mix(in srgb, var(--color-primary-lightest) 30%, white);
  color: var(--color-primary-medium);
}

.confirmacao__icone--perigo {
  background: var(--color-error-light);
  color: var(--color-error-dark);
}

.confirmacao__botao--perigo {
  background: var(--color-error-dark);
}

.confirmacao__botao--perigo:hover:not(:disabled) {
  box-shadow: 0 12px 32px rgba(237, 50, 65, 0.35);
}
</style>
