<script setup lang="ts">
import { computed, defineAsyncComponent } from 'vue'
import { useAuthStore } from '@/stores/auth'

const PerfilPrestadorView = defineAsyncComponent(() => import('@/views/perfil/PerfilPrestadorView.vue'))
const PerfilContratadorView = defineAsyncComponent(() => import('@/views/perfil/PerfilContratadorView.vue'))

const authStore = useAuthStore()

const telaPerfil = computed(() =>
    authStore.isPrestador
        ? PerfilPrestadorView
        : PerfilContratadorView
)
</script>

<template>
    <div class="perfil-page">
        <component :is="telaPerfil" />
    </div>
</template>

<style scoped>
.perfil-page {
    background-color: var(--color-neutral-light-white);
    min-height: 100vh;
    min-width: 100vw;
}
</style>