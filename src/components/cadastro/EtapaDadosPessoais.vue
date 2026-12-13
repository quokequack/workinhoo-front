<script setup lang="ts">
import { reactive, ref, computed, nextTick, watch, onUnmounted } from 'vue'
import ModalRecortarFoto from '@/components/cadastro/ModalRecortarFoto.vue'
import CampoSenha from '@/components/comum/CampoSenha.vue'
import RequisitosSenha from '@/components/comum/RequisitosSenha.vue'
import { senhaEhForte, verificarRequisitosSenha } from '@/utils/senha'

interface DadosPessoais {
  nome: string
  email: string
  senha: string
  confirmarSenha: string
  contato: string
  foto: File | null
}

const props = defineProps<{
  dados: DadosPessoais
  fotoB64?: string | null
  formRestaurado?: boolean
}>()

const emit = defineEmits<{
  proximo: [dados: DadosPessoais]
  atualizar: [dados: DadosPessoais]
}>()

const form = reactive({ ...props.dados })
const enviado = ref(false)
const agitando = ref(false)
const tocado = reactive({
  contato: false,
  email: false,
  confirmarSenha: false,
  senha: false,
})
const entrou = ref(false)

const fotoPreview = ref<string | null>(null)
const modalCropAberto = ref(false)
const imagemBruta = ref<string | null>(null)
const inputFotoRef = ref<HTMLInputElement | null>(null)

const requisitos = computed(() => verificarRequisitosSenha(form.senha))
const senhaForte = computed(() => senhaEhForte(requisitos.value))

const mostrarRequisitos = computed(
  () => (tocado.senha || enviado.value) && !!form.senha && !senhaForte.value,
)

const senhasErro = computed(
  () =>
    (enviado.value || tocado.confirmarSenha) &&
    !!form.confirmarSenha &&
    form.senha !== form.confirmarSenha,
)

function onAnimacaoEntrar() {
  entrou.value = true
}

function validar() {
  return (
    form.nome &&
    form.email &&
    emailValido(form.email) &&
    form.senha &&
    senhaForte.value &&
    form.confirmarSenha &&
    form.senha === form.confirmarSenha &&
    contatoValido(form.contato) &&
    (form.foto !== null || !!props.fotoB64)
  )
}

function handleProximo() {
  enviado.value = true
  if (!validar()) {
    agitando.value = true
    setTimeout(() => (agitando.value = false), 500)
    return
  }
  emit('proximo', { ...form })
}

function aplicarMascara(
  input: HTMLInputElement,
  formatar: (digits: string) => string,
  setter: (v: string) => void,
) {
  const cursorAntes = input.selectionStart ?? 0
  const digitosAntes = input.value.slice(0, cursorAntes).replace(/\D/g, '').length

  const digits = input.value.replace(/\D/g, '')
  const formatado = formatar(digits)
  setter(formatado)

  nextTick(() => {
    let digitosContados = 0
    let novoCursor = 0
    for (let i = 0; i < formatado.length; i++) {
      const char = formatado[i] ?? ''
      if (/\d/.test(char)) digitosContados++
      if (digitosContados === digitosAntes) {
        novoCursor = i + 1
        break
      }
      novoCursor = i + 1
    }
    input.setSelectionRange(novoCursor, novoCursor)
  })
}

function formatarTelefone(digits: string): string {
  const d = digits.slice(0, 11)
  if (d.length > 7) return d.replace(/^(\d{2})(\d{5})(\d{1,4})$/, '($1) $2-$3')
  if (d.length > 2) return d.replace(/^(\d{2})(\d+)$/, '($1) $2')
  return d
}

function mascaraContato(e: Event) {
  aplicarMascara(e.target as HTMLInputElement, formatarTelefone, (v) => {
    form.contato = v
  })
}

function emailValido(email: string): boolean {
  return email.includes('@') && email.includes('.')
}

function contatoValido(tel: string): boolean {
  const d = tel.replace(/\D/g, '')
  return d.length === 10 || d.length === 11
}

function liberarObjectURL(url: string | null) {
  if (url) URL.revokeObjectURL(url)
}

function handleFoto(e: Event) {
  const input = e.target as HTMLInputElement
  const arquivo = input.files?.[0]
  if (!arquivo) return

  input.value = ''

  liberarObjectURL(imagemBruta.value)
  imagemBruta.value = URL.createObjectURL(arquivo)
  modalCropAberto.value = true
}

function onCropConfirmado(file: File) {
  form.foto = file

  liberarObjectURL(fotoPreview.value)
  fotoPreview.value = URL.createObjectURL(file)

  modalCropAberto.value = false
  liberarObjectURL(imagemBruta.value)
  imagemBruta.value = null
}

function onCropFechado() {
  modalCropAberto.value = false
  liberarObjectURL(imagemBruta.value)
  imagemBruta.value = null
}

function abrirSeletorFoto() {
  inputFotoRef.value?.click()
}

function removerFoto() {
  form.foto = null
  liberarObjectURL(fotoPreview.value)
  fotoPreview.value = null
}

watch(
  () => props.fotoB64,
  (b64) => {
    if (b64 && !fotoPreview.value) {
      fotoPreview.value = b64
    }
  },
  { immediate: true },
)

watch(
  () => props.dados.foto,
  (foto) => {
    if (foto instanceof File && !fotoPreview.value) {
      liberarObjectURL(fotoPreview.value)
      fotoPreview.value = URL.createObjectURL(foto)
    }
  },
  { immediate: true },
)

watch(form, (v) => emit('atualizar', { ...v }), { deep: true })

onUnmounted(() => {
  liberarObjectURL(fotoPreview.value)
  liberarObjectURL(imagemBruta.value)
})
</script>

<template>
  <form
    @submit.prevent="handleProximo"
    class="step-form"
    :class="{
      'step-form-entrar': !entrou,
      'form-agitando': agitando,
    }"
    @animationend="onAnimacaoEntrar"
    novalidate
  >
    <div class="form-grupo">
      <label class="form-rotulo">Foto de perfil</label>

      <div class="foto-area">
        <div class="foto-upload" :class="{ 'foto-erro': enviado && !form.foto && !props.fotoB64 }">
          <template v-if="fotoPreview">
            <img :src="fotoPreview" alt="Foto de perfil" class="foto-preview" />
            <div class="foto-overlay" @click="removerFoto" title="Remover foto">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path
                  d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </div>
          </template>
          <template v-else>
            <div class="foto-label" @click="abrirSeletorFoto">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path
                  d="M21 15V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
              <span>Enviar foto</span>
            </div>
          </template>
        </div>

        <div class="foto-info">
          <p class="foto-info-titulo">
            {{ fotoPreview ? 'Foto adicionada' : 'Nenhuma foto escolhida' }}
          </p>
          <p class="foto-info-descricao">
            {{
              fotoPreview
                ? 'Passe o mouse sobre o avatar para remover.'
                : 'JPG, PNG ou WEBP. Você poderá recortar após o upload.'
            }}
          </p>

          <button
            v-if="!fotoPreview"
            type="button"
            class="btn-trocar-foto"
            @click="abrirSeletorFoto"
          >
            Escolher arquivo
          </button>
          <button v-else type="button" class="btn-trocar-foto" @click="abrirSeletorFoto">
            Trocar foto
          </button>
        </div>
      </div>

      <p v-if="enviado && !form.foto && !props.fotoB64" class="erro-texto">Campo obrigatório</p>
    </div>

    <input
      ref="inputFotoRef"
      type="file"
      accept="image/*"
      class="foto-input-hidden"
      @change="handleFoto"
    />

    <ModalRecortarFoto
      :aberto="modalCropAberto"
      :imagemSrc="imagemBruta"
      @fechar="onCropFechado"
      @confirmar="onCropConfirmado"
    />

    <div class="form-grupo">
      <label class="form-rotulo">Nome completo</label>
      <input
        v-model="form.nome"
        type="text"
        class="form-input"
        :class="{ 'input-erro': enviado && !form.nome }"
        placeholder="João da Silva"
        autocomplete="name"
      />
      <p v-if="enviado && !form.nome" class="erro-texto">Campo obrigatório</p>
    </div>

    <div class="form-grupo">
      <label class="form-rotulo">Email</label>
      <input
        v-model="form.email"
        @blur="tocado.email = true"
        type="email"
        class="form-input"
        :class="{
          'input-erro':
            (enviado && !form.email) || (tocado.email && form.email && !emailValido(form.email)),
        }"
        placeholder="seu@email.com"
        autocomplete="email"
      />
      <p v-if="enviado && !form.email" class="erro-texto">Campo obrigatório</p>
      <p v-else-if="tocado.email && form.email && !emailValido(form.email)" class="erro-texto">
        Email inválido
      </p>
    </div>

    <div class="form-grupo">
      <label class="form-rotulo">Telefone</label>
      <input
        :value="form.contato"
        @input="mascaraContato"
        @blur="tocado.contato = true"
        @keypress="(e) => !/\d/.test(e.key) && e.preventDefault()"
        type="tel"
        class="form-input"
        :class="{
          'input-erro':
            (enviado && !form.contato) ||
            (tocado.contato && form.contato && !contatoValido(form.contato)),
        }"
        placeholder="(00) 00000-0000"
        autocomplete="tel"
        maxlength="15"
      />
      <p v-if="enviado && !form.contato" class="erro-texto">Campo obrigatório</p>
      <p
        v-else-if="tocado.contato && form.contato && !contatoValido(form.contato)"
        class="erro-texto"
      >
        Telefone inválido
      </p>
    </div>

    <div class="form-grupo">
      <label class="form-rotulo">Senha</label>
      <CampoSenha
        v-model="form.senha"
        autocomplete="new-password"
        :erro="(enviado && !form.senha) || (enviado && !!form.senha && !senhaForte)"
        @blur="tocado.senha = true"
      />
      <p v-if="enviado && !form.senha" class="erro-texto">Campo obrigatório</p>
      <RequisitosSenha :visivel="mostrarRequisitos" :requisitos="requisitos" />
    </div>

    <div class="form-grupo">
      <label class="form-rotulo">Confirmar senha</label>
      <CampoSenha
        v-model="form.confirmarSenha"
        autocomplete="new-password"
        :erro="senhasErro || (enviado && !form.confirmarSenha)"
        @blur="tocado.confirmarSenha = true"
      />
      <p v-if="senhasErro" class="erro-texto">As senhas não coincidem</p>
      <p v-else-if="enviado && !form.confirmarSenha" class="erro-texto">Campo obrigatório</p>
    </div>

    <div class="form-acoes">
      <button type="submit" class="btn-primario btn-bloco">Próximo</button>
    </div>
  </form>
</template>

<style scoped>
.step-form {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.step-form-entrar {
  animation: form-entrar 0.3s ease;
}

@keyframes form-entrar {
  from {
    opacity: 0;
    transform: translateY(10px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.foto-area {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.foto-upload {
  position: relative;
  width: 80px;
  min-width: 80px;
  height: 80px;
  border-radius: 50%;
  border: 2px dashed var(--color-neutral-light-medium);
  background: var(--color-neutral-light-lightest);
  transition: border-color 0.22s ease;
  overflow: hidden;
}

.foto-erro {
  border-color: var(--color-error-medium) !important;
  box-shadow: 0 0 0 3px rgba(255, 97, 109, 0.12);
}

.foto-label {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.3rem;
  width: 100%;
  height: 100%;
  cursor: pointer;
  color: var(--color-neutral-light-dark);
  font-size: 0.65rem;
  font-weight: 600;
  transition: color 0.2s ease;
}

.foto-label:hover {
  color: var(--color-primary-medium);
}

.foto-input-hidden {
  display: none;
}

.foto-preview {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.foto-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: white;
  border-radius: 50%;
  transition: background 0.22s ease;
}

.foto-overlay:hover {
  background: rgba(0, 0, 0, 0.52);
}

.foto-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.foto-info-titulo {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--color-neutral-dark);
}

.foto-info-descricao {
  font-size: 0.72rem;
  color: var(--color-neutral-medium);
  line-height: 1.4;
}

.btn-trocar-foto {
  margin-top: 0.2rem;
  background: none;
  border: 1.5px solid var(--color-neutral-light-medium);
  border-radius: 8px;
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--color-neutral-dark);
  padding: 0.3rem 0.65rem;
  cursor: pointer;
  transition:
    border-color 0.2s ease,
    color 0.2s ease;
  width: fit-content;
}

.btn-trocar-foto:hover {
  border-color: var(--color-primary-medium);
  color: var(--color-primary-medium);
}

@media (min-width: 768px) {
  .step-form {
    gap: 1rem;
  }
}
</style>
