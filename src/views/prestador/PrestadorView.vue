<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import LayoutLogado from '@/components/layout/LayoutLogado.vue'
import EsqueletoCarregando from '@/components/comum/EsqueletoCarregando.vue'
import PerfilCabecalho from '@/components/prestador/PerfilCabecalho.vue'
import PerfilAbas from '@/components/prestador/PerfilAbas.vue'
import ModalSolicitarOrcamento from '@/components/orcamento/ModalSolicitarOrcamento.vue'
import ModalAvaliarPrestador from '@/components/avaliacao/ModalAvaliarPrestador.vue'
import { buscarAvaliacaoPendente, buscarPrestador } from '@/services/prestadores'
import { useAoAlterarDados } from '@/composables/useAoAlterarDados'
import { useAuthStore } from '@/stores/auth'
import { useAvisosStore } from '@/stores/avisos'
import type { Prestador } from '@/types/prestador'
import { mensagemDeErro, statusDoErro } from '@/utils/erros'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const avisos = useAvisosStore()

const prestador = ref<Prestador | null>(null)
const avaliacaoPendente = ref<number | null>(null)
const carregando = ref(true)
const modalSolicitar = ref(false)
const modalAvaliar = ref(false)
const servicoInicial = ref('')

const prestadorId = computed(() => Number(route.params.id))
const ehProprio = computed(() => authStore.user?.prestador_id === prestadorId.value)

function irParaNaoEncontrada() {
  router.replace({ name: 'nao-encontrada', params: { caminho: route.path.slice(1).split('/') } })
}

async function carregar(silencioso = false) {
  const id = prestadorId.value
  if (!Number.isFinite(id)) return
  if (!silencioso) carregando.value = true
  try {
    const [dados, pendente] = await Promise.all([
      buscarPrestador(id),
      ehProprio.value ? Promise.resolve(null) : buscarAvaliacaoPendente(id).catch(() => null),
    ])
    if (id !== prestadorId.value) return
    prestador.value = dados
    avaliacaoPendente.value = pendente
    document.title = `${dados.nome} · Workinhoo`
    abrirSolicitacaoDaQuery()
  } catch (erro) {
    if (statusDoErro(erro) === 404) irParaNaoEncontrada()
    else avisos.erro(mensagemDeErro(erro, 'Não foi possível carregar o perfil.'))
  } finally {
    carregando.value = false
  }
}

function abrirSolicitacaoDaQuery() {
  if (route.query.solicitar !== '1') return
  const query = { ...route.query }
  delete query.solicitar
  router.replace({ query })
  if (!ehProprio.value) abrirSolicitar()
}

function abrirSolicitar(servico = '') {
  if (ehProprio.value) return
  servicoInicial.value = servico
  modalSolicitar.value = true
}

function abrirAvaliar() {
  if (avaliacaoPendente.value) modalAvaliar.value = true
}

function aoPublicar() {
  avaliacaoPendente.value = null
  carregar(true)
}

watch(prestadorId, () => carregar(), { immediate: true })
useAoAlterarDados(() => carregar(true))
</script>

<template>
  <LayoutLogado>
    <div class="perfil-prestador">
      <EsqueletoCarregando v-if="carregando && !prestador" :linhas="3" altura="12rem" />

      <template v-else-if="prestador">
        <PerfilCabecalho
          :prestador="prestador"
          :eh-proprio="ehProprio"
          :pode-avaliar="!!avaliacaoPendente"
          @solicitar="abrirSolicitar()"
          @avaliar="abrirAvaliar"
        />

        <PerfilAbas />

        <router-view v-slot="{ Component }">
          <Transition name="tab-fade" mode="out-in">
            <component
              :is="Component"
              :prestador="prestador"
              :eh-proprio="ehProprio"
              :pode-avaliar="!!avaliacaoPendente"
              @solicitar="abrirSolicitar"
              @avaliar="abrirAvaliar"
            />
          </Transition>
        </router-view>

        <ModalSolicitarOrcamento
          :aberto="modalSolicitar"
          :prestador="prestador"
          :servico-inicial="servicoInicial"
          @fechar="modalSolicitar = false"
        />

        <ModalAvaliarPrestador
          :aberto="modalAvaliar"
          :nome="prestador.nome"
          :solicitacao-id="avaliacaoPendente"
          @fechar="modalAvaliar = false"
          @publicado="aoPublicar"
        />
      </template>
    </div>
  </LayoutLogado>
</template>

<style scoped>
.perfil-prestador {
  position: relative;
  z-index: 0;
  width: min(90%, var(--largura-conteudo));
  margin-inline: auto;
  padding: 2rem 0 4rem;
  animation: surgir 0.5s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.perfil-prestador::after {
  content: '';
  position: absolute;
  inset: 0 auto auto 50%;
  z-index: -1;
  width: min(80vw, 42rem);
  height: 14rem;
  transform: translateX(-50%);
  background: radial-gradient(
    circle,
    color-mix(in srgb, var(--color-primary-lightest) 24%, transparent) 0%,
    transparent 72%
  );
  filter: blur(2.25rem);
  opacity: 0.7;
  pointer-events: none;
}

.tab-fade-enter-active,
.tab-fade-leave-active {
  transition:
    opacity 220ms ease,
    transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
    filter 220ms ease;
  will-change: opacity, transform, filter;
}

.tab-fade-enter-from {
  opacity: 0;
  transform: translateY(0.5rem) scale(0.992);
  filter: blur(0.25rem);
}

.tab-fade-leave-to {
  opacity: 0;
  transform: translateY(-0.375rem) scale(0.996);
  filter: blur(0.125rem);
}

@media (max-width: 48rem) {
  .perfil-prestador {
    padding: 1.5rem 0 3rem;
  }

  .perfil-prestador::after {
    width: min(96vw, 28rem);
    height: 10rem;
    opacity: 0.6;
    filter: blur(1.75rem);
  }
}

@media (prefers-reduced-motion: reduce) {
  .perfil-prestador,
  .tab-fade-enter-active,
  .tab-fade-leave-active {
    animation: none !important;
    transition: none !important;
  }
}
</style>
