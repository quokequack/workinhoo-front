<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import LayoutLogado from '@/components/layout/LayoutLogado.vue'
import PaginaInterna from '@/components/comum/PaginaInterna.vue'
import AbasSegmentadas from '@/components/comum/AbasSegmentadas.vue'
import EstadoVazio from '@/components/comum/EstadoVazio.vue'
import ErroCarregamento from '@/components/comum/ErroCarregamento.vue'
import EsqueletoCarregando from '@/components/comum/EsqueletoCarregando.vue'
import MenuOrdenacao from '@/components/comum/MenuOrdenacao.vue'
import CartaoSolicitacao from '@/components/solicitacao/CartaoSolicitacao.vue'
import { listarSolicitacoes } from '@/services/solicitacoes'
import { useAoAlterarDados } from '@/composables/useAoAlterarDados'
import { useAuthStore } from '@/stores/auth'
import type { PapelSolicitacao, Solicitacao, StatusSolicitacao } from '@/types/solicitacao'
import { mensagemDeErro } from '@/utils/erros'
import { normalizarBusca } from '@/utils/formatos'
import { precisaDeAcao } from '@/utils/solicitacoes'
import vazioContratadorImg from '@/assets/images/ilustracoes/solicitacoes-vazio.svg'
import vazioPrestadorImg from '@/assets/images/ilustracoes/solicitacoes-recebidas-vazio.webp'

type FiltroStatus = 'todas' | 'acao' | 'abertas' | 'andamento' | 'concluidas' | 'encerradas'
type Ordem = 'recentes' | 'antigas'

const GRUPOS: Record<Exclude<FiltroStatus, 'todas' | 'acao'>, StatusSolicitacao[]> = {
  abertas: ['aguardando', 'respondida'],
  andamento: ['aceita'],
  concluidas: ['concluida'],
  encerradas: ['recusada', 'cancelada'],
}

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const solicitacoes = ref<Solicitacao[]>([])
const carregando = ref(true)
const erroCarregamento = ref('')
const busca = ref('')

const papel = computed<PapelSolicitacao>({
  get: () =>
    authStore.isPrestador && route.query.papel !== 'contratador' ? 'prestador' : 'contratador',
  set: (valor) => router.replace({ query: { ...route.query, papel: valor, status: undefined } }),
})

const filtro = computed<FiltroStatus>({
  get: () => {
    const valor = route.query.status
    return typeof valor === 'string' && ['acao', ...Object.keys(GRUPOS)].includes(valor)
      ? (valor as FiltroStatus)
      : 'todas'
  },
  set: (valor) =>
    router.replace({ query: { ...route.query, status: valor === 'todas' ? undefined : valor } }),
})

const ordem = ref<Ordem>('recentes')

const doPapel = computed(() => solicitacoes.value.filter((s) => s.papel === papel.value))

function contar(grupo: FiltroStatus) {
  if (grupo === 'todas') return doPapel.value.length
  if (grupo === 'acao') return doPapel.value.filter(precisaDeAcao).length
  return doPapel.value.filter((s) => GRUPOS[grupo].includes(s.status)).length
}

const abasPapel = computed(() => [
  {
    valor: 'prestador' as const,
    rotulo: 'Recebidas',
    contador: solicitacoes.value.filter((s) => s.papel === 'prestador').length,
  },
  {
    valor: 'contratador' as const,
    rotulo: 'Enviadas por mim',
    contador: solicitacoes.value.filter((s) => s.papel === 'contratador').length,
  },
])

const abasStatus = computed(() =>
  (
    [
      { valor: 'todas', rotulo: 'Todas' },
      { valor: 'acao', rotulo: 'Precisam de você' },
      { valor: 'abertas', rotulo: 'Em aberto' },
      { valor: 'andamento', rotulo: 'Em andamento' },
      { valor: 'concluidas', rotulo: 'Concluídas' },
      { valor: 'encerradas', rotulo: 'Recusadas e canceladas' },
    ] as const
  ).map((aba) => ({ ...aba, contador: contar(aba.valor) })),
)

const visiveis = computed(() => {
  const termo = normalizarBusca(busca.value)
  return doPapel.value
    .filter((s) => {
      if (filtro.value === 'todas') return true
      if (filtro.value === 'acao') return precisaDeAcao(s)
      return GRUPOS[filtro.value].includes(s.status)
    })
    .filter((s) => {
      if (!termo) return true
      const parte = s.papel === 'contratador' ? s.prestador.nome : s.contratador.nome
      return normalizarBusca(
        [parte, s.especialidade, s.servico ?? '', s.bairro, s.cidade, `#${s.id}`].join(' '),
      ).includes(termo)
    })
    .sort((a, b) => {
      const diferenca = a.criadaEm.localeCompare(b.criadaEm)
      return ordem.value === 'antigas' ? diferenca : -diferenca
    })
})

const resumo = computed(() => {
  const pendentes = contar('acao')
  if (!pendentes) return 'Tudo em dia por aqui.'
  return pendentes === 1
    ? '1 solicitação precisa da sua atenção.'
    : `${pendentes} solicitações precisam da sua atenção.`
})

function verTodas() {
  busca.value = ''
  filtro.value = 'todas'
}

async function carregar() {
  erroCarregamento.value = ''
  try {
    solicitacoes.value = await listarSolicitacoes()
  } catch (erro) {
    erroCarregamento.value = mensagemDeErro(erro, 'Não foi possível carregar suas solicitações.')
  } finally {
    carregando.value = false
  }
}

onMounted(carregar)
useAoAlterarDados(carregar)
</script>

<template>
  <LayoutLogado>
    <PaginaInterna
      titulo="Solicitações"
      sobretitulo="Acompanhe tudo em um só lugar"
      :subtitulo="carregando ? 'Carregando suas solicitações…' : resumo"
    >
      <template #titulo>
        <template v-if="papel === 'prestador'">Pedidos de <em>orçamento</em></template>
        <template v-else>Minhas <em>solicitações</em></template>
      </template>

      <template v-if="!authStore.isPrestador" #acoes>
        <RouterLink :to="{ name: 'buscar' }" class="botao-claro">Nova solicitação</RouterLink>
      </template>

      <AbasSegmentadas
        v-if="authStore.isPrestador"
        v-model="papel"
        :abas="abasPapel"
        rotulo="Tipo de solicitação"
      />

      <div class="painel">
        <div class="painel__ferramentas">
          <AbasSegmentadas v-model="filtro" :abas="abasStatus" rotulo="Filtrar por situação" />

          <div class="painel__linha">
            <label class="painel__busca">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="2" />
                <path
                  d="M20 20l-3.5-3.5"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                />
              </svg>
              <input
                v-model="busca"
                type="search"
                :placeholder="
                  papel === 'prestador'
                    ? 'Buscar por cliente, serviço ou bairro'
                    : 'Buscar por profissional, serviço ou bairro'
                "
                aria-label="Buscar solicitações"
              />
            </label>

            <MenuOrdenacao
              v-model="ordem"
              :opcoes="[
                { valor: 'recentes', rotulo: 'Mais recentes' },
                { valor: 'antigas', rotulo: 'Mais antigas' },
              ]"
            />
          </div>
        </div>

        <EsqueletoCarregando v-if="carregando" :linhas="4" altura="5.5rem" />

        <ErroCarregamento v-else-if="erroCarregamento" :mensagem="erroCarregamento" @tentar="carregar" />

        <EstadoVazio
          v-else-if="!doPapel.length && papel === 'contratador'"
          :imagem="vazioContratadorImg"
          titulo="Você ainda não pediu nenhum orçamento"
          texto="Encontre um profissional, conte o que você precisa e receba o orçamento por aqui."
        >
          <RouterLink :to="{ name: 'buscar' }" class="btn-primario"
            >Buscar profissionais</RouterLink
          >
        </EstadoVazio>

        <EstadoVazio
          v-else-if="!doPapel.length"
          :imagem="vazioPrestadorImg"
          titulo="Nenhuma solicitação recebida ainda"
          texto="Mantenha seu perfil completo, com serviços e portfólio, para aparecer melhor nas buscas."
        >
          <RouterLink :to="{ name: 'perfil' }" class="btn-primario"
            >Completar meu perfil</RouterLink
          >
        </EstadoVazio>

        <EstadoVazio
          v-else-if="!visiveis.length"
          compacto
          titulo="Nada por aqui"
          texto="Nenhuma solicitação corresponde a esse filtro."
        >
          <button type="button" class="btn-secundario" @click="verTodas">Ver todas</button>
        </EstadoVazio>

        <TransitionGroup v-else name="lista" tag="div" class="painel__lista">
          <CartaoSolicitacao
            v-for="solicitacao in visiveis"
            :key="solicitacao.id"
            :solicitacao="solicitacao"
          />
        </TransitionGroup>
      </div>
    </PaginaInterna>
  </LayoutLogado>
</template>

<style scoped>
.botao-claro {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 2.9rem;
  padding: 0 1.35rem;
  border-radius: 0.75rem;
  background: var(--color-neutral-light-white);
  color: var(--color-primary-dark);
  font-size: 0.9rem;
  font-weight: 700;
  text-decoration: none;
  box-shadow: 0 0.875rem 1.75rem rgba(18, 16, 67, 0.18);
  transition:
    transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 260ms ease;
}

.botao-claro:hover {
  transform: translateY(-0.125rem);
  box-shadow: 0 1.125rem 2.25rem rgba(18, 16, 67, 0.24);
}

.painel {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  padding: 1.25rem;
  border-radius: 1.25rem;
  background: var(--color-neutral-light-lightest);
}

.painel__ferramentas {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.painel__linha {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.painel__busca {
  display: flex;
  flex: 1 1 18rem;
  align-items: center;
  gap: 0.5rem;
  max-width: 28rem;
  height: 2.75rem;
  padding: 0 0.9rem;
  border: 1.5px solid var(--color-neutral-light-medium);
  border-radius: var(--raio-campo);
  background: var(--color-neutral-light-white);
  color: var(--color-neutral-light-dark);
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease;
}

.painel__busca:focus-within {
  border-color: var(--color-primary-medium);
  box-shadow: var(--anel-foco);
}

.painel__busca input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  color: var(--color-neutral-dark);
  font-size: 0.85rem;
}

.painel__lista {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.lista-move,
.lista-enter-active,
.lista-leave-active {
  transition:
    opacity 0.3s ease,
    transform 0.3s ease;
}

.lista-enter-from,
.lista-leave-to {
  opacity: 0;
  transform: translateY(8px);
}

@media (min-width: 768px) {
  .painel {
    padding: 1.75rem;
  }
}
</style>
