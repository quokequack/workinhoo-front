<script setup lang="ts">
import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'

defineProps<{
  titulo: string
}>()

const authStore = useAuthStore()
const primeiroNome = computed(() => authStore.user?.nome.split(' ')[0] ?? '')
</script>

<template>
  <section class="hero reveal">
    <div class="hero__brilho hero__brilho--um"></div>
    <div class="hero__brilho hero__brilho--dois"></div>

    <div class="hero__conteudo">
      <p class="hero__saudacao reveal reveal--delay-1">Olá, {{ primeiroNome }}!</p>
      <div class="hero__textos reveal reveal--delay-2">
        <h1 class="hero__titulo">{{ titulo }}</h1>
        <slot name="descricao" />
      </div>
      <slot />
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  display: flex;
  align-items: flex-start;
  width: min(90%, var(--largura-conteudo));
  min-height: 31.25rem;
  margin: 2rem auto 0;
  padding: 1.5rem;
  border-radius: 1rem;
  background:
    linear-gradient(270deg, rgba(51, 48, 136, 0.9) 22.49%, rgba(30, 29, 82, 0.96) 134.64%),
    url('@/assets/images/ilustracoes/hero-inicio.webp') right center / cover no-repeat;
  color: var(--color-neutral-light-white);
  overflow: hidden;
  isolation: isolate;
  box-shadow:
    0 0.25rem 1rem rgba(22, 29, 39, 0.12),
    0 1.5rem 3rem rgba(22, 29, 39, 0.12);
}

.hero::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 0;
  background: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.08) 0%,
    transparent 26%,
    transparent 65%,
    rgba(255, 255, 255, 0.05) 100%
  );
  pointer-events: none;
}

.hero__brilho {
  position: absolute;
  z-index: 0;
  border-radius: 999px;
  filter: blur(12px);
  opacity: 0.45;
  pointer-events: none;
  animation: flutuar 8s ease-in-out infinite;
}

.hero__brilho--um {
  top: -2rem;
  left: -2rem;
  width: 10rem;
  height: 10rem;
  background: rgba(255, 255, 255, 0.16);
}

.hero__brilho--dois {
  right: -3rem;
  bottom: -3rem;
  width: 12rem;
  height: 12rem;
  background: rgba(166, 164, 223, 0.26);
  animation-delay: -2.4s;
}

.hero__conteudo {
  position: relative;
  z-index: 1;
  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1.5rem;
  width: 100%;
}

.hero__saudacao {
  margin: 0;
  font-size: 1.125rem;
  font-weight: 600;
  letter-spacing: 0.01em;
}

.hero__textos {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  width: 100%;
}

.hero__titulo {
  max-width: 18.9375rem;
  margin: 0;
  color: var(--color-neutral-light-white);
  font-size: 1.75rem;
  font-weight: 600;
  line-height: 2.375rem;
  text-wrap: balance;
}

@keyframes flutuar {
  0%,
  100% {
    transform: translate3d(0, 0, 0) scale(1);
  }

  50% {
    transform: translate3d(0, -0.5rem, 0) scale(1.03);
  }
}

@media (min-width: 768px) {
  .hero {
    align-items: center;
    padding: 3rem;
    border-radius: 1.5rem;
    background:
      linear-gradient(
        100deg,
        rgba(30, 29, 82, 1) 35%,
        rgba(51, 48, 136, 0.96) 50%,
        rgba(51, 48, 136, 0.82) 55%,
        rgba(62, 58, 168, 0.45) 70%,
        rgba(62, 58, 168, 0.18) 90%,
        rgba(62, 58, 168, 0.12) 100%
      ),
      url('@/assets/images/ilustracoes/hero-inicio.webp') right center / auto 115% no-repeat;
  }

  .hero__conteudo {
    justify-content: center;
    max-width: 41.625rem;
    gap: 3rem;
  }

  .hero__saudacao {
    font-size: 1.25rem;
  }

  .hero__titulo {
    max-width: 41.625rem;
    font-size: 2.5rem;
    line-height: 3.4375rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero__brilho {
    animation: none;
  }
}
</style>
