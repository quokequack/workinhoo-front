<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import LayoutLogado from '@/components/layout/LayoutLogado.vue'
import AbasSegmentadas from '@/components/comum/AbasSegmentadas.vue'
import EsqueletoCarregando from '@/components/comum/EsqueletoCarregando.vue'
import EstadoVazio from '@/components/comum/EstadoVazio.vue'
import CabecalhoPerfil from '@/components/perfil/CabecalhoPerfil.vue'
import FormPerfilProfissional from '@/components/perfil/FormPerfilProfissional.vue'
import GerenciarServicos from '@/components/perfil/GerenciarServicos.vue'
import GerenciarPortfolio from '@/components/perfil/GerenciarPortfolio.vue'
import ResumoAvaliacoes from '@/components/avaliacao/ResumoAvaliacoes.vue'
import CarrosselDepoimentos from '@/components/avaliacao/CarrosselDepoimentos.vue'
import { buscarMeuPerfilProfissional } from '@/services/perfil'
import { useAoAlterarDados } from '@/composables/useAoAlterarDados'
import { useAuthStore } from '@/stores/auth'
import { useAvisosStore } from '@/stores/avisos'
import type { Prestador } from '@/types/prestador'
import { fotoOuAvatar } from '@/utils/avatar'
import { mensagemDeErro } from '@/utils/erros'

type Aba = 'perfil' | 'servicos' | 'portfolio' | 'avaliacoes'

const ABAS_VALIDAS: Aba[] = ['perfil', 'servicos', 'portfolio', 'avaliacoes']

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const avisos = useAvisosStore()

const prestador = ref<Prestador | null>(null)
const carregando = ref(true)

const aba = computed<Aba>({
  get: () => {
    const valor = route.query.aba
    return typeof valor === 'string' && ABAS_VALIDAS.includes(valor as Aba)
      ? (valor as Aba)
      : 'perfil'
  },
  set: (valor) => router.replace({ query: valor === 'perfil' ? {} : { aba: valor } }),
})

const abas = computed(() => [
  { valor: 'perfil' as const, rotulo: 'Perfil profissional' },
  {
    valor: 'servicos' as const,
    rotulo: 'Serviços e preços',
    contador: prestador.value?.especialidades.length,
  },
  { valor: 'portfolio' as const, rotulo: 'Portfólio', contador: prestador.value?.portfolio.length },
  {
    valor: 'avaliacoes' as const,
    rotulo: 'Avaliações',
    contador: prestador.value?.totalAvaliacoes,
  },
])

const estatisticas = computed(() => {
  if (!prestador.value) return []
  return [
    {
      rotulo: 'Nota média',
      valor: prestador.value.totalAvaliacoes ? prestador.value.nota.toFixed(1) : '–',
      destaque: true,
    },
    { rotulo: 'Avaliações', valor: String(prestador.value.totalAvaliacoes) },
    { rotulo: 'Serviços concluídos', valor: String(prestador.value.servicosConcluidos) },
    { rotulo: 'Trabalhos no portfólio', valor: String(prestador.value.portfolio.length) },
  ]
})

const completude = computed(() => {
  const p = prestador.value
  if (!p) return { percentual: 0, pendencias: [] as string[] }
  const itens = [
    { ok: !!authStore.user?.foto, texto: 'Adicione uma foto de perfil' },
    { ok: p.bio.length >= 80, texto: 'Escreva uma apresentação mais completa' },
    {
      ok: p.especialidades.every((e) => e.servicos.length > 0),
      texto: 'Liste serviços em todas as especialidades',
    },
    { ok: p.especialidades.some((e) => e.precoBase !== null), texto: 'Informe um preço inicial' },
    { ok: p.portfolio.length >= 3, texto: 'Publique ao menos 3 trabalhos no portfólio' },
    { ok: !!p.localizacao, texto: 'Marque sua localização no mapa' },
  ]
  const feitos = itens.filter((i) => i.ok).length
  return {
    percentual: Math.round((feitos / itens.length) * 100),
    pendencias: itens.filter((i) => !i.ok).map((i) => i.texto),
  }
})

async function carregar() {
  try {
    prestador.value = await buscarMeuPerfilProfissional()
  } catch (erro) {
    avisos.erro(mensagemDeErro(erro, 'Não foi possível carregar seu perfil profissional.'))
  } finally {
    carregando.value = false
  }
}

function aoSalvar(atualizado: Prestador) {
  prestador.value = atualizado
}

onMounted(carregar)
useAoAlterarDados(carregar)
</script>

<template>
  <LayoutLogado>
    <div class="meu-perfil">
      <EsqueletoCarregando v-if="carregando" :linhas="2" altura="14rem" />

      <template v-else-if="prestador">
        <CabecalhoPerfil
          :foto="fotoOuAvatar(authStore.user?.foto, prestador.nome)"
          :nome="prestador.nome"
          :subtitulo="prestador.roles.join(' | ')"
          :estatisticas="estatisticas"
        >
          <template #chips>
            <span class="chip">{{ prestador.area.cidade }} – {{ prestador.area.estado }}</span>
            <span class="chip">
              {{
                prestador.area.atendeCidadeToda
                  ? 'Atende a cidade toda'
                  : `${prestador.area.bairros.length} bairros atendidos`
              }}
            </span>
          </template>

          <template #acoes>
            <RouterLink
              :to="{ name: 'prestador-sobre', params: { id: prestador.id } }"
              class="btn-primario"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linejoin="round"
                />
                <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2" />
              </svg>
              Ver perfil público
            </RouterLink>
            <RouterLink :to="{ name: 'configuracoes' }" class="btn-secundario">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="8" r="4" stroke="currentColor" stroke-width="2" />
                <path
                  d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                />
              </svg>
              Dados da conta
            </RouterLink>
          </template>
        </CabecalhoPerfil>

        <section v-if="completude.percentual < 100" class="completude reveal reveal--delay-1">
          <div class="completude__topo">
            <div>
              <strong>Seu perfil está {{ completude.percentual }}% completo</strong>
              <span>Perfis completos aparecem melhor nas buscas e recebem mais pedidos.</span>
            </div>
            <span class="completude__percentual">{{ completude.percentual }}%</span>
          </div>
          <div class="completude__trilho">
            <div class="completude__barra" :style="{ width: `${completude.percentual}%` }"></div>
          </div>
          <ul class="completude__lista">
            <li v-for="pendencia in completude.pendencias" :key="pendencia">{{ pendencia }}</li>
          </ul>
        </section>

        <AbasSegmentadas v-model="aba" :abas="abas" rotulo="Seções do perfil profissional" />

        <Transition name="aba" mode="out-in">
          <FormPerfilProfissional
            v-if="aba === 'perfil'"
            key="perfil"
            :prestador="prestador"
            @salvo="aoSalvar"
          />
          <GerenciarServicos
            v-else-if="aba === 'servicos'"
            key="servicos"
            :prestador="prestador"
            @salvo="aoSalvar"
          />
          <GerenciarPortfolio
            v-else-if="aba === 'portfolio'"
            key="portfolio"
            :prestador="prestador"
            @alterado="carregar"
          />
          <div v-else key="avaliacoes" class="avaliacoes">
            <template v-if="prestador.avaliacoes.length">
              <ResumoAvaliacoes :avaliacoes="prestador.avaliacoes" />
              <CarrosselDepoimentos
                titulo="O que estão dizendo sobre você"
                :avaliacoes="prestador.avaliacoes"
              />
            </template>
            <EstadoVazio
              v-else
              titulo="Você ainda não recebeu avaliações"
              texto="Quando um cliente avaliar um serviço concluído, a avaliação aparece aqui e no seu perfil público."
            >
              <RouterLink :to="{ name: 'solicitacoes' }" class="btn-primario">
                Ver solicitações
              </RouterLink>
            </EstadoVazio>
          </div>
        </Transition>
      </template>
    </div>
  </LayoutLogado>
</template>

<style scoped>
.meu-perfil {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  width: min(90%, var(--largura-conteudo));
  margin: 2rem auto 0;
  padding-bottom: 4rem;
}

.chip {
  padding: 0.25rem 0.7rem;
  border: 1px solid var(--color-neutral-light-light);
  border-radius: 999px;
  background: var(--color-neutral-light-white);
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--color-neutral-medium);
}

.completude {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1.25rem 1.5rem;
  border: 1px solid color-mix(in srgb, var(--color-primary-lightest) 60%, white);
  border-radius: 1.1rem;
  background:
    radial-gradient(circle at 100% 0%, rgba(166, 164, 223, 0.22) 0%, transparent 40%),
    var(--color-neutral-light-white);
}

.completude__topo {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.completude__topo div {
  display: flex;
  flex-direction: column;
}

.completude__topo strong {
  font-size: 0.98rem;
  color: var(--color-neutral-dark);
}

.completude__topo span {
  font-size: 0.8rem;
  color: var(--color-neutral-lightest);
}

.completude__percentual {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--color-primary-medium);
}

.completude__trilho {
  height: 0.55rem;
  border-radius: 999px;
  background: var(--color-neutral-light-light);
  overflow: hidden;
}

.completude__barra {
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #4d47c3 0%, var(--color-secondary-medium) 100%);
  transition: width 0.6s cubic-bezier(0.22, 1, 0.36, 1);
}

.completude__lista {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem 1.25rem;
  padding-left: 1rem;
  font-size: 0.8rem;
  color: var(--color-neutral-medium);
}

.avaliacoes {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.aba-enter-active,
.aba-leave-active {
  transition:
    opacity 200ms ease,
    transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
}

.aba-enter-from {
  opacity: 0;
  transform: translateY(0.5rem);
}

.aba-leave-to {
  opacity: 0;
  transform: translateY(-0.25rem);
}
</style>
