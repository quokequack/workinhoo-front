<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import LayoutLogado from '@/components/layout/LayoutLogado.vue'
import PaginaInterna from '@/components/comum/PaginaInterna.vue'
import ModalSucesso from '@/components/comum/ModalSucesso.vue'
import EtapaServicos from '@/components/cadastro/EtapaServicos.vue'
import { useCatalogosCadastro } from '@/composables/useCatalogosCadastro'
import { tornarSePrestador } from '@/services/perfil'
import { useAuthStore } from '@/stores/auth'
import { mensagemDeErro } from '@/utils/erros'
import criePerfilIcon from '@/assets/icons/beneficio-perfil.svg'
import divulgueIcon from '@/assets/icons/beneficio-divulgar.svg'
import alcanceIcon from '@/assets/icons/beneficio-alcance.svg'

type DadosEtapa = InstanceType<typeof EtapaServicos>['$props']['dados']

const router = useRouter()
const authStore = useAuthStore()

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
const carregando = ref(false)
const erro = ref<string | null>(null)
const sucessoAberto = ref(false)

const dados = ref<DadosEtapa>({
  is_prestador: true,
  prestador: {
    descricao: '',
    instagram: '',
    cidade_id: null,
    atende_cidade_toda: true,
    latitude: null,
    longitude: null,
    especialidades: {},
    bairros: [],
  },
})

const BENEFICIOS = [
  {
    titulo: 'Perfil profissional',
    texto: 'Mostre especialidades, preços e trabalhos realizados.',
    icone: criePerfilIcon,
  },
  {
    titulo: 'Pedidos direto para você',
    texto: 'Receba orçamentos de clientes da sua região.',
    icone: divulgueIcon,
  },
  {
    titulo: 'Reputação que cresce',
    texto: 'Cada serviço concluído pode virar uma nova avaliação.',
    icone: alcanceIcon,
  },
]

async function ativar(payload: DadosEtapa) {
  if (!payload.prestador) return
  carregando.value = true
  erro.value = null
  try {
    const usuario = await tornarSePrestador({
      descricao: payload.prestador.descricao,
      instagram: payload.prestador.instagram ?? '',
      cidade_id: payload.prestador.cidade_id,
      atende_cidade_toda: payload.prestador.atende_cidade_toda,
      bairros: payload.prestador.bairros,
      latitude: payload.prestador.latitude,
      longitude: payload.prestador.longitude,
      especialidades: payload.prestador.especialidades,
    })
    authStore.definirUsuario(usuario)
    sucessoAberto.value = true
  } catch (e) {
    erro.value = mensagemDeErro(e, 'Não foi possível ativar seu perfil profissional.')
  } finally {
    carregando.value = false
  }
}

function concluir() {
  sucessoAberto.value = false
  router.push({ name: 'perfil', query: { aba: 'servicos' } })
}

onMounted(carregarCatalogos)
</script>

<template>
  <LayoutLogado>
    <PaginaInterna
      titulo="Tornar-se prestador"
      sobretitulo="Comece a oferecer seus serviços"
      subtitulo="Você continua podendo contratar normalmente. Só falta contar o que você faz e onde atende."
      :voltar-para="{ name: 'inicio' }"
      voltar-rotulo="Início"
    >
      <template #titulo>Transforme sua habilidade em <em>oportunidades</em></template>

      <div class="conversao">
        <aside class="conversao__lado">
          <article v-for="beneficio in BENEFICIOS" :key="beneficio.titulo" class="beneficio">
            <span class="beneficio__icone"><img :src="beneficio.icone" alt="" /></span>
            <div>
              <h2>{{ beneficio.titulo }}</h2>
              <p>{{ beneficio.texto }}</p>
            </div>
          </article>

          <p class="conversao__nota">
            Depois de ativar, você pode definir preços, formas de pagamento e montar o seu portfólio
            em <strong>Meu perfil profissional</strong>.
          </p>
        </aside>

        <section class="conversao__formulario">
          <h2>Informações profissionais</h2>
          <EtapaServicos
            conversao
            :dados="dados"
            :carregando="carregando"
            :erro="erro"
            :cidades-disponiveis="cidades"
            :especialidades-disponiveis="especialidades"
            :carregando-cidades="carregandoCidades"
            :carregando-especialidades="carregandoEspecialidades"
            :erro-cidades="erroCidades"
            :erro-especialidades="erroEspecialidades"
            @recarregar-cidades="carregarCidades"
            @recarregar-especialidades="carregarEspecialidades"
            @atualizar="dados = $event"
            @cadastrar="ativar"
            @voltar="router.back()"
          />
        </section>
      </div>
    </PaginaInterna>

    <ModalSucesso
      :aberto="sucessoAberto"
      titulo="Perfil profissional ativado!"
      subtitulo="Agora complete seus serviços e preços para aparecer melhor nas buscas."
      botao-texto="Configurar meus serviços"
      @confirmar="concluir"
    />
  </LayoutLogado>
</template>

<style scoped>
.conversao {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.conversao__lado {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.beneficio {
  display: flex;
  gap: 0.9rem;
  padding: 1.1rem;
  border: 1px solid rgba(201, 211, 227, 0.6);
  border-radius: var(--raio-cartao);
  background: var(--color-neutral-light-white);
  animation: surgir 0.5s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.beneficio:nth-child(2) {
  animation-delay: 80ms;
}

.beneficio:nth-child(3) {
  animation-delay: 160ms;
}

.beneficio__icone {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 3rem;
  height: 3rem;
  border-radius: 0.85rem;
  background: var(--color-neutral-light-lightest);
}

.beneficio__icone img {
  width: 1.6rem;
  height: 1.6rem;
}

.beneficio h2 {
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--color-neutral-dark);
}

.beneficio p {
  font-size: 0.82rem;
  line-height: 1.5;
  color: var(--color-neutral-medium);
}

.conversao__nota {
  padding: 1rem 1.1rem;
  border-radius: var(--raio-cartao);
  background: color-mix(in srgb, var(--color-primary-lightest) 18%, white);
  font-size: 0.82rem;
  line-height: 1.55;
  color: var(--color-primary-darkest);
}

.conversao__formulario {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  padding: 1.5rem 1.25rem;
  border: 1px solid rgba(201, 211, 227, 0.6);
  border-radius: 1.25rem;
  background: var(--color-neutral-light-white);
  box-shadow: 0 1rem 2.5rem rgba(22, 29, 39, 0.05);
}

.conversao__formulario > h2 {
  font-size: 1.2rem;
  font-weight: 600;
  color: var(--color-neutral-dark);
}

@media (min-width: 1024px) {
  .conversao {
    display: grid;
    grid-template-columns: 20rem minmax(0, 1fr);
    align-items: start;
    gap: 2rem;
  }

  .conversao__lado {
    position: sticky;
    top: 1.5rem;
  }

  .conversao__formulario {
    padding: 2rem 2.25rem;
  }
}
</style>
