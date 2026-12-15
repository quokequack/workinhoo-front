<script setup lang="ts">
import { reactive, ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import LayoutAutenticacao from '@/components/autenticacao/LayoutAutenticacao.vue'
import CampoSenha from '@/components/comum/CampoSenha.vue'
import ilustracaoEntrar from '@/assets/images/ilustracoes/entrar.svg'
import { isAxiosError } from 'axios'
import { entrar } from '@/services/autenticacao'

const router = useRouter()
const authStore = useAuthStore()

const form = reactive({ email: '', senha: '' })
const enviado = ref(false)
const agitando = ref(false)
const carregando = ref(false)
const erroServidor = ref('')

const emailValido = computed(() => form.email.includes('@') && form.email.includes('.'))

const emailErro = computed(() => enviado.value && (!form.email || !emailValido.value))

function validar() {
  return emailValido.value && !!form.senha
}

async function handleEntrar() {
  enviado.value = true
  erroServidor.value = ''

  if (!validar()) {
    agitando.value = true
    setTimeout(() => (agitando.value = false), 500)
    return
  }

  carregando.value = true
  try {
    await entrar(form.email, form.senha)

    await authStore.fetchMe()

    router.push({ name: 'inicio' })
  } catch (err: unknown) {
    const status = isAxiosError(err) ? err.response?.status : undefined
    if (isAxiosError(err) && status === 422) {
      const mensagem: string | undefined = err.response?.data?.errors?.credencial?.[0]
      erroServidor.value = mensagem ?? 'Email ou senha incorretos.'
    } else if (status === 401) {
      erroServidor.value = 'Sessão expirada. Faça login novamente.'
    } else {
      erroServidor.value = 'Erro ao conectar com o servidor. Tente novamente.'
    }
    agitando.value = true
    setTimeout(() => (agitando.value = false), 500)
  } finally {
    carregando.value = false
  }
}
</script>

<template>
  <LayoutAutenticacao
    titulo="Acesse sua conta"
    subtitulo="Entre para continuar."
    :imagem="ilustracaoEntrar"
    imagem-alt="Ilustração de login"
    :lista="['Encontre profissionais próximos', 'Divulgue seus serviços', 'Tudo de forma simples']"
    botao-rotulo="Início"
    botao-para="/"
    convite="Não tem conta?"
    link-rotulo="Cadastrar"
    link-para="/cadastrar"
    slogan="Bem-vindo de volta 👋"
  >
    <div class="form-container">
      <div class="form-cabecalho">
        <h1 class="form-titulo">Acesse sua conta</h1>
      </div>

      <form
        class="form-campos"
        :class="{ 'form-agitando': agitando }"
        novalidate
        @submit.prevent="handleEntrar"
      >
        <div class="form-grupo">
          <label class="form-rotulo">Email</label>
          <input
            v-model="form.email"
            type="email"
            class="form-input"
            :class="{ 'input-erro': emailErro }"
            placeholder="seu@email.com"
            autocomplete="email"
          />
          <p v-if="enviado && !form.email" class="erro-texto">Campo obrigatório</p>
          <p v-else-if="enviado && form.email && !emailValido" class="erro-texto">Email inválido</p>
        </div>

        <div class="form-grupo">
          <label class="form-rotulo">Senha</label>
          <CampoSenha v-model="form.senha" :erro="enviado && !form.senha" />
          <p v-if="enviado && !form.senha" class="erro-texto">Campo obrigatório</p>
        </div>

        <div class="esqueceu">
          <RouterLink to="/recuperar-senha" class="esqueceu__link">Esqueceu sua senha?</RouterLink>
        </div>

        <Transition name="erro-servidor">
          <p v-if="erroServidor" class="erro-servidor-texto">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2" />
              <path
                d="M12 8v4M12 16h.01"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
              />
            </svg>
            {{ erroServidor }}
          </p>
        </Transition>

        <div class="form-acoes">
          <button type="submit" class="btn-primario btn-bloco" :disabled="carregando">
            <span v-if="!carregando">Entrar</span>
            <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" class="spinner">
              <circle
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                stroke-width="3"
                stroke-dasharray="31.4 31.4"
                stroke-linecap="round"
              />
            </svg>
          </button>
        </div>

        <div class="divisor">
          <span class="divisor-linha"></span>
          <span class="divisor-texto">ou</span>
          <span class="divisor-linha"></span>
        </div>

        <RouterLink to="/cadastrar" class="btn-secundario btn-bloco">Criar conta</RouterLink>
      </form>
    </div>
  </LayoutAutenticacao>
</template>

<style scoped>
.esqueceu {
  display: flex;
  justify-content: flex-end;
  margin-top: -0.25rem;
}

.esqueceu__link {
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--color-primary-medium);
  transition: opacity 0.2s;
}

.esqueceu__link:hover {
  opacity: 0.75;
  text-decoration: underline;
  text-underline-offset: 2px;
}

.erro-servidor-enter-active {
  transition:
    opacity 0.22s ease,
    transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.erro-servidor-leave-active {
  transition: opacity 0.15s ease;
}

.erro-servidor-enter-from {
  opacity: 0;
  transform: translateY(-6px);
}

.erro-servidor-leave-to {
  opacity: 0;
}
</style>
