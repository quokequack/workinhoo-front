<script setup lang="ts">
import { reactive, ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import LayoutAutenticacao from '@/components/autenticacao/LayoutAutenticacao.vue'
import CampoSenha from '@/components/comum/CampoSenha.vue'
import ilustracaoEntrar from '@/assets/images/ilustracoes/entrar.svg'
import { isAxiosError } from 'axios'
import { entrar } from '@/services/autenticacao'

const router = useRouter()
const route = useRoute()
const apiSimulada = import.meta.env.VITE_API_SIMULADA === 'true'

const contasDemo = [
  {
    email: 'rafaela@workinhoo.com',
    nome: 'Rafaela Pereira',
    papel: 'Prestadora',
    descricao: 'Nutricionista e personal trainer',
  },
  {
    email: 'carla@workinhoo.com',
    nome: 'Carla Mendes',
    papel: 'Contratante',
    descricao: 'Busca e contrata serviços',
  },
] as const

function entrarComDemo(email: string) {
  form.email = email
  form.senha = 'Senha@123'
  handleEntrar()
}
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

    const destino = route.query.redirect
    if (typeof destino === 'string' && destino.startsWith('/') && !destino.startsWith('//')) {
      router.push(destino)
    } else {
      router.push({ name: 'inicio' })
    }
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

      <section v-if="apiSimulada" class="demo" aria-labelledby="demo-titulo">
        <div class="demo__cabecalho">
          <span class="demo__selo">Modo demonstração</span>
          <h2 id="demo-titulo" class="demo__titulo">Entre com uma conta de teste</h2>
        </div>
        <div class="demo__contas">
          <button
            v-for="conta in contasDemo"
            :key="conta.email"
            type="button"
            class="demo__conta"
            :disabled="carregando"
            @click="entrarComDemo(conta.email)"
          >
            <span class="demo__papel">{{ conta.papel }}</span>
            <strong class="demo__nome">{{ conta.nome }}</strong>
            <span class="demo__descricao">{{ conta.descricao }}</span>
          </button>
        </div>
        <p class="demo__dica">Senha das contas de teste: <code>Senha@123</code></p>
      </section>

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
.demo {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1rem;
  margin-bottom: 1.25rem;
  border-radius: var(--raio-cartao, 1rem);
  border: 1px dashed rgba(107, 104, 202, 0.45);
  background: linear-gradient(135deg, rgba(166, 164, 223, 0.14), rgba(245, 247, 250, 0.6));
}

.demo__cabecalho {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.demo__selo {
  align-self: flex-start;
  padding: 0.2rem 0.6rem;
  border-radius: 999px;
  background: var(--color-primary-medium);
  color: var(--color-neutral-light-white);
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.demo__titulo {
  margin: 0;
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--color-neutral-dark);
}

.demo__contas {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.6rem;
}

.demo__conta {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.15rem;
  padding: 0.75rem 0.85rem;
  border: 1px solid rgba(201, 211, 227, 0.8);
  border-radius: 0.75rem;
  background: var(--color-neutral-light-white);
  text-align: left;
  cursor: pointer;
  font: inherit;
  transition:
    transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
    border-color 220ms ease,
    box-shadow 220ms ease;
}

.demo__conta:hover:not(:disabled) {
  transform: translateY(-0.12rem);
  border-color: var(--color-primary-light);
  box-shadow: 0 0.75rem 1.5rem rgba(62, 58, 168, 0.12);
}

.demo__conta:focus-visible {
  outline: none;
  box-shadow: var(--anel-foco);
}

.demo__conta:disabled {
  opacity: 0.6;
  cursor: wait;
}

.demo__papel {
  font-size: 0.65rem;
  font-weight: 700;
  color: var(--color-primary-medium);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.demo__nome {
  font-size: 0.85rem;
  color: var(--color-neutral-dark);
}

.demo__descricao {
  font-size: 0.72rem;
  color: var(--color-neutral-medium);
}

.demo__dica {
  margin: 0;
  font-size: 0.72rem;
  color: var(--color-neutral-medium);
}

.demo__dica code {
  padding: 0.1rem 0.35rem;
  border-radius: 0.35rem;
  background: var(--color-neutral-light-white);
  color: var(--color-primary-dark);
  font-weight: 600;
}

@media (max-width: 360px) {
  .demo__contas {
    grid-template-columns: 1fr;
  }
}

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
