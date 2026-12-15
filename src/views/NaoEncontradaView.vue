<script setup lang="ts">
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
</script>

<template>
  <main class="nao-encontrada">
    <p class="nao-encontrada__codigo">404</p>
    <h1 class="nao-encontrada__titulo">Página não encontrada</h1>
    <p class="nao-encontrada__texto">O endereço que você acessou não existe ou foi removido.</p>
    <RouterLink
      :to="{ name: authStore.isAuthenticated ? 'inicio' : 'pagina-inicial' }"
      class="nao-encontrada__botao"
    >
      Voltar para o início
    </RouterLink>
  </main>
</template>

<style scoped>
.nao-encontrada {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  padding: 2rem 1.25rem;
  text-align: center;
  background: var(--color-neutral-light-lightest);
}

.nao-encontrada__codigo {
  font-size: 4.5rem;
  font-weight: 700;
  line-height: 1;
  color: var(--color-primary-medium);
}

.nao-encontrada__titulo {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--color-neutral-dark);
}

.nao-encontrada__texto {
  max-width: 26rem;
  font-size: 0.95rem;
  color: var(--color-neutral-medium);
}

.nao-encontrada__botao {
  margin-top: 0.75rem;
  padding: 0.7rem 1.75rem;
  border-radius: 0.875rem;
  background: var(--color-primary-darkest);
  color: var(--color-neutral-light-white);
  font-size: 0.9rem;
  font-weight: 600;
  transition: background 0.18s ease;
}

.nao-encontrada__botao:hover {
  background: var(--color-primary-dark);
}
</style>
