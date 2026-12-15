<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    modelValue: number | null
    id?: string
    placeholder?: string
    erro?: boolean
    compacto?: boolean
  }>(),
  { id: undefined, placeholder: '0,00', erro: false, compacto: false },
)

const emit = defineEmits<{ 'update:modelValue': [valor: number | null] }>()

const textoExibido = computed(() => {
  if (props.modelValue === null) return ''
  return props.modelValue.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
})

const TECLAS_LIVRES = [
  'Backspace',
  'Delete',
  'Tab',
  'ArrowLeft',
  'ArrowRight',
  'Home',
  'End',
  'Enter',
]

function aoPressionar(evento: KeyboardEvent) {
  if (evento.ctrlKey || evento.metaKey || TECLAS_LIVRES.includes(evento.key)) return
  if (!/^\d$/.test(evento.key)) evento.preventDefault()
}

function aoDigitar(evento: Event) {
  const input = evento.target as HTMLInputElement
  const digitos = input.value.replace(/\D/g, '').slice(0, 9)
  const valor = digitos ? Number(digitos) / 100 : null
  emit('update:modelValue', valor)
  input.value = valor === null ? '' : textoExibido.value
}
</script>

<template>
  <div
    class="campo-moeda"
    :class="{ 'campo-moeda--erro': erro, 'campo-moeda--compacto': compacto }"
  >
    <span class="campo-moeda__prefixo">R$</span>
    <input
      :id="id"
      type="text"
      inputmode="numeric"
      autocomplete="off"
      class="campo-moeda__input"
      :value="textoExibido"
      :placeholder="placeholder"
      @keydown="aoPressionar"
      @input="aoDigitar"
    />
  </div>
</template>

<style scoped>
.campo-moeda {
  display: flex;
  align-items: center;
  height: 40px;
  border: 1.5px solid var(--color-neutral-light-medium);
  border-radius: var(--raio-campo);
  background: var(--color-neutral-light-white);
  overflow: hidden;
  transition:
    border-color 0.22s ease,
    box-shadow 0.22s ease;
}

.campo-moeda--compacto {
  height: 36px;
}

.campo-moeda:focus-within {
  border-color: var(--color-primary-medium);
  box-shadow: var(--anel-foco);
}

.campo-moeda--erro {
  border-color: var(--color-error-medium);
  box-shadow: var(--anel-foco-erro);
}

.campo-moeda__prefixo {
  display: flex;
  align-items: center;
  height: 100%;
  padding: 0 0.7rem;
  border-right: 1.5px solid var(--color-neutral-light-light);
  background: var(--color-neutral-light-lightest);
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--color-primary-medium);
}

.campo-moeda__input {
  flex: 1;
  min-width: 0;
  height: 100%;
  padding: 0 0.75rem;
  border: none;
  outline: none;
  background: transparent;
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--color-neutral-dark);
}

.campo-moeda__input::placeholder {
  font-weight: 400;
  color: var(--color-neutral-light-dark);
}
</style>
