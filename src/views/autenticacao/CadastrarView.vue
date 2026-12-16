<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useRouter, onBeforeRouteLeave } from 'vue-router'
import LayoutAutenticacao from '@/components/autenticacao/LayoutAutenticacao.vue'
import ilustracaoCadastrar from '@/assets/images/ilustracoes/cadastrar.svg'
import IndicadorEtapas from '@/components/comum/IndicadorEtapas.vue'
import EtapaDadosPessoais from '@/components/cadastro/EtapaDadosPessoais.vue'
import EtapaServicos from '@/components/cadastro/EtapaServicos.vue'
import ModalSucesso from '@/components/comum/ModalSucesso.vue'
import { cadastrar } from '@/services/autenticacao'
import { useCatalogosCadastro } from '@/composables/useCatalogosCadastro'

interface DadosPessoais {
  nome: string
  email: string
  senha: string
  confirmarSenha: string
  contato: string
  foto: File | null
}

interface Servicos {
  is_prestador: boolean
  prestador: {
    descricao: string
    instagram: string | null
    cidade_id: number | null
    atende_cidade_toda: boolean
    latitude: number | null
    longitude: number | null
    especialidades: Record<string, string[]>
    bairros: number[]
  } | null
}

const {
  cidades,
  especialidades,
  carregandoCidades,
  carregandoEspecialidades,
  erroCidades,
  erroEspecialidades,
  carregarCidades,
  carregarEspecialidades,
  carregarCatalogos,
} = useCatalogosCadastro()

const router = useRouter()
const carregando = ref(false)
const erroGlobal = ref<string | null>(null)
const mostrarModalSucesso = ref(false)

const CHAVE_FORM = 'cadastro_form'
const CHAVE_STEP = 'cadastro_step'
const CHAVE_FOTO = 'cadastro_foto_b64'

function carregarForm() {
  try {
    const salvo = sessionStorage.getItem(CHAVE_FORM)
    if (salvo) return JSON.parse(salvo)
  } catch {}
  return null
}

function carregarFotoB64(): string | null {
  return sessionStorage.getItem(CHAVE_FOTO)
}

async function salvarFoto(file: File | null) {
  if (!file) {
    sessionStorage.removeItem(CHAVE_FOTO)
    fotoB64Restaurada.value = null
    return
  }
  const reader = new FileReader()
  reader.onload = () => {
    try {
      const b64 = reader.result as string
      sessionStorage.setItem(CHAVE_FOTO, b64)
      fotoB64Restaurada.value = b64
    } catch {}
  }
  reader.readAsDataURL(file)
}

async function b64ToFile(b64: string): Promise<File> {
  const res = await fetch(b64)
  const blob = await res.blob()
  return new File([blob], 'foto-perfil.png', { type: blob.type })
}

const formRestaurado = ref(!!sessionStorage.getItem(CHAVE_FORM))
const fotoB64Restaurada = ref<string | null>(carregarFotoB64())

const formData = ref(
  carregarForm() ?? {
    dadosPessoais: {
      nome: '',
      email: '',
      senha: '',
      confirmarSenha: '',
      contato: '',
      foto: null,
    } as DadosPessoais,
    servicos: {
      is_prestador: false,
      prestador: null,
    } as Servicos,
  },
)

const stepAtual = ref(Number(sessionStorage.getItem(CHAVE_STEP) ?? 1))

watch(
  formData,
  (dados) => {
    try {
      const paraSerializar = {
        ...dados,
        dadosPessoais: { ...dados.dadosPessoais, foto: null },
      }
      sessionStorage.setItem(CHAVE_FORM, JSON.stringify(paraSerializar))
    } catch {}
  },
  { deep: true, immediate: true },
)

watch(
  () => formData.value.dadosPessoais.foto,
  (foto) => {
    if (foto === null && fotoB64Restaurada.value) return
    salvarFoto(foto)
  },
)

watch(
  stepAtual,
  (v) => {
    sessionStorage.setItem(CHAVE_STEP, String(v))
  },
  { immediate: true },
)

function handleProximoDados(dados: DadosPessoais) {
  formData.value.dadosPessoais = dados
  stepAtual.value++
}

function limparSession() {
  sessionStorage.removeItem(CHAVE_FORM)
  sessionStorage.removeItem(CHAVE_STEP)
  sessionStorage.removeItem(CHAVE_FOTO)
}

async function handleCadastrar(servicos: Servicos) {
  formData.value.servicos = servicos
  carregando.value = true
  erroGlobal.value = null

  const { dadosPessoais } = formData.value

  if (!dadosPessoais.foto && fotoB64Restaurada.value) {
    dadosPessoais.foto = await b64ToFile(fotoB64Restaurada.value)
  }

  try {
    const formPayload = new FormData()

    formPayload.append('usuario[nome]', dadosPessoais.nome)
    formPayload.append('usuario[email]', dadosPessoais.email)
    formPayload.append('usuario[senha]', dadosPessoais.senha)
    formPayload.append('usuario[contato]', dadosPessoais.contato.replace(/\D/g, ''))
    formPayload.append('usuario[is_prestador]', servicos.is_prestador ? '1' : '0')

    if (dadosPessoais.foto) {
      formPayload.append('usuario[foto]', dadosPessoais.foto)
    }

    if (servicos.is_prestador && servicos.prestador) {
      const p = servicos.prestador

      formPayload.append('prestador[descricao]', p.descricao)
      formPayload.append('prestador[instagram]', p.instagram ?? '')
      formPayload.append('prestador[cidade_id]', String(p.cidade_id))
      formPayload.append('prestador[atende_cidade_toda]', p.atende_cidade_toda ? '1' : '0')
      if (p.latitude !== null) formPayload.append('prestador[latitude]', String(p.latitude))
      if (p.longitude !== null) formPayload.append('prestador[longitude]', String(p.longitude))
      Object.entries(p.especialidades).forEach(([id, subcats]) => {
        if (subcats.length === 0) {
          formPayload.append(`prestador[especialidades][${id}][0]`, '[]')
        } else {
          subcats.forEach((sub, i) => {
            formPayload.append(`prestador[especialidades][${id}][${i}]`, sub)
          })
        }
      })
      p.bairros.forEach((b, i) => {
        formPayload.append(`prestador[bairros][${i}]`, String(b))
      })
    }

    await cadastrar(formPayload)

    limparSession()
    mostrarModalSucesso.value = true
  } catch (err: unknown) {
    const axiosErr = err as { response?: { data?: { message?: string } } }
    erroGlobal.value = axiosErr.response?.data?.message ?? 'Erro ao cadastrar. Tente novamente.'
  } finally {
    carregando.value = false
  }
}

function irParaLogin() {
  mostrarModalSucesso.value = false
  router.push({ name: 'entrar' })
}

function voltar() {
  if (stepAtual.value > 1) stepAtual.value--
}

onMounted(carregarCatalogos)

onBeforeRouteLeave(() => limparSession())
</script>

<template>
  <LayoutAutenticacao
    titulo="Crie sua conta e comece agora no Workinhoo"
    :imagem="ilustracaoCadastrar"
    imagem-alt="Ilustração de cadastro"
    :lista="['Encontre profissionais próximos', 'Divulgue seus serviços', 'Tudo de forma simples']"
    botao-rotulo="Início"
    botao-para="/"
    convite="Já tem conta?"
    link-rotulo="Entrar"
    link-para="/entrar"
    slogan="Crie sua conta gratuitamente ✨"
  >
    <template #titulo>Crie sua conta e comece agora no <strong>Workinhoo</strong></template>

    <IndicadorEtapas
      :step-atual="stepAtual"
      :rotulos="['Dados pessoais', 'Prestação de serviços']"
    />

    <div class="form-container form-container--topo">
      <Transition name="etapa" mode="out-in">
        <EtapaDadosPessoais
          v-if="stepAtual === 1"
          :dados="formData.dadosPessoais"
          :foto-b64="fotoB64Restaurada"
          :form-restaurado="formRestaurado"
          @proximo="handleProximoDados"
          @atualizar="(d) => (formData.dadosPessoais = d)"
        />
        <EtapaServicos
          v-else-if="stepAtual === 2"
          :dados="formData.servicos"
          :carregando="carregando"
          :erro="erroGlobal"
          :cidades-disponiveis="cidades"
          :especialidades-disponiveis="especialidades"
          :carregando-cidades="carregandoCidades"
          :carregando-especialidades="carregandoEspecialidades"
          :erro-cidades="erroCidades"
          :erro-especialidades="erroEspecialidades"
          @recarregar-cidades="carregarCidades"
          @recarregar-especialidades="carregarEspecialidades"
          @cadastrar="handleCadastrar"
          @voltar="voltar"
          @atualizar="(d) => (formData.servicos = d)"
        />
      </Transition>
    </div>

    <ModalSucesso
      :aberto="mostrarModalSucesso"
      titulo="Conta criada com sucesso!"
      subtitulo="Bem-vindo! Sua conta foi criada e você já pode fazer login e começar a usar a plataforma."
      botao-texto="Fazer login"
      @confirmar="irParaLogin"
    />
  </LayoutAutenticacao>
</template>
