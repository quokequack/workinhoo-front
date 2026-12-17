<script setup lang="ts">
import ErroCarregamento from '@/components/comum/ErroCarregamento.vue'

import { computed, onMounted, ref } from 'vue'
import LayoutLogado from '@/components/layout/LayoutLogado.vue'
import PaginaInterna from '@/components/comum/PaginaInterna.vue'
import EsqueletoCarregando from '@/components/comum/EsqueletoCarregando.vue'
import { listarCategorias } from '@/services/catalogo'
import type { CategoriaServico } from '@/types/catalogo'
import { normalizarBusca, pluralizar } from '@/utils/formatos'

const categorias = ref<CategoriaServico[]>([])
const erro = ref('')
const carregando = ref(true)
const filtro = ref('')

const especialidades = computed(() =>
  categorias.value
    .flatMap((c) => c.especialidades)
    .filter((e) => normalizarBusca(e.nome).includes(normalizarBusca(filtro.value)))
    .sort((a, b) => a.nome.localeCompare(b.nome)),
)

const porLetra = computed(() => {
  const grupos = new Map<string, typeof especialidades.value>()
  for (const especialidade of especialidades.value) {
    const letra = normalizarBusca(especialidade.nome).charAt(0).toUpperCase()
    grupos.set(letra, [...(grupos.get(letra) ?? []), especialidade])
  }
  return [...grupos.entries()]
})

async function carregar() {
  erro.value = ''
  carregando.value = true
  try {
    categorias.value = await listarCategorias()
  } catch {
    erro.value = 'Não foi possível carregar as categorias.'
  } finally {
    carregando.value = false
  }
}
onMounted(carregar)
</script>

<template>
  <LayoutLogado>
    <PaginaInterna
      titulo="Categorias"
      sobretitulo="Explore"
      subtitulo="Navegue pelas áreas de atuação, conheça os mais bem avaliados de cada uma e encontre o serviço que você precisa."
    >
      <template #titulo>Todas as <em>categorias</em> de serviços</template>

      <EsqueletoCarregando v-if="carregando" :linhas="6" altura="12rem" :colunas="3" />

      <ErroCarregamento v-else-if="erro" :mensagem="erro" @tentar="carregar" />
      <div v-else class="categorias-grade">
        <RouterLink
          v-for="(categoria, i) in categorias"
          :key="categoria.slug"
          :to="{ name: 'categoria', params: { slug: categoria.slug } }"
          class="cartao-categoria"
          :style="{ animationDelay: `${i * 45}ms` }"
        >
          <span class="cartao-categoria__icone">
            <img :src="categoria.imagem" alt="" />
          </span>
          <span class="cartao-categoria__textos">
            <strong>{{ categoria.nome }}</strong>
            <span>{{ categoria.descricao }}</span>
          </span>
          <span class="cartao-categoria__rodape">
            <span>{{
              pluralizar(categoria.especialidades.length, 'especialidade', 'especialidades')
            }}</span>
            <span class="cartao-categoria__ponto" aria-hidden="true">•</span>
            <span>
              {{ pluralizar(categoria.totalPrestadores, 'profissional', 'profissionais') }}
            </span>
          </span>
          <span class="cartao-categoria__seta" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path
                d="M5 12h14M13 6l6 6-6 6"
                stroke="currentColor"
                stroke-width="2.2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </span>
        </RouterLink>
      </div>

      <section v-if="!carregando" class="indice">
        <div class="indice__topo">
          <div>
            <h2>Especialidades de A a Z</h2>
            <p>Vá direto para a especialidade que você procura.</p>
          </div>
          <input
            v-model="filtro"
            type="search"
            class="form-input indice__filtro"
            placeholder="Filtrar especialidades"
            aria-label="Filtrar especialidades"
          />
        </div>

        <p v-if="!porLetra.length" class="indice__vazio">
          Nenhuma especialidade corresponde a “{{ filtro }}”.
        </p>

        <div class="indice__grupos">
          <div v-for="[letra, itens] in porLetra" :key="letra" class="indice__grupo">
            <span class="indice__letra">{{ letra }}</span>
            <div class="indice__itens">
              <RouterLink
                v-for="especialidade in itens"
                :key="especialidade.id"
                :to="{ name: 'buscar', query: { especialidade: String(especialidade.id) } }"
                class="indice__item"
              >
                {{ especialidade.nome }}
              </RouterLink>
            </div>
          </div>
        </div>
      </section>
    </PaginaInterna>
  </LayoutLogado>
</template>

<style scoped>
.categorias-grade {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(17rem, 1fr));
  gap: 1.25rem;
}

.cartao-categoria {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1.4rem 1.4rem 1.25rem;
  border: 1px solid rgba(201, 211, 227, 0.55);
  border-radius: var(--raio-cartao);
  background: var(--color-neutral-light-white);
  color: inherit;
  text-decoration: none;
  overflow: hidden;
  box-shadow:
    0 0.125rem 0.375rem rgba(0, 0, 0, 0.03),
    0 0.875rem 1.5rem rgba(22, 29, 39, 0.05);
  animation: surgir 0.5s cubic-bezier(0.22, 1, 0.36, 1) both;
  transition:
    transform 260ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 260ms cubic-bezier(0.22, 1, 0.36, 1),
    border-color 220ms ease;
}

.cartao-categoria::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: linear-gradient(140deg, rgba(166, 164, 223, 0.16) 0%, transparent 45%);
  opacity: 0;
  pointer-events: none;
  transition: opacity 240ms ease;
}

.cartao-categoria:hover {
  transform: translateY(-0.3rem);
  border-color: rgba(107, 104, 202, 0.3);
  box-shadow:
    0 0.4rem 1rem rgba(22, 29, 39, 0.08),
    0 1.25rem 2rem rgba(22, 29, 39, 0.08);
}

.cartao-categoria:hover::before {
  opacity: 1;
}

.cartao-categoria__icone {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 4rem;
  height: 4rem;
  border-radius: 1rem;
  background: var(--color-neutral-light-lightest);
  transition: transform 260ms cubic-bezier(0.22, 1, 0.36, 1);
}

.cartao-categoria:hover .cartao-categoria__icone {
  transform: translateY(-0.125rem) scale(1.06) rotate(-3deg);
}

.cartao-categoria__icone img {
  width: 2.75rem;
  height: 2.75rem;
  object-fit: contain;
}

.cartao-categoria__textos {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}

.cartao-categoria__textos strong {
  font-size: 1.05rem;
  font-weight: 600;
  color: var(--color-neutral-dark);
}

.cartao-categoria__textos span {
  font-size: 0.84rem;
  line-height: 1.5;
  color: var(--color-neutral-medium);
}

.cartao-categoria__rodape {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem;
  margin-top: auto;
  padding-right: 2.5rem;
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--color-primary-medium);
}

.cartao-categoria__ponto {
  color: var(--color-neutral-light-dark);
}

.cartao-categoria__seta {
  position: absolute;
  right: 1.1rem;
  bottom: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 50%;
  background: var(--color-primary-medium);
  color: var(--color-neutral-light-white);
  box-shadow: 0 0.5rem 1rem rgba(62, 58, 168, 0.25);
  transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
}

.cartao-categoria:hover .cartao-categoria__seta {
  transform: translateX(3px);
}

.indice {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  margin-top: 1rem;
  padding: 1.75rem 1.5rem;
  border-radius: 1.25rem;
  background: var(--color-neutral-light-lightest);
}

.indice__topo {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem;
}

.indice__topo h2 {
  font-size: 1.35rem;
  font-weight: 600;
  color: var(--color-neutral-dark);
}

.indice__topo p {
  font-size: 0.875rem;
  color: var(--color-neutral-medium);
}

.indice__filtro {
  width: min(100%, 18rem);
}

.indice__vazio {
  font-size: 0.875rem;
  color: var(--color-neutral-lightest);
}

.indice__grupos {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr));
  gap: 1.25rem 2rem;
}

.indice__grupo {
  display: flex;
  gap: 0.9rem;
}

.indice__letra {
  flex-shrink: 0;
  width: 2rem;
  font-size: 1.4rem;
  font-weight: 700;
  line-height: 1.2;
  color: var(--color-primary-lightest);
}

.indice__itens {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  padding-top: 0.2rem;
}

.indice__item {
  width: fit-content;
  font-size: 0.88rem;
  font-weight: 500;
  color: var(--color-neutral-medium);
  text-decoration: none;
  transition:
    color 0.2s ease,
    transform 0.2s ease;
}

.indice__item:hover {
  color: var(--color-primary-medium);
  transform: translateX(3px);
}

@media (min-width: 768px) {
  .indice {
    padding: 2.25rem 2.5rem;
  }
}
</style>
