<script setup lang="ts">
import { RouterLink, type RouteLocationRaw } from 'vue-router'

withDefaults(
  defineProps<{
    titulo: string
    subtitulo?: string
    sobretitulo?: string
    voltarPara?: RouteLocationRaw | null
    voltarRotulo?: string
    estreita?: boolean
  }>(),
  { subtitulo: '', sobretitulo: '', voltarPara: null, voltarRotulo: 'Voltar', estreita: false },
)
</script>

<template>
  <div class="pagina-interna" :class="{ 'pagina-interna--estreita': estreita }">
    <header class="pagina-interna__banner reveal">
      <div class="pagina-interna__brilho pagina-interna__brilho--um"></div>
      <div class="pagina-interna__brilho pagina-interna__brilho--dois"></div>

      <div class="pagina-interna__banner-conteudo">
        <div class="pagina-interna__textos">
          <RouterLink v-if="voltarPara" :to="voltarPara" class="pagina-interna__voltar">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M15 18l-6-6 6-6"
                stroke="currentColor"
                stroke-width="2.2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
            {{ voltarRotulo }}
          </RouterLink>

          <p v-if="sobretitulo" class="pagina-interna__sobretitulo">{{ sobretitulo }}</p>
          <h1 class="pagina-interna__titulo">
            <slot name="titulo">{{ titulo }}</slot>
          </h1>
          <p v-if="subtitulo" class="pagina-interna__subtitulo">{{ subtitulo }}</p>
          <slot name="extra" />
        </div>

        <div v-if="$slots.acoes" class="pagina-interna__acoes">
          <slot name="acoes" />
        </div>
      </div>
    </header>

    <div class="pagina-interna__corpo">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.pagina-interna {
  display: flex;
  flex-direction: column;
  gap: 2rem;
  width: min(90%, var(--largura-conteudo));
  margin: 2rem auto 0;
  padding-bottom: 4rem;
}

.pagina-interna--estreita .pagina-interna__corpo {
  width: 100%;
  max-width: 56rem;
  margin: 0 auto;
}

.pagina-interna__banner {
  position: relative;
  padding: 1.75rem 1.5rem;
  border-radius: 1rem;
  background:
    radial-gradient(circle at 85% 20%, rgba(166, 164, 223, 0.28) 0%, transparent 38%),
    linear-gradient(120deg, rgba(30, 29, 82, 1) 0%, var(--color-primary-dark) 55%, #4d47c3 100%);
  color: var(--color-neutral-light-white);
  overflow: hidden;
  isolation: isolate;
  box-shadow:
    0 0.25rem 1rem rgba(22, 29, 39, 0.12),
    0 1.5rem 3rem rgba(22, 29, 39, 0.1);
}

.pagina-interna__banner::after {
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

.pagina-interna__brilho {
  position: absolute;
  z-index: 0;
  border-radius: 999px;
  filter: blur(12px);
  opacity: 0.45;
  pointer-events: none;
  animation: flutuar-banner 8s ease-in-out infinite;
}

.pagina-interna__brilho--um {
  top: -2.5rem;
  left: -2rem;
  width: 9rem;
  height: 9rem;
  background: rgba(255, 255, 255, 0.14);
}

.pagina-interna__brilho--dois {
  right: -3rem;
  bottom: -4rem;
  width: 12rem;
  height: 12rem;
  background: rgba(166, 164, 223, 0.28);
  animation-delay: -2.4s;
}

.pagina-interna__banner-conteudo {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.pagina-interna__textos {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.5rem;
  min-width: 0;
}

.pagina-interna__voltar {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  margin-bottom: 0.5rem;
  padding: 0.35rem 0.8rem 0.35rem 0.55rem;
  border: 1px solid rgba(255, 255, 255, 0.28);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  color: var(--color-neutral-light-white);
  font-size: 0.8rem;
  font-weight: 600;
  text-decoration: none;
  backdrop-filter: blur(8px);
  transition:
    background 0.2s ease,
    transform 0.2s ease;
}

.pagina-interna__voltar:hover {
  background: rgba(255, 255, 255, 0.16);
  transform: translateX(-2px);
}

.pagina-interna__sobretitulo {
  font-size: 0.78rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-primary-lightest);
}

.pagina-interna__titulo {
  font-size: 1.6rem;
  font-weight: 600;
  line-height: 1.25;
  text-wrap: balance;
}

.pagina-interna__titulo :slotted(em) {
  font-style: normal;
  color: var(--color-primary-lightest);
}

.pagina-interna__subtitulo {
  max-width: 40rem;
  font-size: 0.9rem;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.82);
}

.pagina-interna__acoes {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.pagina-interna__corpo {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  min-width: 0;
}

@keyframes flutuar-banner {
  0%,
  100% {
    transform: translate3d(0, 0, 0) scale(1);
  }

  50% {
    transform: translate3d(0, -0.5rem, 0) scale(1.03);
  }
}

@media (min-width: 768px) {
  .pagina-interna__banner {
    padding: 2.5rem 3rem;
    border-radius: 1.5rem;
  }

  .pagina-interna__banner-conteudo {
    flex-direction: row;
    align-items: flex-end;
    justify-content: space-between;
    gap: 2rem;
  }

  .pagina-interna__titulo {
    font-size: 2.25rem;
  }

  .pagina-interna__subtitulo {
    font-size: 1rem;
  }

  .pagina-interna__acoes {
    flex-shrink: 0;
    justify-content: flex-end;
  }
}

@media (prefers-reduced-motion: reduce) {
  .pagina-interna__brilho {
    animation: none;
  }
}
</style>
