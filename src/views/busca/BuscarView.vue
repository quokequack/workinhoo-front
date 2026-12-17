<script setup lang="ts">
import ErroCarregamento from '@/components/comum/ErroCarregamento.vue'
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter, type LocationQueryRaw } from 'vue-router'
import LayoutLogado from '@/components/layout/LayoutLogado.vue'
import PaginaInterna from '@/components/comum/PaginaInterna.vue'
import SelectCustomizado from '@/components/comum/SelectCustomizado.vue'
import MenuOrdenacao from '@/components/comum/MenuOrdenacao.vue'
import EstadoVazio from '@/components/comum/EstadoVazio.vue'
import EsqueletoCarregando from '@/components/comum/EsqueletoCarregando.vue'
import CartaoPrestador from '@/components/prestador/CartaoPrestador.vue'
import { listarBairros, listarCategorias, listarCidades, type Opcao } from '@/services/catalogo'
import { buscarPrestadores, type OrdemBusca, type ResultadoBusca } from '@/services/prestadores'
import { useAoAlterarDados } from '@/composables/useAoAlterarDados'
import { useAvisosStore } from '@/stores/avisos'
import type { CategoriaServico } from '@/types/catalogo'
import { mensagemDeErro } from '@/utils/erros'
import { pluralizar } from '@/utils/formatos'
import buscaVazioImg from '@/assets/images/ilustracoes/busca.svg'
import searchIcon from '@/assets/icons/busca.svg'

const route = useRoute()
const router = useRouter()
const avisos = useAvisosStore()

const OPCOES_ORDEM = [
  { valor: 'relevancia', rotulo: 'Mais relevantes' },
  { valor: 'nota', rotulo: 'Melhor avaliados' },
  { valor: 'avaliacoes', rotulo: 'Mais avaliados' },
  { valor: 'preco', rotulo: 'Menor preço' },
  { valor: 'distancia', rotulo: 'Mais próximos' },
] as const satisfies readonly { valor: OrdemBusca; rotulo: string }[]

const NOTAS = [
  { valor: 0, rotulo: 'Qualquer' },
  { valor: 3, rotulo: '3+' },
  { valor: 4, rotulo: '4+' },
  { valor: 4.5, rotulo: '4,5+' },
]

function textoDaQuery(chave: string): string {
  const valor = route.query[chave]
  return typeof valor === 'string' ? valor : ''
}

const termo = ref(textoDaQuery('q'))
const categorias = ref<CategoriaServico[]>([])
const cidades = ref<Opcao<number>[]>([])
const bairros = ref<Opcao<number>[]>([])
const carregandoBairros = ref(false)
const resultado = ref<ResultadoBusca | null>(null)
const erroBusca = ref('')
const erroCatalogos = ref('')
const carregando = ref(true)
const filtrosAbertos = ref(false)
const localizacao = ref<{ lat: number; lng: number } | null>(null)
const localizando = ref(false)

const filtros = computed(() => ({
  q: textoDaQuery('q'),
  categoria: textoDaQuery('categoria'),
  especialidade: textoDaQuery('especialidade'),
  cidade: textoDaQuery('cidade'),
  bairro: textoDaQuery('bairro'),
  nota: Number(textoDaQuery('nota')) || 0,
  page: Math.max(1, Number(textoDaQuery('page')) || 1),
  ordem: (OPCOES_ORDEM.some((o) => o.valor === textoDaQuery('ordem'))
    ? textoDaQuery('ordem')
    : 'relevancia') as OrdemBusca,
}))

const opcoesCategoria = computed(() => [
  { value: '', label: 'Todas as categorias' },
  ...categorias.value.map((c) => ({ value: c.slug, label: c.nome })),
])

const opcoesEspecialidade = computed(() => {
  const fonte = filtros.value.categoria
    ? categorias.value.filter((c) => c.slug === filtros.value.categoria)
    : categorias.value
  const lista = fonte
    .flatMap((c) => c.especialidades)
    .sort((a, b) => a.nome.localeCompare(b.nome))
    .map((e) => ({ value: String(e.id), label: e.nome }))
  return [{ value: '', label: 'Todas as especialidades' }, ...lista]
})

const opcoesCidade = computed(() => [
  { value: '', label: 'Todas as cidades' },
  ...cidades.value.map((c) => ({ value: String(c.value), label: c.label })),
])

const opcoesBairro = computed(() => [
  { value: '', label: 'Todos os bairros' },
  ...bairros.value.map((b) => ({ value: String(b.value), label: b.label })),
])

const totalFiltrosAtivos = computed(
  () =>
    [
      filtros.value.categoria,
      filtros.value.especialidade,
      filtros.value.cidade,
      filtros.value.bairro,
      filtros.value.nota,
      localizacao.value,
    ].filter(Boolean).length,
)

const ordem = computed<OrdemBusca>({
  get: () => filtros.value.ordem,
  set: (valor) => atualizarQuery({ ordem: valor === 'relevancia' ? undefined : valor }),
})

function atualizarQuery(mudancas: Record<string, string | number | undefined | null>) {
  const query: LocationQueryRaw = { ...route.query }
  if (!Object.hasOwn(mudancas, 'page')) delete query.page
  for (const [chave, valor] of Object.entries(mudancas)) {
    if (valor === undefined || valor === null || valor === '' || valor === 0) delete query[chave]
    else query[chave] = String(valor)
  }
  router.replace({ query })
}

function aoMudarCategoria(valor: string | number | (string | number)[]) {
  const slug = String(valor)
  const categoria = categorias.value.find((c) => c.slug === slug)
  const especialidadeAtual = Number(filtros.value.especialidade)
  const manterEspecialidade =
    !categoria || categoria.especialidades.some((e) => e.id === especialidadeAtual)
  atualizarQuery({
    categoria: slug,
    especialidade: manterEspecialidade ? filtros.value.especialidade : undefined,
  })
}

function aoMudarCidade(valor: string | number | (string | number)[]) {
  atualizarQuery({ cidade: String(valor), bairro: undefined })
}

function enviarBusca() {
  atualizarQuery({ q: termo.value.trim() })
}

function limparFiltros() {
  localizacao.value = null
  router.replace({ query: filtros.value.q ? { q: filtros.value.q } : {} })
}

function usarLocalizacao() {
  if (localizacao.value) {
    localizacao.value = null
    carregar()
    return
  }
  if (!('geolocation' in navigator)) {
    avisos.erro('Seu navegador não permite acessar a localização.')
    return
  }
  localizando.value = true
  navigator.geolocation.getCurrentPosition(
    (posicao) => {
      localizacao.value = { lat: posicao.coords.latitude, lng: posicao.coords.longitude }
      localizando.value = false
      carregar()
    },
    () => {
      localizando.value = false
      avisos.erro('Não foi possível obter sua localização. Verifique a permissão do navegador.')
    },
    { enableHighAccuracy: false, timeout: 10000 },
  )
}

async function carregarBairros(cidadeId: string) {
  bairros.value = []
  if (!cidadeId) return
  carregandoBairros.value = true
  try {
    bairros.value = await listarBairros(Number(cidadeId))
  } catch {
    avisos.erro('Não foi possível carregar os bairros. Selecione a cidade novamente.')
  } finally {
    carregandoBairros.value = false
  }
}

let requisicaoAtual = 0

async function carregar() {
  const id = ++requisicaoAtual
  carregando.value = true
  erroBusca.value = ''
  try {
    const dados = await buscarPrestadores({
      q: filtros.value.q || undefined,
      categoria: filtros.value.categoria || null,
      especialidade: Number(filtros.value.especialidade) || null,
      cidade: Number(filtros.value.cidade) || null,
      bairro: Number(filtros.value.bairro) || null,
      nota_min: filtros.value.nota || null,
      ordem: filtros.value.ordem,
      page: filtros.value.page,
      lat: localizacao.value?.lat ?? null,
      lng: localizacao.value?.lng ?? null,
    })
    if (id === requisicaoAtual) resultado.value = dados
  } catch (erro) {
    if (id === requisicaoAtual) {
      erroBusca.value = mensagemDeErro(erro, 'Não foi possível buscar agora.')
    }
  } finally {
    if (id === requisicaoAtual) carregando.value = false
  }
}

watch(
  () => route.query,
  () => {
    termo.value = filtros.value.q
    carregar()
  },
)

watch(() => filtros.value.cidade, carregarBairros)

async function carregarCatalogos() {
  erroCatalogos.value = ''
  const [listaCategorias, listaCidades] = await Promise.allSettled([
    listarCategorias(),
    listarCidades(),
  ])
  if (listaCategorias.status === 'fulfilled') categorias.value = listaCategorias.value
  if (listaCidades.status === 'fulfilled') cidades.value = listaCidades.value
  if (listaCategorias.status === 'rejected' || listaCidades.status === 'rejected') {
    erroCatalogos.value = 'Não foi possível carregar todos os filtros de busca.'
  }
  await carregarBairros(filtros.value.cidade)
}
onMounted(() => {
  carregar()
  carregarCatalogos()
})

useAoAlterarDados(carregar)
</script>

<template>
  <LayoutLogado>
    <PaginaInterna
      titulo="Buscar profissionais"
      sobretitulo="Encontre quem resolve"
      subtitulo="Pesquise por nome, especialidade ou serviço e filtre pela sua região."
    >
      <template #titulo>Encontre o <em>profissional certo</em> perto de você</template>

      <template #extra>
        <form class="busca-grande" role="search" @submit.prevent="enviarBusca">
          <img :src="searchIcon" alt="" class="busca-grande__icone" />
          <input
            v-model="termo"
            type="search"
            placeholder="Ex.: eletricista, troca de tomada, Rafaela…"
            aria-label="O que você procura?"
          />
          <button type="submit" class="busca-grande__botao">Buscar</button>
        </form>

        <button
          type="button"
          class="busca-localizacao"
          :class="{ 'busca-localizacao--ativa': localizacao }"
          :disabled="localizando"
          @click="usarLocalizacao"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M12 22s7-6.2 7-12a7 7 0 10-14 0c0 5.8 7 12 7 12z"
              stroke="currentColor"
              stroke-width="2"
              stroke-linejoin="round"
            />
            <circle cx="12" cy="10" r="2.5" stroke="currentColor" stroke-width="2" />
          </svg>
          <template v-if="localizando">Localizando…</template>
          <template v-else-if="localizacao">Usando sua localização · remover</template>
          <template v-else>Usar minha localização</template>
        </button>
      </template>

      <div class="busca-layout">
        <aside class="filtros" :class="{ 'filtros--aberto': filtrosAbertos }">
          <button
            type="button"
            class="filtros__alternar"
            :aria-expanded="filtrosAbertos"
            @click="filtrosAbertos = !filtrosAbertos"
          >
            <span>
              Filtros
              <span v-if="totalFiltrosAtivos" class="filtros__contador">
                {{ totalFiltrosAtivos }}
              </span>
            </span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M6 9l6 6 6-6"
                stroke="currentColor"
                stroke-width="2.2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </button>

          <div class="filtros__corpo">
            <div class="filtros__topo">
              <h2>Filtros</h2>
              <button
                v-if="totalFiltrosAtivos"
                type="button"
                class="filtros__limpar"
                @click="limparFiltros"
              >
                Limpar
              </button>
            </div>

            <div class="form-grupo">
              <span class="form-rotulo">Categoria</span>
              <SelectCustomizado
                :model-value="filtros.categoria"
                :opcoes="opcoesCategoria"
                placeholder="Todas as categorias"
                @update:model-value="aoMudarCategoria"
              />
            </div>

            <div class="form-grupo">
              <span class="form-rotulo">Especialidade</span>
              <SelectCustomizado
                :model-value="filtros.especialidade"
                :opcoes="opcoesEspecialidade"
                placeholder="Todas as especialidades"
                @update:model-value="(v) => atualizarQuery({ especialidade: String(v) })"
              />
            </div>

            <div class="form-grupo">
              <span class="form-rotulo">Cidade</span>
              <SelectCustomizado
                :model-value="filtros.cidade"
                :opcoes="opcoesCidade"
                placeholder="Todas as cidades"
                @update:model-value="aoMudarCidade"
              />
            </div>

            <div class="form-grupo">
              <span class="form-rotulo">Bairro</span>
              <SelectCustomizado
                :model-value="filtros.bairro"
                :opcoes="opcoesBairro"
                :disabled="!filtros.cidade || !!localizacao"
                :carregando="carregandoBairros"
                :placeholder="filtros.cidade ? 'Todos os bairros' : 'Escolha uma cidade'"
                @update:model-value="(v) => atualizarQuery({ bairro: String(v) })"
              />
            </div>

            <div class="form-grupo">
              <span class="form-rotulo">Avaliação mínima</span>
              <div class="chips-opcoes">
                <button
                  v-for="nota in NOTAS"
                  :key="nota.valor"
                  type="button"
                  class="chip-opcao"
                  :class="{ 'chip-opcao--ativo': filtros.nota === nota.valor }"
                  @click="atualizarQuery({ nota: nota.valor })"
                >
                  <span v-if="nota.valor" aria-hidden="true">★ </span>{{ nota.rotulo }}
                </button>
              </div>
            </div>
          </div>
        </aside>

        <section class="resultados" aria-live="polite">
          <div class="resultados__topo">
            <div>
              <h2 class="resultados__titulo">
                <template v-if="carregando && !resultado">Buscando profissionais…</template>
                <template v-else>
                  {{
                    pluralizar(
                      resultado?.total ?? 0,
                      'profissional encontrado',
                      'profissionais encontrados',
                    )
                  }}
                </template>
              </h2>
              <p v-if="filtros.q" class="resultados__termo">
                para “<strong>{{ filtros.q }}</strong
                >”
              </p>
            </div>
            <MenuOrdenacao v-model="ordem" :opcoes="OPCOES_ORDEM" />
          </div>

          <ErroCarregamento
            v-if="erroCatalogos"
            :mensagem="erroCatalogos"
            @tentar="carregarCatalogos"
          />
          <ErroCarregamento v-if="erroBusca" :mensagem="erroBusca" @tentar="carregar" />
          <p v-if="resultado?.bairroDetectado && localizacao" class="resultados__local">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M12 22s7-6.2 7-12a7 7 0 10-14 0c0 5.8 7 12 7 12z"
                stroke="currentColor"
                stroke-width="2"
                stroke-linejoin="round"
              />
            </svg>
            Mostrando quem atende em
            <strong
              >{{ resultado.bairroDetectado.nome }}, {{ resultado.bairroDetectado.cidade }}</strong
            >, ordenado pela distância.
          </p>

          <EsqueletoCarregando
            v-if="carregando && !resultado"
            :linhas="6"
            altura="17rem"
            :colunas="3"
          />

          <EstadoVazio
            v-else-if="resultado && resultado.itens.length === 0"
            :imagem="buscaVazioImg"
            titulo="Nenhum profissional encontrado"
            texto="Tente outro termo, remova alguns filtros ou procure em uma cidade vizinha."
          >
            <button type="button" class="btn-secundario" @click="limparFiltros">
              Limpar filtros
            </button>
            <RouterLink :to="{ name: 'categorias' }" class="btn-primario">
              Ver categorias
            </RouterLink>
          </EstadoVazio>

          <div
            v-else-if="resultado"
            class="resultados__grade"
            :class="{ 'resultados__grade--carregando': carregando }"
          >
            <CartaoPrestador
              v-for="(prestador, i) in resultado.itens"
              :key="prestador.id"
              :prestador="prestador"
              :style="{ animationDelay: `${Math.min(i, 8) * 40}ms` }"
            />
          </div>
          <nav
            v-if="resultado && (resultado.ultimaPagina ?? 1) > 1"
            aria-label="Paginação dos profissionais"
            class="paginacao-busca"
          >
            <button
              type="button"
              class="btn-secundario"
              :disabled="carregando || filtros.page <= 1"
              @click="atualizarQuery({ page: filtros.page - 1 })"
            >
              Anterior
            </button>
            <span>Página {{ resultado.pagina }} de {{ resultado.ultimaPagina }}</span>
            <button
              type="button"
              class="btn-secundario"
              :disabled="carregando || filtros.page >= (resultado.ultimaPagina ?? 1)"
              @click="atualizarQuery({ page: filtros.page + 1 })"
            >
              Próxima
            </button>
          </nav>
        </section>
      </div>
    </PaginaInterna>
  </LayoutLogado>
</template>

<style scoped>
.paginacao-busca {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  margin-top: 2rem;
}
.busca-grande {
  display: flex;
  align-items: center;
  width: 100%;
  max-width: 44rem;
  height: 3.5rem;
  margin-top: 1rem;
  padding: 0.35rem 0.35rem 0.35rem 1rem;
  border-radius: 1rem;
  background: var(--color-neutral-light-white);
  box-shadow: 0 1rem 2.5rem rgba(12, 10, 48, 0.28);
}

.busca-grande__icone {
  width: 1.2rem;
  height: 1.2rem;
  filter: brightness(0) saturate(100%) invert(22%) sepia(64%) saturate(2400%) hue-rotate(236deg);
  opacity: 0.8;
}

.busca-grande input {
  flex: 1;
  min-width: 0;
  height: 100%;
  padding: 0 0.75rem;
  border: none;
  outline: none;
  background: transparent;
  color: var(--color-neutral-dark);
  font-size: 0.95rem;
}

.busca-grande input::placeholder {
  color: var(--color-neutral-light-dark);
}

.busca-grande__botao {
  height: 100%;
  padding: 0 1.35rem;
  border: none;
  border-radius: 0.75rem;
  background: linear-gradient(135deg, #4d47c3 0%, var(--color-primary-medium) 100%);
  color: var(--color-neutral-light-white);
  font-size: 0.9rem;
  font-weight: 700;
  cursor: pointer;
  transition:
    transform 0.2s ease,
    box-shadow 0.25s ease;
}

.busca-grande__botao:hover {
  transform: translateY(-1px);
  box-shadow: 0 0.75rem 1.5rem rgba(62, 58, 168, 0.35);
}

.busca-localizacao {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  margin-top: 0.35rem;
  padding: 0.4rem 0.85rem;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  color: var(--color-neutral-light-white);
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s ease;
}

.busca-localizacao:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.16);
}

.busca-localizacao--ativa {
  border-color: var(--color-secondary-light);
  background: rgba(45, 180, 135, 0.22);
}

.busca-layout {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.filtros {
  border: 1px solid rgba(201, 211, 227, 0.6);
  border-radius: var(--raio-cartao);
  background: var(--color-neutral-light-white);
  box-shadow: 0 0.5rem 1.5rem rgba(22, 29, 39, 0.04);
}

.filtros__alternar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 1rem 1.15rem;
  border: none;
  background: none;
  color: var(--color-neutral-dark);
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
}

.filtros__alternar svg {
  transition: transform 0.25s ease;
}

.filtros--aberto .filtros__alternar svg {
  transform: rotate(180deg);
}

.filtros__contador {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 1.3rem;
  height: 1.3rem;
  margin-left: 0.35rem;
  border-radius: 999px;
  background: var(--color-primary-medium);
  color: var(--color-neutral-light-white);
  font-size: 0.7rem;
}

.filtros__corpo {
  display: none;
  flex-direction: column;
  gap: 1.1rem;
  padding: 0 1.15rem 1.25rem;
}

.filtros--aberto .filtros__corpo {
  display: flex;
}

.filtros__topo {
  display: none;
  align-items: center;
  justify-content: space-between;
}

.filtros__topo h2 {
  font-size: 1.05rem;
  font-weight: 600;
  color: var(--color-neutral-dark);
}

.filtros__limpar {
  border: none;
  background: none;
  color: var(--color-primary-medium);
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
}

.filtros__limpar:hover {
  text-decoration: underline;
}

.resultados {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  min-width: 0;
}

.resultados__topo {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.resultados__titulo {
  font-size: 1.2rem;
  font-weight: 600;
  color: var(--color-neutral-dark);
}

.resultados__termo {
  font-size: 0.85rem;
  color: var(--color-neutral-lightest);
}

.resultados__local {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem;
  padding: 0.75rem 1rem;
  border-radius: 0.75rem;
  background: var(--color-success-light);
  color: var(--color-success-dark);
  font-size: 0.82rem;
}

.resultados__grade {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(16.5rem, 1fr));
  gap: 1.25rem;
  transition: opacity 0.2s ease;
}

.resultados__grade--carregando {
  opacity: 0.55;
}

@media (min-width: 1024px) {
  .busca-layout {
    display: grid;
    grid-template-columns: 17.5rem minmax(0, 1fr);
    align-items: start;
    gap: 2rem;
  }

  .filtros {
    position: sticky;
    top: 1.5rem;
  }

  .filtros__alternar {
    display: none;
  }

  .filtros__corpo {
    display: flex;
    padding-top: 1.25rem;
  }

  .filtros__topo {
    display: flex;
  }
}
</style>
