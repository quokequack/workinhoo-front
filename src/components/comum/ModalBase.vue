<script lang="ts">
const pilhaDeModais: (() => void)[] = []

function aoPressionarTecla(evento: KeyboardEvent) {
  if (evento.key === 'Escape') pilhaDeModais.at(-1)?.()
}

function empilhar(fechar: () => void) {
  if (pilhaDeModais.includes(fechar)) return
  pilhaDeModais.push(fechar)
  if (pilhaDeModais.length === 1) {
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', aoPressionarTecla)
  }
}

function desempilhar(fechar: () => void) {
  const indice = pilhaDeModais.indexOf(fechar)
  if (indice === -1) return
  pilhaDeModais.splice(indice, 1)
  if (pilhaDeModais.length === 0) {
    document.body.style.overflow = ''
    window.removeEventListener('keydown', aoPressionarTecla)
  }
}
</script>

<script setup lang="ts">
import { onBeforeUnmount, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    aberto: boolean
    rotulo: string
    largura?: string
    fechavel?: boolean
    fecharAoClicarFora?: boolean
  }>(),
  {
    largura: '34rem',
    fechavel: true,
    fecharAoClicarFora: true,
  },
)

const emit = defineEmits<{ fechar: [] }>()

function fechar() {
  if (props.fechavel) emit('fechar')
}

function aoClicarFora() {
  if (props.fecharAoClicarFora) fechar()
}

watch(
  () => props.aberto,
  (aberto) => (aberto ? empilhar(fechar) : desempilhar(fechar)),
  { immediate: true },
)

onBeforeUnmount(() => desempilhar(fechar))
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="aberto" class="modal-base" @click.self="aoClicarFora">
        <div
          class="modal-base__cartao"
          role="dialog"
          aria-modal="true"
          :aria-label="rotulo"
          :style="{ '--modal-largura': largura }"
        >
          <button
            v-if="fechavel"
            class="modal-base__fechar"
            type="button"
            aria-label="Fechar"
            @click="fechar"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M18 6L6 18M6 6l12 12"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </button>

          <slot />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-base {
  position: fixed;
  inset: 0;
  z-index: var(--z-modal);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.25rem;
  overflow-x: hidden;
  overflow-y: auto;
  background: var(--fundo-overlay);
  backdrop-filter: blur(0.375rem);
}

.modal-base__cartao {
  position: relative;
  display: flex;
  flex-direction: column;
  width: min(100%, var(--modal-largura));
  margin: auto;
  padding: 1.75rem 2rem;
  border: 1px solid var(--color-neutral-light-light);
  border-radius: var(--raio-modal);
  background: var(--color-neutral-light-white);
  box-shadow: var(--sombra-modal);
}

.modal-base__fechar {
  position: absolute;
  top: 1rem;
  right: 1rem;
  z-index: 5;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.375rem;
  height: 2.375rem;
  padding: 0;
  border: none;
  border-radius: 0.75rem;
  background: transparent;
  color: var(--color-neutral-medium);
  cursor: pointer;
  transition:
    color 0.2s ease,
    background 0.2s ease,
    transform 0.2s ease;
}

.modal-base__fechar:hover {
  background: var(--color-neutral-light-lightest);
  color: var(--color-neutral-dark);
  transform: rotate(90deg);
}

.modal-base__fechar:active {
  transform: rotate(90deg) scale(0.94);
}

.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.25s ease;
}

.modal-enter-active .modal-base__cartao {
  animation: modal-entrar 0.32s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.modal-leave-active .modal-base__cartao {
  animation: modal-sair 0.2s ease forwards;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

@keyframes modal-entrar {
  from {
    opacity: 0;
    transform: translateY(1rem) scale(0.96);
  }

  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes modal-sair {
  to {
    opacity: 0;
    transform: translateY(0.5rem) scale(0.97);
  }
}

@media (max-width: 40rem) {
  .modal-base {
    padding: 0.75rem;
  }

  .modal-base__cartao {
    padding: 1.375rem 1.125rem 1.125rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .modal-enter-active .modal-base__cartao,
  .modal-leave-active .modal-base__cartao {
    animation: none;
  }

  .modal-base__fechar:hover,
  .modal-base__fechar:active {
    transform: none;
  }
}
</style>
