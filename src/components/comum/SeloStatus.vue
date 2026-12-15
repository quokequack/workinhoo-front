<script setup lang="ts">
import type { TomStatus } from '@/utils/solicitacoes'

withDefaults(
  defineProps<{ tom: TomStatus; rotulo: string; tamanho?: 'p' | 'm'; semPonto?: boolean }>(),
  { tamanho: 'm', semPonto: false },
)
</script>

<template>
  <span class="selo-status" :class="[`selo-status--${tom}`, `selo-status--${tamanho}`]">
    <span v-if="!semPonto" class="selo-status__ponto" aria-hidden="true"></span>
    {{ rotulo }}
  </span>
</template>

<style scoped>
.selo-status {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  width: fit-content;
  border-radius: 999px;
  font-weight: 600;
  white-space: nowrap;
}

.selo-status--m {
  padding: 0.3rem 0.75rem;
  font-size: 0.78rem;
}

.selo-status--p {
  padding: 0.2rem 0.6rem;
  font-size: 0.7rem;
}

.selo-status__ponto {
  width: 0.45rem;
  height: 0.45rem;
  border-radius: 50%;
  background: currentColor;
  box-shadow: 0 0 0 3px color-mix(in srgb, currentColor 18%, transparent);
}

.selo-status--aviso {
  background: color-mix(in srgb, var(--color-warning-light) 45%, white);
  color: #a76503;
}

.selo-status--aviso .selo-status__ponto {
  animation: pulsar-selo 1.8s ease-in-out infinite;
}

.selo-status--info {
  background: color-mix(in srgb, var(--color-primary-lightest) 32%, white);
  color: var(--color-primary-dark);
}

.selo-status--sucesso {
  background: var(--color-success-light);
  color: var(--color-success-dark);
}

.selo-status--neutro {
  background: var(--color-neutral-light-light);
  color: var(--color-neutral-medium);
}

.selo-status--erro {
  background: var(--color-error-light);
  color: #c41f2e;
}

@keyframes pulsar-selo {
  0%,
  100% {
    opacity: 1;
  }

  50% {
    opacity: 0.35;
  }
}

@media (prefers-reduced-motion: reduce) {
  .selo-status__ponto {
    animation: none !important;
  }
}
</style>
