<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import LayoutLogado from '@/components/layout/LayoutLogado.vue'
import PaginaInterna from '@/components/comum/PaginaInterna.vue'
import CampoSenha from '@/components/comum/CampoSenha.vue'
import RequisitosSenha from '@/components/comum/RequisitosSenha.vue'
import ModalConfirmacao from '@/components/comum/ModalConfirmacao.vue'
import ModalRecortarFoto from '@/components/cadastro/ModalRecortarFoto.vue'
import ModalVerificarCodigo from '@/components/recuperar-senha/ModalVerificarCodigo.vue'
import {
  alterarMinhaSenha,
  atualizarDadosPessoais,
  atualizarEmail,
  atualizarFoto,
  confirmarEmail,
  enviarCodigoVerificacaoEmail,
  excluirConta,
} from '@/services/perfil'
import { useAuthStore } from '@/stores/auth'
import { useAvisosStore } from '@/stores/avisos'
import { fotoOuAvatar } from '@/utils/avatar'
import { errosDeCampo, mensagemDeErro } from '@/utils/erros'
import { formatarMesAno } from '@/utils/datas'
import { formatarTelefone } from '@/utils/formatos'
import { senhaEhForte, verificarRequisitosSenha } from '@/utils/senha'

const router = useRouter()
const authStore = useAuthStore()
const avisos = useAvisosStore()

const SECOES = [
  {
    id: 'dados',
    rotulo: 'Dados pessoais',
    icone: 'M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z',
  },
  {
    id: 'email',
    rotulo: 'E-mail',
    icone: 'M4 4h16a2 2 0 012 2v12a2 2 0 01-2 2H4a2 2 0 01-2-2V6a2 2 0 012-2zM22 6l-10 7L2 6',
  },
  {
    id: 'senha',
    rotulo: 'Senha',
    icone:
      'M5 11h14a2 2 0 012 2v7a2 2 0 01-2 2H5a2 2 0 01-2-2v-7a2 2 0 012-2zM7 11V7a5 5 0 0110 0v4',
  },
  {
    id: 'conta',
    rotulo: 'Conta',
    icone: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  },
]

const secaoAtiva = ref('dados')
let observador: IntersectionObserver | null = null

function irParaSecao(id: string) {
  secaoAtiva.value = id
  const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  document.getElementById(id)?.scrollIntoView({ behavior: reduzir ? 'auto' : 'smooth' })
}

onMounted(() => {
  observador = new IntersectionObserver(
    (entradas) => {
      const visivel = entradas
        .filter((entrada) => entrada.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
      if (visivel) secaoAtiva.value = visivel.target.id
    },
    { rootMargin: '-20% 0px -60% 0px' },
  )
  SECOES.forEach((secao) => {
    const elemento = document.getElementById(secao.id)
    if (elemento) observador?.observe(elemento)
  })
})

onBeforeUnmount(() => observador?.disconnect())

const apiSimulada = import.meta.env.VITE_API_SIMULADA === 'true'

const usuario = computed(() => authStore.user)
const foto = computed(() => fotoOuAvatar(usuario.value?.foto, usuario.value?.nome ?? 'Usuário'))

const dados = reactive({
  nome: usuario.value?.nome ?? '',
  contato: formatarTelefone(usuario.value?.contato),
})
const errosDados = ref<Record<string, string>>({})
const salvandoDados = ref(false)

const dadosAlterados = computed(
  () =>
    dados.nome.trim() !== (usuario.value?.nome ?? '') ||
    dados.contato.replace(/\D/g, '') !== (usuario.value?.contato ?? '').replace(/\D/g, ''),
)

watch(usuario, (atual) => {
  if (!atual || dadosAlterados.value) return
  dados.nome = atual.nome
  dados.contato = formatarTelefone(atual.contato)
})

function aoDigitarTelefone(evento: Event) {
  const input = evento.target as HTMLInputElement
  dados.contato = formatarTelefone(input.value)
  input.value = dados.contato
}

async function salvarDados() {
  errosDados.value = {}
  salvandoDados.value = true
  try {
    const atualizado = await atualizarDadosPessoais(
      dados.nome.trim(),
      dados.contato.replace(/\D/g, ''),
    )
    authStore.definirUsuario(atualizado)
    avisos.sucesso('Dados pessoais atualizados.')
  } catch (erro) {
    errosDados.value = errosDeCampo(erro)
    if (!Object.keys(errosDados.value).length) avisos.erro(mensagemDeErro(erro))
  } finally {
    salvandoDados.value = false
  }
}

const inputFoto = ref<HTMLInputElement | null>(null)
const imagemBruta = ref<string | null>(null)
const recorteAberto = ref(false)
const enviandoFoto = ref(false)

function escolherFoto(evento: Event) {
  const input = evento.target as HTMLInputElement
  const arquivo = input.files?.[0]
  input.value = ''
  if (!arquivo) return
  if (!arquivo.type.startsWith('image/')) {
    avisos.erro('Escolha um arquivo de imagem.')
    return
  }
  if (imagemBruta.value) URL.revokeObjectURL(imagemBruta.value)
  imagemBruta.value = URL.createObjectURL(arquivo)
  recorteAberto.value = true
}

async function salvarFoto(arquivo: File) {
  recorteAberto.value = false
  enviandoFoto.value = true
  try {
    authStore.definirUsuario(await atualizarFoto(arquivo))
    avisos.sucesso('Foto de perfil atualizada.')
  } catch (erro) {
    avisos.erro(mensagemDeErro(erro, 'Não foi possível atualizar a foto.'))
  } finally {
    enviandoFoto.value = false
  }
}

const novoEmail = ref('')
const erroEmail = ref('')
const salvandoEmail = ref(false)
const verificacaoAberta = ref(false)
const verificando = ref(false)
const modalCodigo = ref<InstanceType<typeof ModalVerificarCodigo> | null>(null)

async function trocarEmail() {
  erroEmail.value = ''
  salvandoEmail.value = true
  try {
    authStore.definirUsuario(await atualizarEmail(novoEmail.value.trim()))
    novoEmail.value = ''
    avisos.sucesso('E-mail alterado. Confirme o novo endereço para manter a conta segura.')
    await iniciarVerificacao()
  } catch (erro) {
    erroEmail.value = errosDeCampo(erro).email ?? mensagemDeErro(erro)
  } finally {
    salvandoEmail.value = false
  }
}

async function iniciarVerificacao() {
  try {
    await enviarCodigoVerificacaoEmail()
    verificacaoAberta.value = true
    if (apiSimulada) avisos.info('Ambiente de demonstração: use o código 12345678.')
  } catch (erro) {
    avisos.erro(mensagemDeErro(erro, 'Não foi possível enviar o código.'))
  }
}

async function reenviarCodigo() {
  try {
    await enviarCodigoVerificacaoEmail()
    modalCodigo.value?.limparEstado()
    modalCodigo.value?.toastReenviado('Enviamos um novo código para o seu e-mail.')
  } catch {
    modalCodigo.value?.toastErro('Não foi possível reenviar o código.')
  }
}

async function confirmarCodigo(codigo: string) {
  verificando.value = true
  try {
    authStore.definirUsuario(await confirmarEmail(codigo))
    modalCodigo.value?.toastSucesso('E-mail confirmado!')
    setTimeout(() => (verificacaoAberta.value = false), 900)
  } catch (erro) {
    modalCodigo.value?.toastErro(mensagemDeErro(erro, 'Código inválido. Tente novamente.'))
  } finally {
    verificando.value = false
  }
}

const senhas = reactive({ atual: '', nova: '', confirmacao: '' })
const errosSenha = ref<Record<string, string>>({})
const salvandoSenha = ref(false)
const requisitos = computed(() => verificarRequisitosSenha(senhas.nova))

const senhaValida = computed(
  () => !!senhas.atual && senhaEhForte(requisitos.value) && senhas.nova === senhas.confirmacao,
)

async function salvarSenha() {
  errosSenha.value = {}
  if (senhas.nova !== senhas.confirmacao) {
    errosSenha.value = { confirmacao: 'As senhas não coincidem.' }
    return
  }
  salvandoSenha.value = true
  try {
    await alterarMinhaSenha(senhas.atual, senhas.nova)
    senhas.atual = ''
    senhas.nova = ''
    senhas.confirmacao = ''
    avisos.sucesso('Senha alterada com sucesso.')
  } catch (erro) {
    errosSenha.value = errosDeCampo(erro)
    if (!Object.keys(errosSenha.value).length) avisos.erro(mensagemDeErro(erro))
  } finally {
    salvandoSenha.value = false
  }
}

const exclusaoAberta = ref(false)
const senhaExclusao = ref('')
const erroExclusao = ref('')
const excluindo = ref(false)

watch(exclusaoAberta, (aberta) => {
  if (!aberta) {
    senhaExclusao.value = ''
    erroExclusao.value = ''
  }
})

async function confirmarExclusao() {
  if (!senhaExclusao.value) {
    erroExclusao.value = 'Digite sua senha para confirmar.'
    return
  }
  excluindo.value = true
  try {
    await excluirConta(senhaExclusao.value)
    exclusaoAberta.value = false
    authStore.clearAuth()
    avisos.info('Sua conta foi excluída. Sentiremos sua falta!')
    router.push({ name: 'pagina-inicial' })
  } catch (erro) {
    erroExclusao.value = errosDeCampo(erro).senha ?? mensagemDeErro(erro)
  } finally {
    excluindo.value = false
  }
}

const restaurarAberto = ref(false)

async function restaurarDemonstracao() {
  const { restaurarBanco } = await import('@/mocks/api/banco')
  restaurarBanco()
  restaurarAberto.value = false
  authStore.clearAuth()
  router.push({ name: 'entrar' })
  avisos.info('Dados de demonstração restaurados. Entre novamente.')
}
</script>

<template>
  <LayoutLogado>
    <PaginaInterna
      titulo="Configurações"
      sobretitulo="Sua conta"
      subtitulo="Gerencie seus dados, e-mail de acesso e segurança."
    >
      <div class="config">
        <nav class="config__menu" aria-label="Seções das configurações">
          <a
            v-for="secao in SECOES"
            :key="secao.id"
            :href="`#${secao.id}`"
            :class="{ 'config__menu-ativo': secaoAtiva === secao.id }"
            :aria-current="secaoAtiva === secao.id ? 'location' : undefined"
            @click.prevent="irParaSecao(secao.id)"
          >
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                :d="secao.icone"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
            {{ secao.rotulo }}
          </a>
        </nav>

        <div class="config__secoes">
          <section id="dados" class="cartao">
            <header class="cartao__cabecalho">
              <h2>Dados pessoais</h2>
              <p>Essas informações aparecem para quem negocia com você.</p>
            </header>

            <div class="foto">
              <div class="foto__imagem" :class="{ 'foto__imagem--carregando': enviandoFoto }">
                <img :src="foto" :alt="`Foto de ${usuario?.nome}`" />
              </div>
              <div class="foto__textos">
                <strong>Foto de perfil</strong>
                <span>JPG, PNG ou WEBP. Você poderá recortar antes de salvar.</span>
                <button
                  type="button"
                  class="btn-secundario foto__botao"
                  :disabled="enviandoFoto"
                  @click="inputFoto?.click()"
                >
                  {{ enviandoFoto ? 'Enviando…' : 'Trocar foto' }}
                </button>
                <input
                  ref="inputFoto"
                  type="file"
                  accept="image/*"
                  class="foto__input"
                  @change="escolherFoto"
                />
              </div>
            </div>

            <form class="formulario" novalidate @submit.prevent="salvarDados">
              <div class="formulario__linha">
                <div class="form-grupo">
                  <label class="form-rotulo" for="config-nome">Nome completo</label>
                  <input
                    id="config-nome"
                    v-model="dados.nome"
                    type="text"
                    class="form-input"
                    :class="{ 'input-erro': errosDados.nome }"
                    autocomplete="name"
                  />
                  <p v-if="errosDados.nome" class="erro-texto">{{ errosDados.nome }}</p>
                </div>
                <div class="form-grupo">
                  <label class="form-rotulo" for="config-contato">Telefone (WhatsApp)</label>
                  <input
                    id="config-contato"
                    :value="dados.contato"
                    type="tel"
                    inputmode="numeric"
                    class="form-input"
                    :class="{ 'input-erro': errosDados.contato }"
                    placeholder="(82) 99999-9999"
                    autocomplete="tel"
                    @input="aoDigitarTelefone"
                  />
                  <p v-if="errosDados.contato" class="erro-texto">{{ errosDados.contato }}</p>
                </div>
              </div>
              <div class="formulario__acoes">
                <span v-if="usuario?.criado_em" class="formulario__nota">
                  Membro desde {{ formatarMesAno(usuario.criado_em).toLowerCase() }}
                </span>
                <button
                  type="submit"
                  class="btn-primario"
                  :disabled="!dadosAlterados || salvandoDados"
                >
                  {{ salvandoDados ? 'Salvando…' : 'Salvar alterações' }}
                </button>
              </div>
            </form>
          </section>

          <section id="email" class="cartao">
            <header class="cartao__cabecalho">
              <h2>E-mail</h2>
              <p>Usado para entrar na plataforma e recuperar sua senha.</p>
            </header>

            <div class="email-atual">
              <div>
                <span>E-mail atual</span>
                <strong>{{ usuario?.email }}</strong>
              </div>
              <span v-if="usuario?.email_verificado" class="selo selo--ok">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M20 6L9 17l-5-5"
                    stroke="currentColor"
                    stroke-width="3"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
                Verificado
              </span>
              <button v-else type="button" class="selo selo--pendente" @click="iniciarVerificacao">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M12 9v4M12 17h.01M10.3 3.9L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
                Verificar e-mail agora
              </button>
            </div>

            <form class="formulario" novalidate @submit.prevent="trocarEmail">
              <div class="form-grupo">
                <label class="form-rotulo" for="config-email">Novo e-mail</label>
                <input
                  id="config-email"
                  v-model="novoEmail"
                  type="email"
                  class="form-input"
                  :class="{ 'input-erro': erroEmail }"
                  placeholder="seuemail@exemplo.com"
                  autocomplete="email"
                />
                <p v-if="erroEmail" class="erro-texto">{{ erroEmail }}</p>
              </div>
              <div class="formulario__acoes">
                <span class="formulario__nota">
                  Enviaremos um código de confirmação para o novo endereço.
                </span>
                <button
                  type="submit"
                  class="btn-primario"
                  :disabled="!novoEmail.trim() || salvandoEmail"
                >
                  {{ salvandoEmail ? 'Alterando…' : 'Alterar e-mail' }}
                </button>
              </div>
            </form>
          </section>

          <section id="senha" class="cartao">
            <header class="cartao__cabecalho">
              <h2>Senha</h2>
              <p>Use uma senha forte que você não usa em outros sites.</p>
            </header>

            <form class="formulario" novalidate @submit.prevent="salvarSenha">
              <div class="form-grupo">
                <span class="form-rotulo">Senha atual</span>
                <CampoSenha
                  v-model="senhas.atual"
                  :erro="!!errosSenha.senha_atual"
                  autocomplete="current-password"
                />
                <p v-if="errosSenha.senha_atual" class="erro-texto">{{ errosSenha.senha_atual }}</p>
              </div>

              <div class="formulario__linha">
                <div class="form-grupo">
                  <span class="form-rotulo">Nova senha</span>
                  <CampoSenha
                    v-model="senhas.nova"
                    :erro="!!errosSenha.senha"
                    autocomplete="new-password"
                  />
                  <p v-if="errosSenha.senha" class="erro-texto">{{ errosSenha.senha }}</p>
                </div>
                <div class="form-grupo">
                  <span class="form-rotulo">Confirme a nova senha</span>
                  <CampoSenha
                    v-model="senhas.confirmacao"
                    :erro="!!errosSenha.confirmacao"
                    autocomplete="new-password"
                  />
                  <p v-if="errosSenha.confirmacao" class="erro-texto">
                    {{ errosSenha.confirmacao }}
                  </p>
                </div>
              </div>

              <RequisitosSenha :visivel="!!senhas.nova" :requisitos="requisitos" />

              <div class="formulario__acoes">
                <RouterLink :to="{ name: 'ajuda' }" class="formulario__link">
                  Precisa de ajuda com o acesso?
                </RouterLink>
                <button
                  type="submit"
                  class="btn-primario"
                  :disabled="!senhaValida || salvandoSenha"
                >
                  {{ salvandoSenha ? 'Salvando…' : 'Alterar senha' }}
                </button>
              </div>
            </form>
          </section>

          <section id="conta" class="cartao cartao--perigo">
            <header class="cartao__cabecalho">
              <h2>Conta</h2>
              <p>Ações permanentes sobre a sua conta.</p>
            </header>

            <div v-if="apiSimulada" class="linha-acao">
              <div>
                <strong>Restaurar dados de demonstração</strong>
                <span>
                  Volta usuários, solicitações e avaliações de exemplo ao estado inicial.
                </span>
              </div>
              <button type="button" class="btn-secundario" @click="restaurarAberto = true">
                Restaurar
              </button>
            </div>

            <div class="linha-acao">
              <div>
                <strong>Excluir minha conta</strong>
                <span>
                  Remove seu perfil, solicitações em aberto e portfólio. Não é possível desfazer.
                </span>
              </div>
              <button type="button" class="botao-perigo" @click="exclusaoAberta = true">
                Excluir conta
              </button>
            </div>
          </section>
        </div>
      </div>
    </PaginaInterna>

    <ModalRecortarFoto
      :aberto="recorteAberto"
      :imagem-src="imagemBruta"
      @fechar="recorteAberto = false"
      @confirmar="salvarFoto"
    />

    <ModalVerificarCodigo
      ref="modalCodigo"
      :aberto="verificacaoAberta"
      :email="usuario?.email ?? ''"
      :carregando="verificando"
      @fechar="verificacaoAberta = false"
      @confirmar="confirmarCodigo"
      @reenviar="reenviarCodigo"
    />

    <ModalConfirmacao
      :aberto="exclusaoAberta"
      titulo="Excluir sua conta?"
      texto="Essa ação é permanente. Digite sua senha para confirmar."
      confirmar-texto="Excluir definitivamente"
      cancelar-texto="Manter conta"
      perigo
      :carregando="excluindo"
      @fechar="exclusaoAberta = false"
      @confirmar="confirmarExclusao"
    >
      <div class="form-grupo">
        <span class="form-rotulo">Sua senha</span>
        <CampoSenha
          v-model="senhaExclusao"
          :erro="!!erroExclusao"
          autocomplete="current-password"
        />
        <p v-if="erroExclusao" class="erro-texto">{{ erroExclusao }}</p>
      </div>
    </ModalConfirmacao>

    <ModalConfirmacao
      :aberto="restaurarAberto"
      titulo="Restaurar dados de demonstração?"
      texto="Tudo o que foi criado neste navegador será apagado e você precisará entrar de novo."
      confirmar-texto="Restaurar dados"
      @fechar="restaurarAberto = false"
      @confirmar="restaurarDemonstracao"
    />
  </LayoutLogado>
</template>

<style scoped>
.config {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.config__menu {
  display: flex;
  gap: 0.5rem;
  overflow-x: auto;
  scrollbar-width: none;
}

.config__menu a {
  position: relative;
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: 0.55rem;
  padding: 0.6rem 1rem;
  border: 1px solid var(--color-neutral-light-light);
  border-radius: 0.75rem;
  background: var(--color-neutral-light-white);
  color: var(--color-neutral-light);
  font-size: 0.85rem;
  font-weight: 600;
  text-decoration: none;
  transition:
    background 0.2s ease,
    border-color 0.2s ease,
    color 0.2s ease;
}

.config__menu svg {
  width: 1rem;
  height: 1rem;
  flex-shrink: 0;
}

.config__menu a:hover {
  border-color: color-mix(in srgb, var(--color-primary-lightest) 60%, white);
  color: var(--color-primary-dark);
}

.config__menu a:focus-visible {
  outline: none;
  box-shadow: var(--anel-foco);
}

.config__menu a.config__menu-ativo {
  border-color: transparent;
  background: var(--color-primary-medium);
  color: var(--color-neutral-light-white);
  box-shadow: 0 0.6rem 1.2rem rgba(62, 58, 168, 0.22);
}

.config__secoes {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  min-width: 0;
}

.cartao {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  padding: 1.5rem 1.25rem;
  border: 1px solid rgba(201, 211, 227, 0.6);
  border-radius: 1.1rem;
  background: var(--color-neutral-light-white);
  box-shadow: 0 0.5rem 1.5rem rgba(22, 29, 39, 0.04);
  scroll-margin-top: 10rem;
}

.cartao--perigo {
  border-color: color-mix(in srgb, var(--color-error-medium) 30%, white);
}

.cartao__cabecalho h2 {
  font-size: 1.15rem;
  font-weight: 600;
  color: var(--color-neutral-dark);
}

.cartao__cabecalho p {
  font-size: 0.84rem;
  color: var(--color-neutral-lightest);
}

.foto {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1.25rem;
}

.foto__imagem {
  position: relative;
  flex-shrink: 0;
  width: 6rem;
  height: 6rem;
  padding: 3px;
  border: 2.5px solid var(--color-primary-medium);
  border-radius: 50%;
}

.foto__imagem img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
}

.foto__imagem--carregando::after {
  content: '';
  position: absolute;
  inset: -2.5px;
  border: 2.5px solid transparent;
  border-top-color: var(--color-secondary-medium);
  border-radius: 50%;
  animation: girar 0.8s linear infinite;
}

.foto__textos {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.2rem;
}

.foto__textos strong {
  font-size: 0.92rem;
  color: var(--color-neutral-dark);
}

.foto__textos span {
  font-size: 0.78rem;
  color: var(--color-neutral-lightest);
}

.foto__botao {
  height: 38px;
  margin-top: 0.5rem;
  font-size: 0.8rem;
}

.foto__input {
  display: none;
}

.formulario {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.formulario__linha {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
  gap: 1rem;
}

.formulario__acoes {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding-top: 0.5rem;
}

.formulario__nota {
  font-size: 0.78rem;
  color: var(--color-neutral-lightest);
}

.formulario__link {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--color-primary-medium);
}

.formulario__acoes .btn-primario {
  min-width: 11rem;
}

.email-atual {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 1rem 1.1rem;
  border-radius: 0.85rem;
  background: var(--color-neutral-light-lightest);
}

.email-atual div {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.email-atual span {
  font-size: 0.72rem;
  color: var(--color-neutral-lightest);
}

.email-atual strong {
  overflow-wrap: anywhere;
  font-size: 0.95rem;
  color: var(--color-neutral-dark);
}

.selo {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.3rem 0.75rem;
  border: none;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 700;
}

.email-atual .selo--ok {
  background: var(--color-success-light);
  color: var(--color-success-dark);
}

.selo--pendente {
  gap: 0.45rem;
  padding: 0.5rem 0.95rem;
  border: 1px solid color-mix(in srgb, var(--color-warning-medium) 55%, white);
  border-radius: 0.7rem;
  background: color-mix(in srgb, var(--color-warning-light) 40%, white);
  color: #94590a;
  font-family: inherit;
  font-size: 0.8rem;
  cursor: pointer;
  transition:
    background 0.2s ease,
    transform 0.2s ease;
}

.selo--pendente:hover {
  background: color-mix(in srgb, var(--color-warning-light) 65%, white);
  transform: translateY(-1px);
}

.selo--pendente:focus-visible {
  outline: none;
  box-shadow: 0 0 0 3px rgba(248, 186, 79, 0.35);
}

.linha-acao {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem 0;
  border-top: 1px solid var(--color-neutral-light-light);
}

.linha-acao div {
  display: flex;
  flex-direction: column;
  max-width: 34rem;
}

.linha-acao strong {
  font-size: 0.92rem;
  color: var(--color-neutral-dark);
}

.linha-acao span {
  font-size: 0.8rem;
  line-height: 1.5;
  color: var(--color-neutral-lightest);
}

.botao-perigo {
  height: 44px;
  padding: 0 1.25rem;
  border: 1.5px solid var(--color-error-dark);
  border-radius: var(--raio-botao);
  background: transparent;
  color: var(--color-error-dark);
  font-size: 0.88rem;
  font-weight: 700;
  cursor: pointer;
  transition:
    background 0.2s ease,
    color 0.2s ease,
    transform 0.2s ease;
}

.botao-perigo:hover {
  background: var(--color-error-dark);
  color: var(--color-neutral-light-white);
  transform: translateY(-2px);
}

@media (min-width: 1024px) {
  .config {
    display: grid;
    grid-template-columns: 14rem minmax(0, 1fr);
    align-items: start;
    gap: 2rem;
  }

  .config__menu {
    position: sticky;
    top: 1.5rem;
    flex-direction: column;
    gap: 0.25rem;
    padding: 0.5rem;
    border: 1px solid var(--color-neutral-light-light);
    border-radius: var(--raio-cartao);
    background: var(--color-neutral-light-white);
    box-shadow: 0 0.5rem 1.5rem rgba(22, 29, 39, 0.04);
  }

  .config__menu a {
    padding: 0.75rem 0.9rem;
    border-color: transparent;
    background: transparent;
  }

  .config__menu a:hover {
    border-color: transparent;
    background: var(--color-neutral-light-lightest);
  }

  .config__menu a.config__menu-ativo,
  .config__menu a.config__menu-ativo:hover {
    background: var(--color-primary-medium);
    color: var(--color-neutral-light-white);
  }

  .cartao {
    padding: 1.75rem 2rem;
    scroll-margin-top: 1.5rem;
  }
}
</style>
