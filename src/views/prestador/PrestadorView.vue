<script setup lang="ts">
import { computed, watchEffect } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PerfilCabecalho from '@/components/prestador/PerfilCabecalho.vue'
import PerfilAbas from '@/components/prestador/PerfilAbas.vue'
import { prestadorMock } from '@/mocks/prestador'

const route = useRoute()
const router = useRouter()

const prestadorId = computed(() => Number(route.params.id))

watchEffect(() => {
    if (prestadorId.value !== prestadorMock.id) {
        router.replace({
            name: 'nao-encontrada',
            params: { caminho: route.path.slice(1).split('/') },
        })
    }
})

const totalAvaliacoes = computed(() => prestadorMock.avaliacoes.length)

const notaMedia = computed(() => {
    if (prestadorMock.avaliacoes.length === 0) return 0

    const soma = prestadorMock.avaliacoes.reduce((acc, avaliacao) => acc + avaliacao.nota, 0)
    return soma / prestadorMock.avaliacoes.length
})

const prestadorComResumo = computed(() => ({
    ...prestadorMock,
    nota: Number(notaMedia.value.toFixed(1)),
    totalAvaliacoes: totalAvaliacoes.value,
}))
</script>

<template>
    <main class="page-main" id="main-content">
        <PerfilCabecalho :prestador="prestadorComResumo" />

        <PerfilAbas />

        <Transition name="tab-fade" mode="out-in">
            <router-view v-slot="{ Component }">
                <component :is="Component" :prestador="prestadorComResumo" />
            </router-view>
        </Transition>
    </main>
</template>

<style scoped>
.page-main {
    position: relative;
    width: min(100%, 90rem);
    max-width: 90%;
    margin-inline: auto;
    padding: 2rem 1rem 4rem;
    background-color: var(--color-neutral-light-white);
    animation: page-fade-up 0.75s cubic-bezier(0.22, 1, 0.36, 1);
    z-index: 0;
    overflow: visible;
}

.page-main::before {
    content: '';
    position: absolute;
    top: 0;
    bottom: 0;
    left: 50%;
    width: 100dvw;
    transform: translateX(-50%);
    background: var(--color-neutral-light-white);
    z-index: -2;
    pointer-events: none;
}

.page-main::after {
    content: '';
    position: absolute;
    inset: 0 auto auto 50%;
    width: min(80vw, 42rem);
    height: 14rem;
    transform: translateX(-50%);
    background: radial-gradient(circle,
            color-mix(in srgb, var(--color-primary-lightest) 24%, transparent) 0%,
            transparent 72%);
    filter: blur(2.25rem);
    opacity: 0.7;
    pointer-events: none;
    z-index: -1;
}

.page-main>* {
    position: relative;
    z-index: 1;
}

.tab-fade-enter-active,
.tab-fade-leave-active {
    transition:
        opacity 220ms ease,
        transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
        filter 220ms ease;
    will-change: opacity, transform, filter;
}

.tab-fade-enter-from {
    opacity: 0;
    transform: translateY(0.5rem) scale(0.992);
    filter: blur(0.25rem);
}

.tab-fade-leave-to {
    opacity: 0;
    transform: translateY(-0.375rem) scale(0.996);
    filter: blur(0.125rem);
}

@keyframes page-fade-up {
    from {
        opacity: 0;
        transform: translateY(0.875rem);
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
}

@media (max-width: 90rem) {
    .page-main {
        max-width: 92%;
    }
}

@media (max-width: 64rem) {
    .page-main {
        max-width: 94%;
        padding: 1.5rem 1rem 3.5rem;
    }

    .page-main::after {
        width: min(90vw, 34rem);
        height: 12rem;
        filter: blur(2rem);
    }
}

@media (max-width: 48rem) {
    .page-main {
        max-width: 96%;
        padding: 1rem 0.75rem 3rem;
    }

    .page-main::after {
        width: min(96vw, 28rem);
        height: 10rem;
        opacity: 0.6;
        filter: blur(1.75rem);
    }
}

@media (max-width: 30rem) {
    .page-main {
        max-width: 100%;
        padding: 0.875rem 0.75rem 2.5rem;
    }

    .page-main::after {
        width: 100%;
        height: 8rem;
        opacity: 0.5;
        filter: blur(1.5rem);
    }
}

@media (prefers-reduced-motion: reduce) {

    .page-main,
    .page-main::before,
    .page-main::after,
    .tab-fade-enter-active,
    .tab-fade-leave-active {
        animation: none !important;
        transition: none !important;
    }
}
</style>