<script setup lang="ts">
import { computed, ref, onMounted, onBeforeUnmount } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useRevelarAoRolar } from '@/composables/useRevelarAoRolar'
import CabecalhoLogado from '@/components/layout/CabecalhoLogado.vue'
import RodapeLogado from '@/components/layout/RodapeLogado.vue'
import { categorias, prestadoresDestaque, solicitacoesRecentes } from '@/mocks/inicioContratador'

import setaCategorias from '@/assets/icons/seta-categorias.svg'
import setaCategoriasVerTodos from '@/assets/icons/seta-ver-todos.svg'
import estrelaPrestadorImg from '@/assets/icons/estrela-card.svg'
import pinLocalizacaoImg from '@/assets/icons/pin-card.svg'
import setaCarrosselImg from '@/assets/icons/seta-carrossel.svg'
import prestadoresVazioImg from '@/assets/images/ilustracoes/prestadores-vazio.webp'
import solicitacoesVazioImg from '@/assets/images/ilustracoes/solicitacoes-vazio.svg'

import criePerfilIcon from '@/assets/icons/beneficio-perfil.svg'
import divulgueIcon from '@/assets/icons/beneficio-divulgar.svg'
import alcanceIcon from '@/assets/icons/beneficio-alcance.svg'

const menuCategoriasIndex = ref(0)
const categoriasPorPaginaDesktop = 7
const cardsPorVezDesktop = 5
const cardCentralIndex = ref(2)

const animandoCategorias = ref(false)
const animandoPrestadores = ref(false)
const direcaoCategorias = ref<'next' | 'prev'>('next')
const direcaoPrestadores = ref<'next' | 'prev'>('next')

const categoriasDesktopViewport = ref<HTMLElement | null>(null)
const prestadoresDesktopViewport = ref<HTMLElement | null>(null)

const DRAG_THRESHOLD = 60

const dragCategorias = {
  ativo: false,
  inicioX: 0,
  deltaX: 0,
}

const dragPrestadores = {
  ativo: false,
  inicioX: 0,
  deltaX: 0,
}

const beneficiosPrestador = [
  {
    titulo: 'Crie um perfil profissional',
    texto: 'Monte seu perfil e apresente suas habilidades para novos clientes.',
    icone: criePerfilIcon,
    classe: 'provider-benefit--green',
  },
  {
    titulo: 'Divulgue seus serviços',
    texto: 'Mostre seus serviços de forma simples e aumente sua visibilidade.',
    icone: divulgueIcon,
    classe: 'provider-benefit--yellow',
  },
  {
    titulo: 'Alcance clientes da sua região',
    texto: 'Conecte-se com pessoas próximas que estão em busca de profissionais como você.',
    icone: alcanceIcon,
    classe: 'provider-benefit--red',
  },
]

const podeVoltarCategorias = computed(() => menuCategoriasIndex.value > 0)
const podeAvancarCategorias = computed(
  () => menuCategoriasIndex.value + categoriasPorPaginaDesktop < categorias.length,
)

const categoriasVisiveisDesktop = computed(() =>
  categorias.slice(
    menuCategoriasIndex.value,
    menuCategoriasIndex.value + categoriasPorPaginaDesktop,
  ),
)

const prestadoresVisiveis = computed(() => {
  const inicio = Math.max(0, cardCentralIndex.value - Math.floor(cardsPorVezDesktop / 2))
  const fim = inicio + cardsPorVezDesktop
  return prestadoresDestaque.slice(inicio, Math.min(fim, prestadoresDestaque.length))
})

const podeVoltarPrestadores = computed(() => cardCentralIndex.value > 2)
const podeAvancarPrestadores = computed(
  () => cardCentralIndex.value < prestadoresDestaque.length - 3,
)

function avancarCategorias() {
  if (!podeAvancarCategorias.value || animandoCategorias.value) return
  direcaoCategorias.value = 'next'
  animandoCategorias.value = true
  menuCategoriasIndex.value += 1
  window.setTimeout(() => {
    animandoCategorias.value = false
  }, 320)
}

function voltarCategorias() {
  if (!podeVoltarCategorias.value || animandoCategorias.value) return
  direcaoCategorias.value = 'prev'
  animandoCategorias.value = true
  menuCategoriasIndex.value -= 1
  window.setTimeout(() => {
    animandoCategorias.value = false
  }, 320)
}

function avancarPrestadores() {
  if (!podeAvancarPrestadores.value || animandoPrestadores.value) return
  direcaoPrestadores.value = 'next'
  animandoPrestadores.value = true
  cardCentralIndex.value += 1
  window.setTimeout(() => {
    animandoPrestadores.value = false
  }, 320)
}

function voltarPrestadores() {
  if (!podeVoltarPrestadores.value || animandoPrestadores.value) return
  direcaoPrestadores.value = 'prev'
  animandoPrestadores.value = true
  cardCentralIndex.value -= 1
  window.setTimeout(() => {
    animandoPrestadores.value = false
  }, 320)
}

function isCentral(prestador: (typeof prestadoresDestaque)[0]) {
  return prestadoresVisiveis.value[Math.floor(cardsPorVezDesktop / 2)]?.nome === prestador.nome
}

const temSolicitacoesRecentes = computed(() => solicitacoesRecentes.length > 0)

function isSolicitacaoConcluida(status: string) {
  return status === 'Serviço concluído'
}

function iniciarDragCategorias(event: MouseEvent) {
  if (window.innerWidth < 768 || animandoCategorias.value) return
  dragCategorias.ativo = true
  dragCategorias.inicioX = event.clientX
  dragCategorias.deltaX = 0
  document.body.style.userSelect = 'none'
  document.body.style.cursor = 'grabbing'
}

function iniciarDragPrestadores(event: MouseEvent) {
  if (window.innerWidth < 768 || animandoPrestadores.value) return
  dragPrestadores.ativo = true
  dragPrestadores.inicioX = event.clientX
  dragPrestadores.deltaX = 0
  document.body.style.userSelect = 'none'
  document.body.style.cursor = 'grabbing'
}

function aoMoverMouse(event: MouseEvent) {
  if (dragCategorias.ativo) {
    dragCategorias.deltaX = event.clientX - dragCategorias.inicioX
  }

  if (dragPrestadores.ativo) {
    dragPrestadores.deltaX = event.clientX - dragPrestadores.inicioX
  }
}

function finalizarDrag() {
  if (dragCategorias.ativo) {
    if (dragCategorias.deltaX <= -DRAG_THRESHOLD) {
      avancarCategorias()
    } else if (dragCategorias.deltaX >= DRAG_THRESHOLD) {
      voltarCategorias()
    }
  }

  if (dragPrestadores.ativo) {
    if (dragPrestadores.deltaX <= -DRAG_THRESHOLD) {
      avancarPrestadores()
    } else if (dragPrestadores.deltaX >= DRAG_THRESHOLD) {
      voltarPrestadores()
    }
  }

  dragCategorias.ativo = false
  dragCategorias.deltaX = 0

  dragPrestadores.ativo = false
  dragPrestadores.deltaX = 0

  document.body.style.userSelect = ''
  document.body.style.cursor = ''
}

function cancelarDragAoSairJanela() {
  if (dragCategorias.ativo || dragPrestadores.ativo) {
    finalizarDrag()
  }
}

const conteudo = ref<HTMLElement | null>(null)
useRevelarAoRolar(conteudo, { classeVisivel: 'reveal--visible', threshold: 0.14 })

const authStore = useAuthStore()
const primeiroNome = computed(() => authStore.user?.nome.split(' ')[0] ?? '')

onMounted(() => {
  window.addEventListener('mousemove', aoMoverMouse)
  window.addEventListener('mouseup', finalizarDrag)
  window.addEventListener('mouseleave', cancelarDragAoSairJanela)
})

onBeforeUnmount(() => {
  window.removeEventListener('mousemove', aoMoverMouse)
  window.removeEventListener('mouseup', finalizarDrag)
  window.removeEventListener('mouseleave', cancelarDragAoSairJanela)
})
</script>

<template>
  <div class="logged-home">
    <CabecalhoLogado />

    <main id="inicio" ref="conteudo" class="logged-main">
      <section class="hero reveal">
        <div class="hero__ambient hero__ambient--one"></div>
        <div class="hero__ambient hero__ambient--two"></div>

        <div class="hero__content">
          <p class="hero__greeting reveal reveal--delay-1">Olá, {{ primeiroNome }}!</p>

          <div class="hero__text-group">
            <h2 class="hero__title reveal reveal--delay-2">
              Precisa de um serviço? Encontre especialistas em minutos.
            </h2>
            <p class="hero__subtitle reveal reveal--delay-3">
              Busque prestadores avaliados, compare perfis e solicite serviços diretamente pela
              plataforma.
            </p>
          </div>

          <div class="hero__actions reveal reveal--delay-4">
            <button type="button" class="btn btn--white">Buscar serviços</button>
            <button type="button" class="btn btn--outline-white">Tornar-se Prestador</button>
          </div>
        </div>
      </section>

      <section id="servicos" class="categories reveal">
        <h2 class="section-title reveal reveal--delay-1">Categorias de Serviços</h2>

        <div class="categories__mobile reveal reveal--delay-2">
          <div class="categories__track">
            <article v-for="categoria in categorias" :key="categoria.nome" class="category-card">
              <img
                class="category-card__icon"
                :src="categoria.imagem"
                :alt="`Ícone da categoria ${categoria.nome}`"
              />
              <h3>{{ categoria.nome }}</h3>
              <p>+ {{ categoria.quantidade }} especialidades</p>
            </article>
          </div>

          <p class="categories__hint">Deslize para ver mais</p>
        </div>

        <div class="categories__desktop reveal reveal--delay-2">
          <div class="categories__carousel">
            <button
              type="button"
              class="categories__arrow"
              :class="{
                'categories__arrow--disabled': !podeVoltarCategorias || animandoCategorias,
              }"
              :disabled="!podeVoltarCategorias || animandoCategorias"
              aria-label="Voltar categorias"
              @click="voltarCategorias"
            >
              <img :src="setaCategorias" alt="" />
            </button>

            <div
              ref="categoriasDesktopViewport"
              class="categories__desktop-viewport"
              @mousedown="iniciarDragCategorias"
            >
              <div
                class="categories__desktop-track"
                :class="{
                  'carousel-track--next': animandoCategorias && direcaoCategorias === 'next',
                  'carousel-track--prev': animandoCategorias && direcaoCategorias === 'prev',
                }"
              >
                <article
                  v-for="categoria in categoriasVisiveisDesktop"
                  :key="categoria.nome"
                  class="category-card"
                >
                  <img
                    class="category-card__icon"
                    :src="categoria.imagem"
                    :alt="`Ícone da categoria ${categoria.nome}`"
                  />
                  <h3>{{ categoria.nome }}</h3>
                  <p>+ {{ categoria.quantidade }} especialidades</p>
                </article>
              </div>
            </div>

            <button
              type="button"
              class="categories__arrow categories__arrow--next"
              :class="{
                'categories__arrow--disabled': !podeAvancarCategorias || animandoCategorias,
              }"
              :disabled="!podeAvancarCategorias || animandoCategorias"
              aria-label="Avançar categorias"
              @click="avancarCategorias"
            >
              <img :src="setaCategorias" alt="" />
            </button>
          </div>
        </div>

        <a href="#" class="section-link reveal reveal--delay-3">
          <span>Ver todos</span>
          <img :src="setaCategoriasVerTodos" alt="" />
        </a>
      </section>

      <section class="featured reveal">
        <div class="section-header section-header--center reveal reveal--delay-1">
          <h2 class="section-title">Prestadores <em>em destaque</em></h2>
          <p class="section-subtitle">Baseado em avaliações e serviços concluídos</p>
        </div>

        <template v-if="prestadoresDestaque.length > 0">
          <div class="featured__mobile reveal reveal--delay-2">
            <div class="featured__track">
              <article
                v-for="prestador in prestadoresDestaque"
                :key="prestador.nome"
                class="provider-card"
              >
                <div class="provider-card__glow"></div>

                <div class="provider-card__info">
                  <div class="provider-card__photo-group">
                    <div class="provider-card__avatar">
                      <img
                        class="provider-card__photo"
                        :src="prestador.imagem"
                        :alt="`Foto de ${prestador.nome}`"
                        width="75"
                        height="75"
                        loading="lazy"
                      />
                    </div>

                    <div class="provider-card__name-group">
                      <h3>{{ prestador.nome }}</h3>
                      <p class="provider-card__role">{{ prestador.profissao }}</p>
                    </div>
                  </div>

                  <div class="provider-card__meta">
                    <div class="provider-card__meta-item">
                      <div class="provider-card__meta-icon provider-card__meta-icon--star">
                        <img :src="estrelaPrestadorImg" alt="" />
                      </div>
                      <div class="provider-card__meta-text">
                        <span class="provider-card__meta-value">{{ prestador.nota }}</span>
                        <span class="provider-card__meta-label"
                          ><b>{{ prestador.avaliacoes }}</b> avaliações</span
                        >
                      </div>
                    </div>

                    <div class="provider-card__meta-item">
                      <div class="provider-card__meta-icon provider-card__meta-icon--pin">
                        <img :src="pinLocalizacaoImg" alt="" />
                      </div>
                      <div class="provider-card__meta-text">
                        <span class="provider-card__meta-value">{{ prestador.localizacao }}</span>
                        <span class="provider-card__meta-label"
                          ><b>{{ prestador.bairros }}</b> bairros</span
                        >
                      </div>
                    </div>
                  </div>
                </div>

                <hr class="provider-card__divider" />

                <div class="provider-card__actions">
                  <button type="button" class="provider-card__btn provider-card__btn--primary">
                    Ver perfil
                  </button>
                </div>
              </article>
            </div>
          </div>

          <div class="featured__desktop reveal reveal--delay-2">
            <div
              ref="prestadoresDesktopViewport"
              class="featured__desktop-viewport"
              @mousedown="iniciarDragPrestadores"
            >
              <div
                class="featured__desktop-track"
                :class="{
                  'carousel-track--next': animandoPrestadores && direcaoPrestadores === 'next',
                  'carousel-track--prev': animandoPrestadores && direcaoPrestadores === 'prev',
                }"
              >
                <article
                  v-for="prestador in prestadoresVisiveis"
                  :key="prestador.nome"
                  class="provider-card"
                  :class="{ 'provider-card--central': isCentral(prestador) }"
                >
                  <div class="provider-card__glow"></div>

                  <div class="provider-card__info">
                    <div class="provider-card__photo-group">
                      <div class="provider-card__avatar">
                        <img
                          class="provider-card__photo"
                          :src="prestador.imagem"
                          :alt="`Foto de ${prestador.nome}`"
                          loading="lazy"
                        />
                      </div>

                      <div class="provider-card__name-group">
                        <h3>{{ prestador.nome }}</h3>
                        <p class="provider-card__role">{{ prestador.profissao }}</p>
                      </div>
                    </div>

                    <div class="provider-card__meta">
                      <div class="provider-card__meta-item">
                        <div class="provider-card__meta-icon provider-card__meta-icon--star">
                          <img :src="estrelaPrestadorImg" alt="" />
                        </div>
                        <div class="provider-card__meta-text">
                          <span class="provider-card__meta-value">{{ prestador.nota }}</span>
                          <span class="provider-card__meta-label"
                            ><b>{{ prestador.avaliacoes }}</b> avaliações</span
                          >
                        </div>
                      </div>

                      <div class="provider-card__meta-item">
                        <div class="provider-card__meta-icon provider-card__meta-icon--pin">
                          <img :src="pinLocalizacaoImg" alt="" />
                        </div>
                        <div class="provider-card__meta-text">
                          <span class="provider-card__meta-value">{{ prestador.localizacao }}</span>
                          <span class="provider-card__meta-label"
                            ><b>{{ prestador.bairros }}</b> bairros</span
                          >
                        </div>
                      </div>
                    </div>
                  </div>

                  <hr class="provider-card__divider" />

                  <div class="provider-card__actions">
                    <button type="button" class="provider-card__btn provider-card__btn--primary">
                      Ver perfil
                    </button>
                    <button type="button" class="provider-card__btn provider-card__btn--outline">
                      Solicitar serviço
                    </button>
                  </div>
                </article>
              </div>
            </div>

            <div class="featured__nav">
              <button
                type="button"
                class="featured__nav-btn featured__nav-btn--prev"
                :disabled="!podeVoltarPrestadores || animandoPrestadores"
                aria-label="Voltar prestadores"
                @click="voltarPrestadores"
              >
                <img :src="setaCarrosselImg" alt="" />
              </button>

              <button
                type="button"
                class="featured__nav-btn featured__nav-btn--next"
                :disabled="!podeAvancarPrestadores || animandoPrestadores"
                aria-label="Avançar prestadores"
                @click="avancarPrestadores"
              >
                <img :src="setaCarrosselImg" alt="" />
              </button>
            </div>
          </div>
        </template>

        <template v-else>
          <div class="featured__empty reveal reveal--delay-2">
            <h3 class="featured__empty-title">Ainda não temos prestadores em destaque</h3>
            <p class="featured__empty-text">
              Estamos cadastrando novos profissionais na plataforma. Em breve você encontrará os
              melhores prestadores da sua região aqui.
            </p>
            <img
              :src="prestadoresVazioImg"
              alt="Nenhum prestador em destaque"
              class="featured__empty-img"
            />
            <button
              type="button"
              class="provider-card__btn provider-card__btn--primary featured__empty-cta"
            >
              Quero ser prestador
            </button>
          </div>
        </template>
      </section>

      <section id="solicitacoes" class="requests reveal">
        <div class="requests__inner">
          <div class="requests__header reveal reveal--delay-1">
            <div class="requests__heading">
              <h2 class="section-title section-title--left">Solicitações recentes</h2>
              <p class="section-subtitle section-subtitle--left">
                Acompanhe suas últimas solicitações
              </p>
            </div>

            <a v-if="temSolicitacoesRecentes" href="#" class="requests__more">Ver mais &gt;</a>
          </div>

          <template v-if="solicitacoesRecentes.length > 0">
            <div class="requests__grid reveal reveal--delay-2">
              <article
                v-for="solicitacao in solicitacoesRecentes"
                :key="`${solicitacao.nome}-${solicitacao.data}`"
                class="request-card"
              >
                <div class="request-card__shine"></div>

                <div class="request-card__top">
                  <div class="request-card__person">
                    <img
                      :src="solicitacao.imagem"
                      :alt="`Foto de ${solicitacao.nome}`"
                      class="request-card__avatar"
                    />
                    <button type="button" class="request-card__profile-btn">Ver perfil</button>
                  </div>

                  <div class="request-card__identity">
                    <h3>{{ solicitacao.nome }}</h3>
                    <p class="request-card__role">{{ solicitacao.profissao }}</p>
                  </div>
                </div>

                <div class="request-card__content">
                  <span class="request-card__service">{{ solicitacao.servico }}</span>
                  <span class="request-card__date">{{ solicitacao.data }}</span>
                </div>

                <hr class="request-card__divider" />

                <div class="request-card__footer">
                  <div
                    class="request-card__status-wrap"
                    :class="{
                      'request-card__status-wrap--done': isSolicitacaoConcluida(solicitacao.status),
                    }"
                  >
                    <span class="request-card__status-bar"></span>
                    <span class="request-card__status-text">{{ solicitacao.status }}</span>
                  </div>

                  <button type="button" class="request-card__details">Detalhes</button>
                </div>
              </article>
            </div>
          </template>

          <template v-else>
            <div class="requests__empty reveal reveal--delay-2">
              <img
                :src="solicitacoesVazioImg"
                alt="Nenhuma solicitação recente"
                class="requests__empty-img"
              />

              <div class="requests__empty-content">
                <h3>Você ainda não entrou em contato com nenhum profissional.</h3>
                <p>Explore serviços e encontre prestadores agora mesmo.</p>
                <button type="button" class="requests__empty-btn">Buscar serviços</button>
              </div>
            </div>
          </template>
        </div>
      </section>

      <section class="provider-cta reveal">
        <div class="provider-cta__inner">
          <div class="provider-cta__heading reveal reveal--delay-1">
            <h2 class="provider-cta__title">
              Transforme sua habilidade em
              <span class="provider-cta__highlight">oportunidades</span>
            </h2>
            <p class="provider-cta__subtitle">
              Cadastre seu perfil e conecte-se com clientes de forma simples e rápida
            </p>
          </div>

          <div class="provider-cta__cards reveal reveal--delay-2">
            <article
              v-for="beneficio in beneficiosPrestador"
              :key="beneficio.titulo"
              class="provider-benefit"
              :class="beneficio.classe"
            >
              <div class="provider-benefit__icon-wrap">
                <img :src="beneficio.icone" :alt="beneficio.titulo" />
              </div>

              <div class="provider-benefit__text">
                <h3>{{ beneficio.titulo }}</h3>
                <p>{{ beneficio.texto }}</p>
              </div>
            </article>
          </div>

          <button type="button" class="provider-cta__btn reveal reveal--delay-3">
            Quero ser prestador &gt;
          </button>
        </div>
      </section>
    </main>

    <RodapeLogado />
  </div>
</template>

<style scoped>
.logged-home {
  background-color: var(--color-neutral-light-white);
}

.logged-main {
  padding: 11rem 0 0;
  background-color: var(--color-neutral-light-white);
}

.hero,
.categories,
.featured,
.requests__inner,
.provider-cta__inner {
  width: min(90%, 75rem);
  margin: 0 auto;
}

.categories,
.featured {
  padding: 3rem 0 0;
}

.featured {
  padding-bottom: 3rem;
}

.section-header {
  display: flex;
  gap: 0.75rem;
}

.section-header--center {
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.section-header--between {
  flex-direction: column;
  align-items: flex-start;
}

.section-title {
  margin: 0;
  color: var(--color-neutral-dark);
  font-size: 1.5rem;
  font-weight: 600;
  line-height: normal;
  text-align: center;
}

.section-title em {
  font-style: normal;
  color: var(--color-primary-medium);
}

.section-title--left {
  text-align: left;
}

.section-subtitle {
  margin: 0;
  color: var(--color-neutral-medium);
  font-size: 0.875rem;
  font-weight: 400;
  text-align: center;
}

.section-subtitle--left {
  text-align: left;
}

.section-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  text-decoration: none;
  color: var(--color-neutral-dark);
  font-size: 0.875rem;
  font-weight: 600;
  line-height: normal;
  transition:
    color 220ms ease,
    transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
    opacity 220ms ease;
}

.section-link:hover {
  color: var(--color-primary-medium);
  transform: translateX(0.1875rem);
}

.section-link:hover img {
  transform: translateX(0.125rem);
}

.section-link img {
  width: 0.375rem;
  height: 0.5625rem;
  transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
}

.hero {
  position: relative;
  display: flex;
  align-items: flex-start;
  padding: 1.5rem;
  min-height: 31.25rem;
  border-radius: 1rem;
  background:
    linear-gradient(270deg, rgba(51, 48, 136, 0.9) 22.49%, rgba(30, 29, 82, 0.96) 134.64%),
    url('@/assets/images/ilustracoes/hero-inicio.webp');
  background-repeat: no-repeat;
  background-position: right center;
  background-size: cover;
  color: var(--color-neutral-light-white);
  overflow: hidden;
  isolation: isolate;
  box-shadow:
    0 0.25rem 1rem rgba(22, 29, 39, 0.12),
    0 1.5rem 3rem rgba(22, 29, 39, 0.12);
}

.hero::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.08) 0%,
    transparent 26%,
    transparent 65%,
    rgba(255, 255, 255, 0.05) 100%
  );
  pointer-events: none;
  z-index: 0;
}

.hero__ambient {
  position: absolute;
  border-radius: 999px;
  filter: blur(12px);
  pointer-events: none;
  opacity: 0.45;
  z-index: 0;
  animation: heroFloat 8s ease-in-out infinite;
}

.hero__ambient--one {
  width: 10rem;
  height: 10rem;
  top: -2rem;
  left: -2rem;
  background: rgba(255, 255, 255, 0.16);
}

.hero__ambient--two {
  width: 12rem;
  height: 12rem;
  right: -3rem;
  bottom: -3rem;
  background: rgba(166, 164, 223, 0.26);
  animation-delay: -2.4s;
}

.hero__content {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: flex-start;
  flex: 1;
  width: 100%;
  gap: 1.5rem;
  position: relative;
  z-index: 1;
}

.hero__greeting {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
  letter-spacing: 0.01em;
}

.hero__text-group {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  width: 100%;
}

.hero__title {
  margin: 0;
  max-width: 18.9375rem;
  font-size: 1.75rem;
  font-weight: 600;
  line-height: 2.375rem;
  color: var(--color-neutral-light-white);
  text-wrap: balance;
}

.hero__subtitle {
  margin: 0;
  font-size: 0.875rem;
  font-weight: 400;
  line-height: 1.375rem;
  color: var(--color-neutral-light-white);
  max-width: 32rem;
}

.hero__actions {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  width: 100%;
}

.btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 3rem;
  padding: 1rem 1.5rem;
  font-size: 0.95rem;
  font-weight: 700;
  border-radius: 0.75rem;
  background: transparent;
  cursor: pointer;
  border: none;
  overflow: hidden;
  isolation: isolate;
  transition:
    transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 260ms cubic-bezier(0.22, 1, 0.36, 1),
    background-color 220ms ease,
    border-color 220ms ease,
    color 220ms ease,
    filter 220ms ease;
}

.btn::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    120deg,
    transparent 0%,
    rgba(255, 255, 255, 0.22) 35%,
    transparent 68%
  );
  transform: translateX(-130%);
  transition: transform 520ms ease;
  z-index: 0;
}

.btn:hover::before {
  transform: translateX(130%);
}

.btn:hover {
  transform: translateY(-0.125rem);
}

.btn:active {
  transform: translateY(0) scale(0.985);
}

.hero .btn {
  width: 100%;
}

.hero .btn--white {
  background: var(--color-neutral-light-white);
  color: var(--color-primary-dark);
  border: 2px solid var(--color-neutral-light-white);
  box-shadow: 0 0.875rem 1.75rem rgba(18, 16, 67, 0.18);
}

.hero .btn--white:hover {
  box-shadow: 0 1.125rem 2.25rem rgba(18, 16, 67, 0.24);
  filter: brightness(1.01);
}

.hero .btn--outline-white {
  background: rgba(255, 255, 255, 0.05);
  color: var(--color-neutral-light-white);
  border: 2px solid rgba(255, 255, 255, 0.88) !important;
  backdrop-filter: blur(10px);
}

.hero .btn--outline-white:hover {
  background: rgba(255, 255, 255, 0.12);
  box-shadow: 0 1rem 2rem rgba(18, 16, 67, 0.18);
}

.categories {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.categories__mobile {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 0.25rem;
  width: 100%;
}

.categories__desktop {
  display: none;
}

.categories__track {
  display: flex;
  gap: 1.25rem;
  overflow-x: auto;
  padding: 1rem 1rem 2rem;
  width: 100%;
  scrollbar-width: none;
  -ms-overflow-style: none;
  scroll-snap-type: x mandatory;
  cursor: grab;
}

.categories__track:active {
  cursor: grabbing;
}

.categories__track::-webkit-scrollbar {
  display: none;
}

.category-card {
  position: relative;
  flex: 0 0 6.6009rem;
  width: 6.6009rem;
  min-height: 5.9408rem;
  padding: 0.6601rem 0.99rem;
  border-radius: 0.75rem;
  background: var(--color-neutral-light-white);
  box-shadow:
    0 0.125rem 0.375rem rgba(0, 0, 0, 0.04),
    0 0.875rem 1.5rem rgba(22, 29, 39, 0.06);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 0.264rem;
  text-align: center;
  scroll-snap-align: start;
  border: 1px solid rgba(201, 211, 227, 0.55);
  transition:
    transform 260ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 260ms cubic-bezier(0.22, 1, 0.36, 1),
    border-color 220ms ease,
    background 220ms ease;
}

.category-card::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    140deg,
    rgba(166, 164, 223, 0.12) 0%,
    transparent 42%,
    transparent 100%
  );
  opacity: 0;
  transition: opacity 240ms ease;
  pointer-events: none;
  border-radius: inherit;
}

.category-card:hover {
  transform: translateY(-0.25rem);
  border-color: rgba(107, 104, 202, 0.3);
  box-shadow:
    0 0.4rem 1rem rgba(22, 29, 39, 0.08),
    0 1.25rem 2rem rgba(22, 29, 39, 0.08);
}

.category-card:hover::before {
  opacity: 1;
}

.category-card:hover .category-card__icon {
  transform: translateY(-0.125rem) scale(1.06);
}

.category-card__icon {
  width: 2.6404rem;
  height: 2.6404rem;
  object-fit: contain;
  flex-shrink: 0;
  transition: transform 260ms cubic-bezier(0.22, 1, 0.36, 1);
}

.category-card h3 {
  margin: 0;
  color: var(--color-neutral-lightest);
  text-align: center;
  font-size: 0.5281rem;
  font-weight: 600;
  line-height: normal;
  transition: color 220ms ease;
}

.category-card:hover h3 {
  color: var(--color-neutral-medium);
}

.category-card p {
  margin: 0;
  color: var(--color-neutral-light-dark);
  text-align: center;
  font-size: 0.3961rem;
  font-weight: 500;
  line-height: normal;
}

.categories__hint {
  display: flex;
  justify-content: flex-end;
  width: 100%;
  padding: 0 1.25rem;
  color: var(--color-neutral-lightest);
  font-size: 0.75rem;
  font-weight: 500;
  line-height: normal;
  opacity: 0.86;
  margin-top: -1.5rem;
}

.featured {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.featured__mobile {
  width: 100%;
}

.featured__desktop {
  display: none;
}

.featured__track {
  display: flex;
  gap: 1rem;
  overflow-x: auto;
  overflow-y: hidden;
  padding: 1rem;
  width: 100%;
  scrollbar-width: none;
  -ms-overflow-style: none;
  scroll-snap-type: x mandatory;
  cursor: grab;
}

.featured__track:active {
  cursor: grabbing;
}

.featured__track::-webkit-scrollbar {
  display: none;
}

.provider-card {
  position: relative;
  flex: 0 0 12.5rem;
  width: 12.5rem;
  padding: 1rem;
  border-radius: 0.9rem;
  background: var(--color-neutral-light-lightest);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  border: 1px solid rgba(201, 211, 227, 0.55);
  scroll-snap-align: start;
  transition:
    transform 280ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 280ms cubic-bezier(0.22, 1, 0.36, 1),
    border-color 220ms ease,
    background 220ms ease,
    opacity 260ms ease;
}

.provider-card__glow {
  position: absolute;
  inset: auto auto -2.5rem -2rem;
  width: 5rem;
  height: 5rem;
  border-radius: 999px;
  background: rgba(107, 104, 202, 0.13);
  filter: blur(18px);
  opacity: 0;
  pointer-events: none;
  transition: opacity 260ms ease;
}

.provider-card:hover {
  transform: translateY(-0.32rem);
  border-color: rgba(107, 104, 202, 0.26);
}

.provider-card:hover .provider-card__glow {
  opacity: 1;
}

.provider-card:hover .provider-card__avatar {
  transform: translateY(-0.1rem) scale(1.04);
  box-shadow:
    0 0.25rem 0.875rem rgba(22, 29, 39, 0.1),
    0 1rem 2rem rgba(22, 29, 39, 0.08);
}

.provider-card__info {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  position: relative;
  z-index: 1;
}

.provider-card__photo-group {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.provider-card__avatar {
  width: 4.5rem;
  height: 4.5rem;
  border-radius: 50%;
  border: 2.5px solid var(--color-primary-medium);
  padding: 3px;
  background: var(--color-neutral-light-white);
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  overflow: hidden;
  transition:
    transform 240ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 260ms cubic-bezier(0.22, 1, 0.36, 1);
}

.provider-card__photo {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
  display: block;
  flex-shrink: 0;
}

.provider-card__name-group {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.2rem;
  text-align: center;
}

.provider-card__name-group h3 {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--color-neutral-dark);
  margin: 0;
  white-space: nowrap;
}

.provider-card__role {
  font-size: 0.6875rem;
  color: var(--color-neutral-lightest);
  margin: 0;
  white-space: nowrap;
}

.provider-card__meta {
  display: flex;
  width: 100%;
  justify-content: space-between;
  align-items: flex-start;
  padding: 0 0.25rem;
}

.provider-card__meta-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
  flex: 1;
}

.provider-card__meta-icon {
  display: flex;
  width: 1.75rem;
  height: 1.75rem;
  justify-content: center;
  align-items: center;
  border-radius: 50%;
  flex-shrink: 0;
  transition:
    transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 220ms ease;
}

.provider-card:hover .provider-card__meta-icon {
  transform: scale(1.06);
  box-shadow: 0 0.5rem 1rem rgba(22, 29, 39, 0.08);
}

.provider-card__meta-icon--star {
  background: var(--color-warning-light);
}

.provider-card__meta-icon--pin {
  background: #e7f4e8;
}

.provider-card__meta-icon img {
  width: 0.9rem;
  height: 0.9rem;
  object-fit: contain;
}

.provider-card__meta-text {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.15rem;
}

.provider-card__meta-value {
  font-size: 0.7rem;
  font-weight: 600;
  color: var(--color-neutral-dark);
  white-space: nowrap;
}

.provider-card__meta-label {
  font-size: 0.6rem;
  color: #778191;
  white-space: nowrap;
}

.provider-card__divider {
  width: 100%;
  height: 1px;
  background: var(--color-neutral-light-dark);
  border: none;
  margin: 0;
  opacity: 0.75;
}

.provider-card__actions {
  display: flex;
  gap: 0.4rem;
  width: 100%;
  position: relative;
  z-index: 1;
}

.provider-card__btn {
  position: relative;
  display: inline-flex;
  justify-content: center;
  align-items: center;
  padding: 0.5rem 0;
  border-radius: 0.5rem;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  border: none;
  white-space: nowrap;
  flex: 1;
  min-width: 0;
  overflow: hidden;
  transition:
    transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 240ms cubic-bezier(0.22, 1, 0.36, 1),
    background 220ms ease,
    border-color 220ms ease,
    color 220ms ease;
}

.provider-card__btn::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    120deg,
    transparent 0%,
    rgba(255, 255, 255, 0.22) 35%,
    transparent 70%
  );
  transform: translateX(-130%);
  transition: transform 480ms ease;
}

.provider-card__btn:hover::before {
  transform: translateX(130%);
}

.provider-card__btn:hover {
  transform: translateY(-0.1rem);
}

.provider-card__btn:active {
  transform: scale(0.985);
}

.provider-card__btn--primary {
  background: var(--color-primary-medium);
  color: var(--color-neutral-light-white);
  box-shadow: 0 0.75rem 1.5rem rgba(62, 58, 168, 0.16);
}

.provider-card__btn--primary:hover {
  background: var(--color-primary-dark);
  box-shadow: 0 1rem 1.75rem rgba(62, 58, 168, 0.24);
}

.provider-card__btn--outline {
  background: transparent;
  color: var(--color-primary-darkest);
  border: 1px solid var(--color-primary-darkest);
}

.provider-card__btn--outline:hover {
  background: rgba(62, 58, 168, 0.06);
  border-color: var(--color-primary-medium);
  color: var(--color-primary-medium);
}

.featured__empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  text-align: center;
  padding: 1.5rem 1rem;
}

.featured__empty-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--color-neutral-dark);
}

.featured__empty-text {
  font-size: 0.875rem;
  color: var(--color-neutral-medium);
  max-width: 20rem;
}

.featured__empty-img {
  width: 10rem;
  height: auto;
}

.featured__empty-cta {
  margin-top: 0.5rem;
  flex: unset;
  width: auto;
  padding: 0.75rem 2rem;
  border-radius: 0.75rem;
}

.requests {
  position: relative;
  background: var(--color-neutral-light-light);
  overflow: hidden;
}

.requests::before {
  content: '';
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at top right, rgba(107, 104, 202, 0.09), transparent 26%),
    radial-gradient(circle at bottom left, rgba(45, 180, 135, 0.08), transparent 20%);
  pointer-events: none;
}

.requests__header {
  display: flex;
  width: 100%;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
}

.requests__heading {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.375rem;
}

.requests__heading .section-title,
.requests__heading .section-subtitle {
  margin: 0;
}

.requests__more {
  color: var(--color-neutral-dark);
  font-size: 0.875rem;
  font-weight: 600;
  line-height: normal;
  text-decoration: none;
  white-space: nowrap;
  flex-shrink: 0;
  align-self: flex-start;
  transition:
    color 220ms ease,
    transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
}

.requests__more:hover {
  color: var(--color-primary-medium);
  transform: translateX(0.15rem);
}

.requests__inner {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 1.5rem;
  padding: 1.5rem 1rem;
}

.requests__grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
  width: 100%;
}

.request-card {
  position: relative;
  display: flex;
  padding: 0.98rem;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.75rem;
  align-self: stretch;
  border-radius: 0.85rem;
  background: var(--color-neutral-light-white);
  border: 1px solid rgba(201, 211, 227, 0.55);
  overflow: hidden;
  transition:
    transform 260ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 260ms cubic-bezier(0.22, 1, 0.36, 1),
    border-color 220ms ease;
}

.request-card__shine {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    120deg,
    transparent 0%,
    rgba(166, 164, 223, 0.12) 34%,
    transparent 68%
  );
  transform: translateX(-130%);
  transition: transform 620ms ease;
  pointer-events: none;
}

.request-card:hover {
  transform: translateY(-0.3rem);
  border-color: rgba(107, 104, 202, 0.26);
  box-shadow:
    0 0.6rem 1.3rem rgba(22, 29, 39, 0.08),
    0 1.5rem 2.6rem rgba(22, 29, 39, 0.08);
}

.request-card:hover .request-card__shine {
  transform: translateX(130%);
}

.request-card__top {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.625rem;
  width: 100%;
}

.request-card__person {
  display: flex;
  width: 100%;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
}

.request-card__avatar {
  width: 3.658rem;
  height: 3.658rem;
  padding: 2px;
  flex-shrink: 0;
  aspect-ratio: 1 / 1;
  border-radius: 50%;
  border: 1.5px solid var(--color-primary-medium);
  object-fit: cover;
  background: var(--color-neutral-light-white);
  transition:
    transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 240ms ease;
}

.request-card:hover .request-card__avatar {
  transform: scale(1.04);
  box-shadow: 0 0.75rem 1.5rem rgba(22, 29, 39, 0.1);
}

.request-card__profile-btn {
  display: inline-flex;
  padding: 0.375rem 0.75rem;
  justify-content: center;
  align-items: center;
  border-radius: 0.55rem;
  border: 1px solid var(--color-primary-darkest);
  background: transparent;
  color: var(--color-primary-darkest);
  font-size: 0.6875rem;
  font-weight: 600;
  line-height: normal;
  cursor: pointer;
  white-space: nowrap;
  transition:
    transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
    background 220ms ease,
    color 220ms ease,
    border-color 220ms ease,
    box-shadow 220ms ease;
}

.request-card__profile-btn:hover {
  transform: translateY(-0.1rem);
  background: rgba(62, 58, 168, 0.06);
  color: var(--color-primary-medium);
  border-color: var(--color-primary-medium);
}

.request-card__identity {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  width: 100%;
}

.request-card__identity h3 {
  margin: 0;
  color: var(--color-neutral-medium);
  font-size: 0.75rem;
  font-weight: 600;
  line-height: normal;
}

.request-card__role {
  margin: 0;
  color: var(--color-neutral-medium);
  font-size: 0.8rem;
  font-weight: 500;
  line-height: normal;
}

.request-card__content {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.35rem;
  width: 100%;
}

.request-card__service,
.request-card__date {
  transition:
    transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 220ms ease,
    background 220ms ease;
}

.request-card:hover .request-card__service,
.request-card:hover .request-card__date {
  transform: translateY(-0.05rem);
  box-shadow: 0 0.4rem 0.8rem rgba(62, 58, 168, 0.08);
}

.request-card__service {
  display: inline-flex;
  align-items: center;
  padding: 0.25rem 0.5rem;
  border-radius: 0.35rem;
  background: var(--color-primary-lightest);
  color: var(--color-neutral-medium);
  font-size: 0.6875rem;
  font-weight: 500;
  line-height: normal;
}

.request-card__date {
  display: inline-flex;
  align-items: center;
  padding: 0.22rem 0.45rem;
  border-radius: 0.35rem;
  background: var(--color-primary-lightest);
  color: var(--color-neutral-medium);
  font-size: 0.625rem;
  font-weight: 500;
  line-height: normal;
}

.request-card__divider {
  width: 100%;
  height: 0.033rem;
  background: var(--color-neutral-light-dark);
  border: none;
  margin: 0;
}

.request-card__footer {
  display: flex;
  width: 100%;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
}

.request-card__status-wrap {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  min-width: 0;
}

.request-card__status-bar {
  width: 0.49rem;
  height: 1.306rem;
  border-radius: 0.78rem;
  background: var(--color-warning-medium);
  flex-shrink: 0;
  box-shadow: 0 0 0.75rem rgba(248, 186, 79, 0.24);
  animation: pulseStatus 2.8s ease-in-out infinite;
}

.request-card__status-wrap--done .request-card__status-bar {
  background: var(--color-success-medium);
  box-shadow: 0 0 0.75rem rgba(58, 192, 160, 0.22);
}

.request-card__status-text {
  color: var(--color-neutral-light);
  font-size: 0.75rem;
  font-weight: 500;
  line-height: 0.72rem;
  max-width: 2rem;
}

.request-card__details {
  display: inline-flex;
  padding: 0.537rem 0.896rem;
  justify-content: center;
  align-items: center;
  border: none;
  border-radius: 0.6rem;
  background: var(--color-primary-medium);
  box-shadow: 0 0.875rem 1.5rem rgba(62, 58, 168, 0.18);
  color: var(--color-neutral-light-white);
  font-size: 0.75rem;
  font-weight: 600;
  line-height: normal;
  cursor: pointer;
  white-space: nowrap;
  transition:
    transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 240ms ease,
    background 220ms ease;
}

.request-card__details:hover {
  transform: translateY(-0.12rem);
  background: var(--color-primary-dark);
  box-shadow: 0 1rem 1.8rem rgba(62, 58, 168, 0.24);
}

.requests__empty {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1.25rem;
  width: 100%;
}

.requests__empty-img {
  display: none;
}

.requests__empty-content {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.875rem;
  width: 100%;
}

.requests__empty-content h3 {
  margin: 0;
  color: var(--color-neutral-dark);
  font-size: 1.75rem;
  font-weight: 600;
  line-height: 2.375rem;
}

.requests__empty-content p {
  margin: 0;
  color: var(--color-neutral-medium);
  font-size: 0.875rem;
  font-weight: 400;
  line-height: normal;
}

.requests__empty-btn {
  display: inline-flex;
  width: 100%;
  min-height: 3rem;
  padding: 0.875rem 1.5rem;
  justify-content: center;
  align-items: center;
  border: none;
  border-radius: 0.75rem;
  background: var(--color-primary-medium);
  color: var(--color-neutral-light-white);
  font-size: 0.95rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 0.875rem 1.5rem rgba(62, 58, 168, 0.18);
  transition:
    transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 240ms ease,
    background 220ms ease;
}

.requests__empty-btn:hover {
  transform: translateY(-0.12rem);
  background: var(--color-primary-dark);
}

.provider-cta {
  padding: 3rem 0;
  background-color: var(--color-neutral-light-lightest);
}

.provider-cta__inner {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 2.5rem;
  padding: 1.5rem 0;
}

.provider-cta__heading {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  text-align: center;
}

.provider-cta__title {
  margin: 0;
  max-width: 48.875rem;
  color: var(--color-neutral-dark);
  text-align: center;
  font-size: clamp(1.875rem, 4vw, 2.5rem);
  font-weight: 600;
  line-height: 1.25;
}

.provider-cta__highlight {
  display: block;
  color: var(--color-primary-medium);
  font-size: clamp(2rem, 4.3vw, 2.625rem);
  font-weight: 600;
  line-height: 1.2;
  animation: softGlow 4.5s ease-in-out infinite;
}

.provider-cta__subtitle {
  margin: 0;
  color: var(--color-neutral-medium);
  text-align: center;
  font-size: clamp(0.875rem, 1.5vw, 1.125rem);
  font-weight: 400;
  line-height: normal;
}

.provider-cta__cards {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  width: 100%;
}

.provider-benefit {
  display: flex;
  width: 100%;
  min-height: 10.5rem;
  padding: 1.75rem 1.5rem;
  align-items: center;
  gap: 1.5rem;
  border-radius: 1rem;
  box-shadow:
    0 0.25rem 0.75rem rgba(0, 0, 0, 0.06),
    0 1.2rem 2.25rem rgba(0, 0, 0, 0.08);
  box-sizing: border-box;
  transition:
    transform 280ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 280ms cubic-bezier(0.22, 1, 0.36, 1),
    filter 240ms ease;
}

.provider-benefit:hover {
  transform: translateY(-0.35rem);
  box-shadow:
    0 0.5rem 1rem rgba(0, 0, 0, 0.08),
    0 1.5rem 2.6rem rgba(0, 0, 0, 0.1);
  filter: saturate(1.02);
}

.provider-benefit:hover .provider-benefit__icon-wrap {
  transform: scale(1.05) rotate(-4deg);
  box-shadow: 0 1rem 1.75rem rgba(22, 29, 39, 0.12);
}

.provider-benefit--green {
  background: linear-gradient(
    90deg,
    var(--color-success-medium) 0%,
    var(--color-secondary-lightest) 100%
  );
}

.provider-benefit--yellow {
  background: linear-gradient(
    90deg,
    var(--color-warning-medium) 0%,
    var(--color-warning-light) 100%
  );
}

.provider-benefit--red {
  background: linear-gradient(90deg, var(--color-error-medium) 0%, #ffb7be 100%);
}

.provider-benefit__icon-wrap {
  display: flex;
  width: 3.75rem;
  height: 3.75rem;
  min-width: 3.75rem;
  flex-shrink: 0;
  justify-content: center;
  align-items: center;
  border-radius: 2.557rem;
  background: var(--color-neutral-light-white);
  box-shadow: 0 0.25rem 0.25rem 0.25rem rgba(0, 0, 0, 0.05);
  transition:
    transform 260ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 260ms ease;
}

.provider-benefit__icon-wrap img {
  width: 1.5rem;
  height: 1.5rem;
  object-fit: contain;
}

.provider-benefit__text {
  display: flex;
  flex: 1;
  min-width: 0;
  flex-direction: column;
  justify-content: center;
  gap: 0.35rem;
}

.provider-benefit__text h3 {
  margin: 0;
  color: var(--color-neutral-medium);
  font-size: 1rem;
  font-weight: 600;
  line-height: 1.5rem;
}

.provider-benefit__text p {
  margin: 0;
  color: var(--color-neutral-medium);
  font-size: 0.875rem;
  font-weight: 400;
  line-height: 1.125rem;
}

.provider-cta__btn {
  position: relative;
  display: inline-flex;
  padding: 0.9rem 1.75rem;
  justify-content: center;
  align-items: center;
  border-radius: 0.85rem;
  border: 2px solid var(--color-primary-darkest);
  background: transparent;
  color: var(--color-primary-darkest);
  font-size: 1rem;
  font-weight: 600;
  line-height: normal;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  transition:
    transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
    background 220ms ease,
    color 220ms ease,
    border-color 220ms ease,
    box-shadow 240ms ease;
}

.provider-cta__btn::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(120deg, transparent 0%, rgba(62, 58, 168, 0.09) 38%, transparent 72%);
  transform: translateX(-130%);
  transition: transform 500ms ease;
}

.provider-cta__btn:hover::before {
  transform: translateX(130%);
}

.provider-cta__btn:hover {
  transform: translateY(-0.12rem);
  background: rgba(62, 58, 168, 0.05);
  border-color: var(--color-primary-medium);
  color: var(--color-primary-medium);
  box-shadow: 0 1rem 1.75rem rgba(62, 58, 168, 0.08);
}

.reveal {
  opacity: 0;
  transform: translateY(2rem);
  transition:
    opacity 0.75s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.75s cubic-bezier(0.22, 1, 0.36, 1);
}

.reveal--visible {
  opacity: 1;
  transform: translateY(0);
}

.reveal--delay-1 {
  transition-delay: 0.08s;
}

.reveal--delay-2 {
  transition-delay: 0.16s;
}

.reveal--delay-3 {
  transition-delay: 0.24s;
}

.reveal--delay-4 {
  transition-delay: 0.32s;
}

@keyframes heroFloat {
  0%,
  100% {
    transform: translate3d(0, 0, 0) scale(1);
  }

  50% {
    transform: translate3d(0, -0.5rem, 0) scale(1.03);
  }
}

@keyframes pulseStatus {
  0%,
  100% {
    transform: scaleY(1);
    opacity: 1;
  }

  50% {
    transform: scaleY(1.08);
    opacity: 0.88;
  }
}

@keyframes softGlow {
  0%,
  100% {
    text-shadow: 0 0 0 rgba(62, 58, 168, 0);
  }

  50% {
    text-shadow: 0 0 1.2rem rgba(62, 58, 168, 0.14);
  }
}

@media (min-width: 768px) {
  .logged-main {
    padding-top: 0rem;
  }

  .section-header--between {
    flex-direction: row;
    justify-content: space-between;
    align-items: flex-start;
    gap: 1.5rem;
  }

  .section-title {
    font-size: 2rem;
  }

  .section-subtitle {
    font-size: 1rem;
  }

  .hero {
    align-items: center;
    min-height: 31.25rem;
    margin-top: 2rem;
    padding: 3rem;
    border-radius: 1.5rem;
    background:
      linear-gradient(
        100deg,
        rgba(30, 29, 82, 1) 35%,
        rgba(51, 48, 136, 0.96) 50%,
        rgba(51, 48, 136, 0.82) 55%,
        rgba(62, 58, 168, 0.45) 70%,
        rgba(62, 58, 168, 0.18) 90%,
        rgba(62, 58, 168, 0.12) 100%
      ),
      url('@/assets/images/ilustracoes/hero-inicio.webp');
    background-repeat: no-repeat;
    background-position: right center;
    background-size: auto 115%;
  }

  .hero__content {
    max-width: 41.625rem;
    gap: 3rem;
    justify-content: center;
  }

  .hero__title {
    max-width: 41.625rem;
    font-size: 2.5rem;
    line-height: 3.4375rem;
  }

  .hero__subtitle {
    max-width: 36.875rem;
    font-size: 1.125rem;
    line-height: 1.875rem;
  }

  .hero__actions {
    flex-direction: row;
    align-items: center;
    justify-content: flex-start;
    width: auto;
  }

  .hero .btn {
    width: auto;
  }

  .categories {
    padding-bottom: 2rem;
    gap: 1rem;
  }

  .categories__mobile {
    display: none;
  }

  .categories__desktop {
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    align-items: center;
    width: 100%;
  }

  .categories__carousel {
    display: flex;
    width: 100%;
    align-items: center;
    justify-content: center;
    gap: 1.5rem;
    padding: 0.575rem 0;
  }

  .categories__desktop-viewport {
    position: relative;
    flex: 1;
    padding: 0.75rem 0;
    overflow: visible;
    cursor: grab;
  }

  .categories__desktop-viewport:active {
    cursor: grabbing;
  }

  .categories__desktop-track {
    position: relative;
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 1rem;
    width: 100%;
    transition:
      transform 300ms cubic-bezier(0.22, 1, 0.36, 1),
      opacity 300ms ease;
    will-change: transform, opacity;
    user-select: none;
  }

  .categories__desktop-track.carousel-track--next {
    animation: desktopTrackNext 300ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  .categories__desktop-track.carousel-track--prev {
    animation: desktopTrackPrev 300ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  .categories__arrow {
    display: flex;
    width: 2.75rem;
    height: 2.75rem;
    padding: 1rem;
    justify-content: center;
    align-items: center;
    flex-shrink: 0;
    border: none;
    border-radius: 0.75rem;
    background: var(--color-primary-medium);
    box-shadow: 0 0.875rem 1.5rem rgba(62, 58, 168, 0.18);
    cursor: pointer;
    transition:
      transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
      box-shadow 240ms ease,
      filter 220ms ease,
      opacity 220ms ease;
  }

  .categories__arrow:hover:not(.categories__arrow--disabled) {
    transform: translateY(-0.12rem);
    box-shadow: 0 1rem 1.8rem rgba(62, 58, 168, 0.24);
    filter: brightness(1.03);
  }

  .categories__arrow img {
    width: 1.25rem;
    height: 1.1875rem;
  }

  .categories__arrow--next img {
    transform: rotate(180deg);
  }

  .categories__arrow--disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .category-card {
    flex: unset;
    width: 100%;
    min-height: 8.5rem;
    padding: 1rem 0.875rem;
    border-radius: 0.9rem;
    gap: 0.5rem;
  }

  .category-card__icon {
    width: 3.25rem;
    height: 3.25rem;
  }

  .category-card h3 {
    font-size: 0.72rem;
  }

  .category-card p {
    font-size: 0.58rem;
  }

  .section-link {
    gap: 0.75rem;
    font-size: 0.875rem;
  }

  .section-link img {
    width: 0.5rem;
    height: 0.75rem;
  }

  .featured {
    width: min(92%, 82rem);
    margin: 0 auto;
    padding: 3.5rem 0;
  }

  .featured__mobile {
    display: none;
  }

  .featured__desktop {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
  }

  .featured__desktop-viewport {
    position: relative;
    width: 100%;
    padding: 1.4rem 0;
    overflow: visible;
    cursor: grab;
  }

  .featured__desktop-viewport:active {
    cursor: grabbing;
  }

  .featured__desktop-track {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 1.25rem;
    width: 100%;
    padding: 1rem 3rem;
    box-sizing: border-box;
    min-height: 24rem;
    transition:
      transform 300ms cubic-bezier(0.22, 1, 0.36, 1),
      opacity 300ms ease;
    will-change: transform, opacity;
    user-select: none;
  }

  .featured__desktop-track.carousel-track--next {
    animation: desktopTrackNext 300ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  .featured__desktop-track.carousel-track--prev {
    animation: desktopTrackPrev 300ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  .featured__desktop .provider-card {
    display: flex;
    width: 14rem;
    min-width: 14rem;
    padding: 1.25rem 0.875rem;
    flex-direction: column;
    align-items: center;
    gap: 1rem;
    flex-shrink: 0;
    border-radius: 1rem;
    background: var(--color-neutral-light-lightest);
    box-shadow: 0 0.5rem 1.2rem rgba(22, 29, 39, 0.06);
    transform: scale(0.94);
    opacity: 0.88;
  }

  .featured__desktop .provider-card--central {
    width: 16rem;
    min-width: 16rem;
    padding: 1.55rem 1.1rem;
    gap: 1.2rem;
    border-radius: 1.08rem;
    background: var(--color-neutral-light-lightest);
    box-shadow:
      0 0.5rem 1.25rem rgba(86, 86, 86, 0.08),
      0 1.4rem 2.4rem rgba(22, 29, 39, 0.08);
    transform: scale(1);
    opacity: 1;
  }

  .featured__desktop .provider-card__avatar {
    width: 4.75rem;
    height: 4.75rem;
  }

  .featured__desktop .provider-card__btn {
    font-size: 0.62rem;
    padding: 0.5rem 0;
  }

  .featured__nav {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 0.5rem;
  }

  .featured__nav-btn {
    display: flex;
    width: 2.75rem;
    height: 2.75rem;
    justify-content: center;
    align-items: center;
    border-radius: 50%;
    border: 1.5px solid var(--color-primary-medium);
    background: var(--color-neutral-light-white);
    box-shadow: 0 0.875rem 1.5rem rgba(22, 29, 39, 0.08);
    cursor: pointer;
    padding: 0;
    transition:
      transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
      box-shadow 240ms ease,
      background 220ms ease,
      border-color 220ms ease,
      opacity 220ms ease;
  }

  .featured__nav-btn:hover:not(:disabled) {
    transform: translateY(-0.12rem);
    background: rgba(62, 58, 168, 0.05);
    border-color: var(--color-primary-light);
  }

  .featured__nav-btn img {
    width: 0.8rem;
    height: auto;
  }

  .featured__nav-btn--prev img {
    transform: rotate(180deg);
  }

  .featured__nav-btn:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  .featured__empty-title {
    font-size: 1.5rem;
  }

  .featured__empty-text {
    max-width: 30rem;
  }

  .featured__empty-img {
    width: 14rem;
  }

  .requests__heading {
    gap: 0.5rem;
  }

  .requests__more {
    font-size: 0.875rem;
  }

  .requests__inner {
    width: min(94%, 84rem);
    gap: 2rem;
    padding: 3rem 2rem;
  }

  .requests__grid {
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 0.9rem;
  }

  .request-card {
    width: 100%;
    min-height: 16.25rem;
    padding: 0.98rem;
    gap: 0.75rem;
    border-radius: 0.9rem;
  }

  .request-card__avatar {
    width: 3.658rem;
    height: 3.658rem;
  }

  .request-card__profile-btn {
    padding: 0.28rem 0.6rem;
    font-size: 0.55rem;
  }

  .request-card__identity h3 {
    font-size: 0.75rem;
  }

  .request-card__role {
    font-size: 0.8rem;
  }

  .request-card__service {
    font-size: 0.65rem;
  }

  .request-card__date {
    font-size: 0.625rem;
  }

  .request-card__status-text {
    font-size: 0.625rem;
    line-height: 0.75rem;
  }

  .request-card__details {
    font-size: 0.6875rem;
    padding: 0.45rem 0.8rem;
  }

  .requests__empty {
    flex-direction: row;
    align-items: center;
    gap: 2.5rem;
    width: 100%;
  }

  .requests__empty-img {
    display: block;
    width: 7.5rem;
    height: auto;
    flex-shrink: 0;
  }

  .requests__empty-content {
    max-width: 32rem;
    gap: 0.875rem;
  }

  .requests__empty-content h3 {
    font-size: 2rem;
    line-height: 2.75rem;
  }

  .requests__empty-content p {
    font-size: 1rem;
  }

  .requests__empty-btn {
    width: auto;
    min-width: 0.9rem;
    padding: 0.875rem 1.5rem;
  }

  .provider-cta {
    padding: 3rem 0 4rem;
  }

  .provider-card:hover {
    transform: translateY(-0.32rem);
    border-color: rgba(107, 104, 202, 0.26);
    box-shadow:
      0 0.5rem 1.25rem rgba(22, 29, 39, 0.08),
      0 1.4rem 2.6rem rgba(22, 29, 39, 0.08);
  }

  .provider-cta__inner {
    width: min(94%, 85rem);
    padding: 1.5rem 2.5rem;
    gap: 4rem;
  }

  .provider-cta__cards {
    flex-direction: row;
    justify-content: space-between;
    align-items: stretch;
    gap: 1rem;
    padding: 1rem 0;
  }

  .provider-benefit {
    flex: 1 1 0;
    width: 0;
    min-width: 0;
    min-height: 12rem;
    padding: 3rem 2rem;
    gap: 1.5rem;
    align-items: center;
  }

  .provider-benefit__icon-wrap {
    width: 3.75rem;
    height: 3.75rem;
    min-width: 3.75rem;
    flex-shrink: 0;
  }

  .provider-benefit__text {
    flex: 1;
    min-width: 0;
    gap: 0.5rem;
  }

  .provider-benefit__text h3 {
    font-size: 1.125rem;
    line-height: 1.875rem;
  }

  .provider-benefit__text p {
    font-size: 1rem;
    line-height: 1.125rem;
  }

  .provider-cta__btn {
    font-size: 1rem;
    padding: 0.75rem 1.5rem;
  }
}

@keyframes desktopTrackNext {
  0% {
    opacity: 0.72;
    transform: translateX(22px);
  }

  100% {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes desktopTrackPrev {
  0% {
    opacity: 0.72;
    transform: translateX(-22px);
  }

  100% {
    opacity: 1;
    transform: translateX(0);
  }
}

@media (hover: none) {
  .category-card:hover,
  .provider-card:hover,
  .request-card:hover,
  .provider-benefit:hover,
  .btn:hover,
  .provider-card__btn:hover,
  .request-card__details:hover,
  .request-card__profile-btn:hover,
  .categories__arrow:hover,
  .featured__nav-btn:hover,
  .provider-cta__btn:hover,
  .section-link:hover,
  .requests__more:hover {
    transform: none;
  }

  .category-card:hover::before,
  .provider-card:hover .provider-card__glow,
  .request-card:hover .request-card__shine {
    opacity: 0;
    transform: translateX(-130%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .reveal,
  .hero__ambient,
  .request-card__status-bar,
  .provider-cta__highlight,
  .btn,
  .btn::before,
  .section-link,
  .section-link img,
  .category-card,
  .category-card::before,
  .category-card__icon,
  .provider-card,
  .provider-card__glow,
  .provider-card__avatar,
  .provider-card__meta-icon,
  .provider-card__btn,
  .provider-card__btn::before,
  .request-card,
  .request-card__shine,
  .request-card__avatar,
  .request-card__profile-btn,
  .request-card__service,
  .request-card__date,
  .request-card__details,
  .requests__more,
  .provider-benefit,
  .provider-benefit__icon-wrap,
  .provider-cta__btn,
  .provider-cta__btn::before,
  .categories__arrow,
  .featured__nav-btn,
  .categories__desktop-track,
  .featured__desktop-track {
    animation: none !important;
    transition: none !important;
  }

  .reveal {
    opacity: 1 !important;
    transform: none !important;
  }
}
</style>
