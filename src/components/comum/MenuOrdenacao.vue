<script setup lang="ts" generic="T extends string">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import setaBaixo from '@/assets/icons/seta-baixo.svg'

const props = defineProps<{
  opcoes: readonly { valor: T; rotulo: string }[]
}>()

const ordem = defineModel<T>({ required: true })

const aberto = ref(false)
const raiz = ref<HTMLElement | null>(null)

const rotuloAtual = computed(
  () => props.opcoes.find((opcao) => opcao.valor === ordem.value)?.rotulo ?? '',
)

function escolher(valor: T) {
  ordem.value = valor
  aberto.value = false
}

function fecharAoClicarFora(evento: MouseEvent) {
  if (raiz.value && !raiz.value.contains(evento.target as Node)) aberto.value = false
}

function fecharComEsc(evento: KeyboardEvent) {
  if (evento.key === 'Escape') aberto.value = false
}

onMounted(() => {
  document.addEventListener('click', fecharAoClicarFora)
  document.addEventListener('keydown', fecharComEsc)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', fecharAoClicarFora)
  document.removeEventListener('keydown', fecharComEsc)
})
</script>

<template>
  <div ref="raiz" class="ordenacao">
    <span class="ordenacao__rotulo">Ordenar por:</span>

    <div class="ordenacao__menu">
      <button
        type="button"
        class="ordenacao__botao"
        :aria-expanded="aberto"
        aria-haspopup="menu"
        @click="aberto = !aberto"
      >
        <span class="ordenacao__atual">{{ rotuloAtual }}</span>
        <img
          :src="setaBaixo"
          alt=""
          class="ordenacao__seta"
          :class="{ 'ordenacao__seta--aberta': aberto }"
          width="12"
          height="12"
        />
      </button>

      <Transition name="ordenacao-lista">
        <div v-if="aberto" class="ordenacao__lista" role="menu">
          <button
            v-for="opcao in opcoes"
            :key="opcao.valor"
            type="button"
            role="menuitemradio"
            :aria-checked="opcao.valor === ordem"
            class="ordenacao__item"
            :class="{ 'ordenacao__item--ativo': opcao.valor === ordem }"
            @click="escolher(opcao.valor)"
          >
            <span>{{ opcao.rotulo }}</span>
            <span v-if="opcao.valor === ordem" class="ordenacao__marca" aria-hidden="true">•</span>
          </button>
        </div>
      </Transition>
    </div>
  </div>
</template>

<style scoped>
.ordenacao {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  position: relative;
  z-index: 2;
}

.ordenacao__rotulo {
  font-size: 0.875rem;
  color: var(--color-neutral-lightest);
}

.ordenacao__menu {
  position: relative;
}

.ordenacao__botao {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 2.5rem;
  padding: 0 0.875rem;
  border-radius: 0.75rem;
  background: var(--color-neutral-light-white);
  border: 0.0625rem solid var(--color-neutral-light-light);
  color: var(--color-neutral-dark);
  font-size: 0.875rem;
  font-weight: 600;
  box-shadow: 0 0.25rem 0.75rem rgba(22, 29, 39, 0.06);
  cursor: pointer;
  transition:
    transform 180ms ease,
    box-shadow 220ms ease,
    border-color 220ms ease,
    background 180ms ease;
}

.ordenacao__botao:hover {
  border-color: var(--color-primary-lightest);
  background: var(--color-neutral-light-lightest);
  transform: translateY(-0.0625rem);
  box-shadow: 0 0.75rem 1.5rem rgba(22, 29, 39, 0.08);
}

.ordenacao__botao:focus-visible {
  outline: none;
  box-shadow: var(--anel-foco);
}

.ordenacao__atual {
  white-space: nowrap;
}

.ordenacao__seta {
  transition: transform 180ms ease;
}

.ordenacao__seta--aberta {
  transform: rotate(180deg);
}

.ordenacao__lista {
  position: absolute;
  top: calc(100% + 0.625rem);
  right: 0;
  min-width: 13.75rem;
  padding: 0.5rem;
  background: var(--color-neutral-light-white);
  border: 0.0625rem solid var(--color-neutral-light-light);
  border-radius: 0.875rem;
  box-shadow: 0 1.125rem 2.125rem rgba(22, 29, 39, 0.12);
  z-index: 20;
}

.ordenacao__item {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.625rem 0.75rem;
  border: 0;
  border-radius: 0.625rem;
  background: transparent;
  color: var(--color-neutral-dark);
  font-size: 0.875rem;
  font-weight: 500;
  text-align: left;
  cursor: pointer;
  transition:
    background 180ms ease,
    color 180ms ease,
    transform 180ms ease;
}

.ordenacao__item:hover {
  background: var(--color-neutral-light-lightest);
  transform: translateX(0.125rem);
}

.ordenacao__item--ativo {
  background: color-mix(in srgb, var(--color-primary-lightest) 35%, white);
  color: var(--color-primary-dark);
  font-weight: 600;
}

.ordenacao__marca {
  font-size: 1.125rem;
  line-height: 1;
  color: var(--color-primary-medium);
}

.ordenacao-lista-enter-active,
.ordenacao-lista-leave-active {
  transition:
    opacity 180ms ease,
    transform 180ms ease;
  transform-origin: top right;
}

.ordenacao-lista-enter-from,
.ordenacao-lista-leave-to {
  opacity: 0;
  transform: translateY(-0.375rem) scale(0.98);
}

@media (max-width: 40rem) {
  .ordenacao__rotulo,
  .ordenacao__botao,
  .ordenacao__item {
    font-size: 0.75rem;
  }

  .ordenacao__lista {
    left: 0;
    right: auto;
    min-width: 12.5rem;
  }

  .ordenacao-lista-enter-active,
  .ordenacao-lista-leave-active {
    transform-origin: top left;
  }
}

@media (hover: none) {
  .ordenacao__botao:hover,
  .ordenacao__item:hover {
    transform: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ordenacao__botao,
  .ordenacao__seta,
  .ordenacao__item,
  .ordenacao-lista-enter-active,
  .ordenacao-lista-leave-active {
    transition: none;
  }
}
</style>
