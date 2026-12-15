<script setup lang="ts">
import type { RequisitosSenha } from '@/utils/senha'

defineProps<{
  visivel: boolean
  requisitos: RequisitosSenha
}>()

const rotulos: Record<keyof RequisitosSenha, string> = {
  tamanho: 'Mínimo 8 caracteres',
  maiuscula: 'Uma letra maiúscula',
  minuscula: 'Uma letra minúscula',
  numero: 'Um número',
  especial: 'Um caractere especial (!@#$...)',
}

const ordem = Object.keys(rotulos) as (keyof RequisitosSenha)[]
</script>

<template>
  <Transition name="requisitos">
    <ul v-if="visivel" class="requisitos">
      <li
        v-for="chave in ordem"
        :key="chave"
        class="requisito"
        :class="{ 'requisito--ok': requisitos[chave] }"
      >
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none">
          <path
            v-if="requisitos[chave]"
            d="M20 6L9 17l-5-5"
            stroke="currentColor"
            stroke-width="2.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <circle v-else cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2" />
        </svg>
        {{ rotulos[chave] }}
      </li>
    </ul>
  </Transition>
</template>

<style scoped>
.requisitos {
  display: flex;
  flex-direction: column;
  gap: 0.28rem;
  margin-top: 0.1rem;
  padding: 0.55rem 0.65rem;
  border: 1px solid var(--color-neutral-light-light);
  border-radius: var(--raio-sm);
  background: var(--color-neutral-light-lightest);
  list-style: none;
}

.requisito {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.72rem;
  font-weight: 500;
  color: var(--color-error-dark);
  transition: color 0.22s ease;
}

.requisito svg {
  flex-shrink: 0;
}

.requisito--ok {
  color: var(--color-neutral-light-dark);
}

.requisitos-enter-active {
  transition:
    opacity 0.22s ease,
    transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.requisitos-leave-active {
  transition:
    opacity 0.15s ease,
    transform 0.15s ease;
}

.requisitos-enter-from {
  opacity: 0;
  transform: translateY(-6px);
}

.requisitos-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
