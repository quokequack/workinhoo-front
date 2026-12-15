<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import ToastRecuperacao from '@/components/recuperar-senha/ToastRecuperacao.vue'
import ModalBase from '@/components/comum/ModalBase.vue'

const props = defineProps<{
  aberto: boolean
  email: string
  carregando?: boolean
}>()

const emit = defineEmits<{
  fechar: []
  confirmar: [codigo: string]
  reenviar: []
}>()

const state = reactive({ codigo: '' })
const tocado = ref(false)

function normalizarToken(valor: string) {
  return valor
    .toLowerCase()
    .replace(/[^a-f0-9]/g, '')
    .slice(0, 8)
}

const codigoLimpo = computed(() => normalizarToken(state.codigo))
const codigoValido = computed(() => /^[a-f0-9]{8}$/.test(codigoLimpo.value))

watch(
  () => props.aberto,
  (aberto) => {
    if (aberto) {
      state.codigo = ''
      tocado.value = false
    }
  },
)

function inserirTextoNoCursor(input: HTMLInputElement, texto: string) {
  const start = input.selectionStart ?? input.value.length
  const end = input.selectionEnd ?? input.value.length
  const antes = input.value.slice(0, start)
  const depois = input.value.slice(end)
  const novo = (antes + texto + depois).slice(0, 8)
  state.codigo = normalizarToken(novo)

  requestAnimationFrame(() => {
    const pos = Math.min(start + texto.length, state.codigo.length)
    input.setSelectionRange(pos, pos)
  })
}

function onBeforeInput(e: InputEvent) {
  const input = e.target as HTMLInputElement
  const data = e.data ?? ''

  if (!data) return

  const start = input.selectionStart ?? input.value.length
  const end = input.selectionEnd ?? input.value.length
  const selecionado = end - start
  const tamanhoApos = input.value.length - selecionado

  if (tamanhoApos >= 8) {
    e.preventDefault()
    return
  }

  if (!/^[0-9a-fA-F]+$/.test(data)) {
    e.preventDefault()
    return
  }

  const lower = data.toLowerCase()
  if (lower !== data) {
    e.preventDefault()
    inserirTextoNoCursor(input, lower)
  }
}

function onKeydown(e: KeyboardEvent) {
  if (e.ctrlKey || e.metaKey || e.altKey) return

  const k = e.key
  const allowedControl = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'Tab']
  if (allowedControl.includes(k)) return

  if (k.length === 1 && !/^[0-9a-fA-F]$/.test(k)) {
    e.preventDefault()
  }
}

function onInput(e: Event) {
  const input = e.target as HTMLInputElement
  state.codigo = normalizarToken(input.value)
}

function onPaste(e: ClipboardEvent) {
  e.preventDefault()
  const input = e.target as HTMLInputElement
  const texto = e.clipboardData?.getData('text') ?? ''
  inserirTextoNoCursor(input, normalizarToken(texto))
}

type ToastType = 'erro' | 'info' | 'sucesso'
const toastAberto = ref(false)
const toastTipo = ref<ToastType>('info')
const toastMensagem = ref('')

function abrirToast(tipo: ToastType, mensagem: string) {
  toastTipo.value = tipo
  toastMensagem.value = mensagem
  toastAberto.value = true
}

function fecharToast() {
  toastAberto.value = false
}

function confirmar() {
  tocado.value = true

  if (!codigoValido.value) {
    return
  }

  emit('confirmar', codigoLimpo.value)
}

function reenviar() {
  emit('reenviar')
}

function toastSucesso(mensagem?: string) {
  abrirToast('sucesso', mensagem ?? 'Código validado com sucesso.')
}

function toastErro(mensagem?: string) {
  abrirToast('erro', mensagem ?? 'Código inválido. Tente novamente.')
}

function toastReenviado(mensagem?: string) {
  abrirToast('info', mensagem ?? 'Código reenviado para seu email.')
}

function limparEstado() {
  state.codigo = ''
  tocado.value = false
}

defineExpose({
  toastSucesso,
  toastErro,
  toastReenviado,
  limparEstado,
})
</script>

<template>
  <Teleport to="body">
    <div class="toast-fixed">
      <ToastRecuperacao
        :aberto="toastAberto"
        :tipo="toastTipo"
        :mensagem="toastMensagem"
        @fechar="fecharToast"
      />
    </div>
  </Teleport>

  <ModalBase
    :aberto="aberto"
    rotulo="Verifique seu email"
    largura="30rem"
    :fechar-ao-clicar-fora="false"
    @fechar="emit('fechar')"
  >
    <div class="modal-cabecalho">
      <h2 class="modal-titulo">Verifique seu email</h2>
      <p class="modal-subtitulo">
        Digite o código enviado para
        <span class="modal-email">{{ email || 'seu email' }}</span>
      </p>
    </div>

    <div class="form-campos">
      <div class="form-grupo">
        <label class="form-rotulo">Código de verificação</label>
        <input
          :value="codigoLimpo"
          class="form-input campo-codigo"
          :class="{ 'input-erro': tocado && !codigoValido }"
          autocomplete="one-time-code"
          placeholder="— — — — — — — —"
          maxlength="8"
          autocapitalize="none"
          spellcheck="false"
          @beforeinput="onBeforeInput"
          @keydown="onKeydown"
          @input="onInput"
          @paste="onPaste"
          @blur="tocado = true"
        />
        <p v-if="tocado && !codigoValido" class="erro-texto">Informe um token com 8 caracteres.</p>
      </div>

      <button
        class="btn-primario btn-bloco"
        type="button"
        :disabled="!!carregando"
        @click="confirmar"
      >
        Confirmar código
      </button>

      <div class="divisor">
        <span class="divisor-linha"></span>
        <span class="divisor-texto">ou</span>
        <span class="divisor-linha"></span>
      </div>

      <div class="reenvio">
        <span class="reenvio__texto">Não recebeu o email?</span>
        <button
          type="button"
          class="btn-secundario btn-bloco"
          :disabled="!!carregando"
          @click="reenviar"
        >
          Reenviar código
        </button>
      </div>
    </div>
  </ModalBase>
</template>

<style scoped>
.toast-fixed {
  position: fixed;
  top: 1.15rem;
  right: 1.15rem;
  z-index: calc(var(--z-modal) + 10);
  width: min(420px, calc(100vw - 2.3rem));
  pointer-events: none;
}

.toast-fixed :deep(.toast),
.toast-fixed :deep(.toast-fechar) {
  pointer-events: auto;
}

.modal-email {
  font-weight: 700;
  color: var(--color-primary-medium);
}

.campo-codigo {
  letter-spacing: 0.12em;
}

.campo-codigo::placeholder {
  letter-spacing: 0.2em;
}

.reenvio {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.reenvio__texto {
  font-size: 0.78rem;
  text-align: center;
  color: var(--color-neutral-medium);
}
</style>
