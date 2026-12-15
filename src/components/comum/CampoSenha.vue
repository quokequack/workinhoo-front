<script setup lang="ts">
import { ref } from 'vue'

const senha = defineModel<string>({ required: true })

withDefaults(
  defineProps<{
    erro?: boolean
    autocomplete?: string
    placeholder?: string
  }>(),
  {
    erro: false,
    autocomplete: 'current-password',
    placeholder: '••••••••',
  },
)

defineEmits<{ blur: [] }>()

const visivel = ref(false)
</script>

<template>
  <div class="campo-senha">
    <input
      v-model="senha"
      :type="visivel ? 'text' : 'password'"
      class="form-input"
      :class="{ 'input-erro': erro }"
      :placeholder="placeholder"
      :autocomplete="autocomplete"
      @blur="$emit('blur')"
    />
    <button
      type="button"
      class="campo-senha__olho"
      :aria-label="visivel ? 'Ocultar senha' : 'Ver senha'"
      @click="visivel = !visivel"
    >
      <svg v-if="visivel" width="17" height="17" viewBox="0 0 24 24" fill="none">
        <path
          d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <line
          x1="1"
          y1="1"
          x2="23"
          y2="23"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
        />
      </svg>
      <svg v-else width="17" height="17" viewBox="0 0 24 24" fill="none">
        <path
          d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2" />
      </svg>
    </button>
  </div>
</template>

<style scoped>
.campo-senha {
  position: relative;
  display: flex;
  align-items: center;
}

.campo-senha .form-input {
  padding-right: 2.5rem;
}

.campo-senha__olho {
  position: absolute;
  right: 0.7rem;
  display: flex;
  align-items: center;
  padding: 0.25rem;
  border: none;
  background: none;
  color: var(--color-neutral-light-dark);
  cursor: pointer;
  transition:
    color 0.2s ease,
    transform 0.2s ease;
}

.campo-senha__olho:hover {
  color: var(--color-primary-medium);
  transform: scale(1.15);
}
</style>
