<script setup lang="ts">
import { onBeforeUnmount, watch } from 'vue'
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import type { ItemNavegacao } from '@/types/navegacao'

const props = withDefaults(
  defineProps<{
    aberto: boolean
    itens: ItemNavegacao[]
    inicio: RouteLocationRaw
    lado?: 'esquerda' | 'direita'
  }>(),
  { lado: 'esquerda' },
)

const emit = defineEmits<{ fechar: [] }>()

function aoPressionarTecla(evento: KeyboardEvent) {
  if (evento.key === 'Escape') emit('fechar')
}

function pararDeOuvir() {
  window.removeEventListener('keydown', aoPressionarTecla)
}

watch(
  () => props.aberto,
  (aberto) => (aberto ? window.addEventListener('keydown', aoPressionarTecla) : pararDeOuvir()),
  { immediate: true },
)

onBeforeUnmount(pararDeOuvir)
</script>

<template>
  <Teleport to="body">
    <Transition name="menu-lateral-fundo">
      <div v-if="aberto" class="menu-lateral-fundo" @click="emit('fechar')"></div>
    </Transition>

    <Transition :name="`menu-lateral-${lado}`">
      <aside
        v-if="aberto"
        class="menu-lateral"
        :class="`menu-lateral--${lado}`"
        aria-label="Menu principal"
      >
        <div class="menu-lateral__topo">
          <RouterLink :to="inicio" class="menu-lateral__logo" @click="emit('fechar')">
            Workinhoo
          </RouterLink>

          <button
            class="menu-lateral__fechar"
            type="button"
            aria-label="Fechar menu"
            @click="emit('fechar')"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M18 6L6 18M6 6l12 12"
                stroke="currentColor"
                stroke-width="2.2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </button>
        </div>

        <nav class="menu-lateral__nav">
          <component
            :is="item.para ? RouterLink : 'a'"
            v-for="(item, i) in itens"
            :key="item.rotulo"
            :to="item.para"
            :href="item.para ? undefined : item.href"
            class="menu-lateral__link"
            @click="emit('fechar')"
          >
            <span class="menu-lateral__numero">{{ String(i + 1).padStart(2, '0') }}</span>
            <span class="menu-lateral__rotulo">{{ item.rotulo }}</span>
          </component>
        </nav>

        <div v-if="$slots.acoes" class="menu-lateral__acoes">
          <slot name="acoes" />
        </div>
      </aside>
    </Transition>
  </Teleport>
</template>

<style scoped>
.menu-lateral-fundo {
  position: fixed;
  inset: 0;
  z-index: 200;
  background: rgba(17, 24, 47, 0.42);
  backdrop-filter: blur(4px);
}

.menu-lateral {
  position: fixed;
  top: 0;
  z-index: 310;
  display: flex;
  flex-direction: column;
  width: min(84vw, 21rem);
  height: 100dvh;
  padding: 1.5rem 1.25rem 2rem;
  overflow: hidden;
  background: linear-gradient(
    180deg,
    var(--color-neutral-light-white) 0%,
    var(--color-neutral-light-lightest) 100%
  );
}

.menu-lateral--esquerda {
  left: 0;
  border-radius: 0 1.5rem 1.5rem 0;
  box-shadow: 12px 0 40px rgba(20, 10, 50, 0.18);
}

.menu-lateral--direita {
  right: 0;
  border-radius: 1.5rem 0 0 1.5rem;
  box-shadow: -12px 0 40px rgba(20, 10, 50, 0.18);
}

.menu-lateral__topo {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 2.25rem;
}

.menu-lateral__logo {
  color: var(--color-primary-medium);
  font-size: 1.35rem;
  font-weight: 700;
  text-decoration: none;
}

.menu-lateral__fechar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  padding: 0;
  border: none;
  border-radius: var(--raio-botao);
  background: var(--color-neutral-light-lightest);
  color: var(--color-neutral-medium);
  cursor: pointer;
  transition:
    background 0.25s ease,
    color 0.25s ease,
    transform 0.2s ease;
}

.menu-lateral__fechar:hover {
  background: var(--color-neutral-light-light);
  color: var(--color-neutral-dark);
}

.menu-lateral__fechar:active {
  transform: scale(0.94);
}

.menu-lateral__nav {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.menu-lateral__link {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.95rem;
  padding: 1rem;
  overflow: hidden;
  border-radius: var(--raio-cartao);
  color: var(--color-neutral-medium);
  text-decoration: none;
  transition: transform 0.22s ease;
}

.menu-lateral__link::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: linear-gradient(
    135deg,
    var(--color-primary-medium) 0%,
    var(--color-primary-light) 100%
  );
  opacity: 0;
  transition: opacity 0.25s ease;
}

.menu-lateral__link:hover::after {
  opacity: 1;
}

.menu-lateral__link:hover,
.menu-lateral__link:active {
  transform: translateX(4px);
}

.menu-lateral__numero,
.menu-lateral__rotulo {
  position: relative;
  z-index: 1;
  transition: color 0.25s ease;
}

.menu-lateral__link:hover .menu-lateral__numero,
.menu-lateral__link:hover .menu-lateral__rotulo {
  color: var(--color-neutral-light-white);
}

.menu-lateral__numero {
  min-width: 1.6rem;
  color: var(--color-primary-medium);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.08em;
}

.menu-lateral__rotulo {
  font-size: 1rem;
  font-weight: 600;
}

.menu-lateral__acoes {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-top: auto;
  padding-top: 1rem;
  border-top: 1px solid var(--color-neutral-light-light);
}

.menu-lateral-fundo-enter-active,
.menu-lateral-fundo-leave-active {
  transition: opacity 0.32s ease;
}

.menu-lateral-fundo-enter-from,
.menu-lateral-fundo-leave-to {
  opacity: 0;
}

.menu-lateral-esquerda-enter-active,
.menu-lateral-direita-enter-active {
  transition: transform 0.42s cubic-bezier(0.23, 1, 0.32, 1);
}

.menu-lateral-esquerda-leave-active,
.menu-lateral-direita-leave-active {
  transition: transform 0.28s cubic-bezier(0.55, 0, 1, 0.45);
}

.menu-lateral-esquerda-enter-from,
.menu-lateral-esquerda-leave-to {
  transform: translateX(-100%);
}

.menu-lateral-direita-enter-from,
.menu-lateral-direita-leave-to {
  transform: translateX(100%);
}

@media (prefers-reduced-motion: reduce) {
  .menu-lateral__link,
  .menu-lateral-fundo-enter-active,
  .menu-lateral-fundo-leave-active,
  .menu-lateral-esquerda-enter-active,
  .menu-lateral-esquerda-leave-active,
  .menu-lateral-direita-enter-active,
  .menu-lateral-direita-leave-active {
    transition: none;
  }
}
</style>
