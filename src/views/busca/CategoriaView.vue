<script setup lang="ts">
import ErroCarregamento from '@/components/comum/ErroCarregamento.vue'

import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import LayoutLogado from '@/components/layout/LayoutLogado.vue'
import PaginaInterna from '@/components/comum/PaginaInterna.vue'
import EsqueletoCarregando from '@/components/comum/EsqueletoCarregando.vue'
import EstadoVazio from '@/components/comum/EstadoVazio.vue'
import CartaoPrestador from '@/components/prestador/CartaoPrestador.vue'
import { listarCategorias } from '@/services/catalogo'
import { listarRanking } from '@/services/prestadores'
import type { CategoriaServico } from '@/types/catalogo'
import type { PrestadorResumo } from '@/types/prestador'
import prestadoresVazioImg from '@/assets/images/ilustracoes/prestadores-vazio.webp'

const props = defineProps<{ slug: string }>()

const router = useRouter()

const categoria = ref<CategoriaServico | null>(null)
const ranking = ref<PrestadorResumo[]>([])
const erro = ref('')
const carregando = ref(true)
const carregandoRanking = ref(true)
const especialidadeAtiva = ref<number | null>(null)

const nomeEspecialidade = computed(
  () => categoria.value?.especialidades.find((e) => e.id === especialidadeAtiva.value)?.nome ?? '',
)

const podio = computed(() => ranking.value.slice(0, 3))
const restante = computed(() => ranking.value.slice(3))

const linkBusca = computed(() => ({
  name: 'buscar',
  query: especialidadeAtiva.value
    ? { especialidade: String(especialidadeAtiva.value) }
    : { categoria: props.slug },
}))

async function carregarRanking() {
  carregandoRanking.value = true
  try {
    ranking.value = await listarRanking(
      especialidadeAtiva.value
        ? { especialidade: especialidadeAtiva.value }
        : { categoria: props.slug },
    )
  } catch {
    erro.value = 'Não foi possível carregar o ranking.'
  } finally {
    carregandoRanking.value = false
  }
}

async function carregar() {
  carregando.value = true
  erro.value = ''
  especialidadeAtiva.value = null
  try {
    const categorias = await listarCategorias()
    categoria.value = categorias.find((item) => item.slug === props.slug) ?? null
    if (!categoria.value) {
      await router.replace({
        name: 'nao-encontrada',
        params: { caminho: ['categorias', props.slug] },
      })
      return
    }
    document.title = `${categoria.value.nome} · Workinhoo`
    await carregarRanking()
  } catch {
    erro.value = 'Não foi possível carregar a categoria.'
  } finally {
    carregando.value = false
  }
}

watch(especialidadeAtiva, carregarRanking)
watch(() => props.slug, carregar)
onMounted(carregar)
</script>

<template>
  <LayoutLogado>
    <PaginaInterna
      :titulo="categoria?.nome ?? 'Categoria'"
      sobretitulo="Categoria"
      :subtitulo="categoria?.descricao"
      :voltar-para="{ name: 'categorias' }"
      voltar-rotulo="Todas as categorias"
    >
      <template #acoes>
        <RouterLink :to="linkBusca" class="botao-claro">Ver todos os profissionais</RouterLink>
      </template>

      <ErroCarregamento v-if="erro" :mensagem="erro" @tentar="carregar" />
      <EsqueletoCarregando v-if="carregando" :linhas="3" altura="16rem" :colunas="3" />

      <template v-else-if="categoria">
        <section class="especialidades" aria-label="Especialidades da categoria">
          <div class="chips-opcoes">
            <button
              type="button"
              class="chip-opcao"
              :class="{ 'chip-opcao--ativo': especialidadeAtiva === null }"
              @click="especialidadeAtiva = null"
            >
              Toda a categoria
            </button>
            <button
              v-for="especialidade in categoria.especialidades"
              :key="especialidade.id"
              type="button"
              class="chip-opcao"
              :class="{ 'chip-opcao--ativo': especialidadeAtiva === especialidade.id }"
              @click="especialidadeAtiva = especialidade.id"
            >
              {{ especialidade.nome }}
            </button>
          </div>
        </section>

        <section class="ranking">
          <header class="ranking__cabecalho">
            <span class="ranking__selo">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M8 21h8m-4-4v4M7 4h10v5a5 5 0 01-10 0V4zM17 5h3v2a3 3 0 01-3 3M7 5H4v2a3 3 0 003 3"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
              Top 10
            </span>
            <h2>
              Os mais bem avaliados em
              <em>{{ nomeEspecialidade || categoria.nome }}</em>
            </h2>
            <p>Ranking calculado pela nota média e pela quantidade de avaliações recebidas.</p>
          </header>

          <EsqueletoCarregando v-if="carregandoRanking" :linhas="3" altura="17rem" :colunas="3" />

          <EstadoVazio
            v-else-if="!ranking.length"
            :imagem="prestadoresVazioImg"
            titulo="Ainda não há profissionais aqui"
            texto="Assim que prestadores dessa especialidade se cadastrarem, eles aparecerão neste ranking."
          >
            <RouterLink :to="{ name: 'buscar' }" class="btn-primario"
              >Buscar em outras áreas</RouterLink
            >
          </EstadoVazio>

          <template v-else>
            <div class="ranking__podio">
              <CartaoPrestador
                v-for="(prestador, i) in podio"
                :key="prestador.id"
                :prestador="prestador"
                :posicao="i + 1"
                destaque
                :style="{ animationDelay: `${i * 70}ms` }"
              />
            </div>

            <ol v-if="restante.length" class="ranking__lista">
              <li v-for="(prestador, i) in restante" :key="prestador.id">
                <CartaoPrestador
                  :prestador="prestador"
                  :posicao="i + 4"
                  :style="{ animationDelay: `${(i + 3) * 50}ms` }"
                />
              </li>
            </ol>
          </template>
        </section>
      </template>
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

.especialidades .chips-opcoes {
  gap: 0.6rem;
}

.ranking {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.ranking__cabecalho {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.5rem;
}

.ranking__selo {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.3rem 0.8rem;
  border-radius: 999px;
  background: linear-gradient(135deg, #fad189 0%, #f8ba4f 100%);
  color: #5a3500;
  font-size: 0.8rem;
  font-weight: 700;
}

.ranking__cabecalho h2 {
  font-size: 1.5rem;
  font-weight: 600;
  line-height: 1.25;
  color: var(--color-neutral-dark);
}

.ranking__cabecalho h2 em {
  font-style: normal;
  color: var(--color-primary-medium);
}

.ranking__cabecalho p {
  font-size: 0.875rem;
  color: var(--color-neutral-medium);
}

.ranking__podio {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(16.5rem, 1fr));
  gap: 1.25rem;
}

.ranking__lista {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(16.5rem, 1fr));
  gap: 1.25rem;
  list-style: none;
}

.ranking__lista li {
  display: flex;
}

.ranking__lista li > * {
  flex: 1;
}

@media (min-width: 768px) {
  .ranking__cabecalho h2 {
    font-size: 2rem;
  }
}
</style>
