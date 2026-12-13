<script setup lang="ts">
import { computed, defineAsyncComponent } from 'vue'
import { useAuthStore } from '@/stores/auth'

const InicioPrestadorView = defineAsyncComponent(() => import('@/views/inicio/InicioPrestadorView.vue'))
const InicioContratadorView = defineAsyncComponent(() => import('@/views/inicio/InicioContratadorView.vue'))

const authStore = useAuthStore()

const telaInicio = computed(() =>
    authStore.isPrestador
        ? InicioPrestadorView
        : InicioContratadorView
)
</script>

<template>
    <div class="home-page">
        <component :is="telaInicio" />
    </div>
</template>

<style scoped>
.home-page {
    background-color: var(--color-neutral-light-white);
    min-height: 100vh;
    width: 100%;
    overflow-x: hidden;
}
</style>