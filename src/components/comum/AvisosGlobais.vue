<script setup lang="ts">
import ToastRecuperacao from '@/components/recuperar-senha/ToastRecuperacao.vue'
import { useAvisosStore } from '@/stores/avisos'

const avisosStore = useAvisosStore()
</script>

<template>
  <Teleport to="body">
    <TransitionGroup tag="div" name="avisos" class="avisos-globais">
      <div v-for="aviso in avisosStore.avisos" :key="aviso.id" class="avisos-globais__item">
        <ToastRecuperacao
          :aberto="true"
          :tipo="aviso.tipo"
          :mensagem="aviso.mensagem"
          :duracao-ms="4200"
          @fechar="avisosStore.fechar(aviso.id)"
        />
      </div>
    </TransitionGroup>
  </Teleport>
</template>

<style scoped>
.avisos-globais {
  position: fixed;
  top: 1rem;
  right: 1rem;
  z-index: calc(var(--z-modal) + 50);
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
  width: min(24rem, calc(100vw - 2rem));
  pointer-events: none;
}

.avisos-globais__item {
  pointer-events: auto;
  background: var(--color-neutral-light-white);
  border-radius: 14px;
}

.avisos-enter-active,
.avisos-leave-active {
  transition:
    opacity 0.22s ease,
    transform 0.28s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.avisos-enter-from {
  opacity: 0;
  transform: translateX(1.5rem);
}

.avisos-leave-to {
  opacity: 0;
  transform: translateX(1rem) scale(0.97);
}

.avisos-move {
  transition: transform 0.25s ease;
}

@media (max-width: 40rem) {
  .avisos-globais {
    top: auto;
    bottom: 1rem;
    left: 1rem;
    right: 1rem;
    width: auto;
  }
}
</style>
