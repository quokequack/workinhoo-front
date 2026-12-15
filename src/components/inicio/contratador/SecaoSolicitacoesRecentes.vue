<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import SecaoInicio from '@/components/inicio/SecaoInicio.vue'
import CabecalhoSecao from '@/components/inicio/CabecalhoSecao.vue'
import { listarSolicitacoes } from '@/services/solicitacoes'
import { useAoAlterarDados } from '@/composables/useAoAlterarDados'
import { descreverStatus } from '@/utils/solicitacoes'
import { fotoOuAvatar } from '@/utils/avatar'
import { formatarData } from '@/utils/datas'
import type { Solicitacao } from '@/types/solicitacao'
import solicitacoesVazioImg from '@/assets/images/ilustracoes/solicitacoes-vazio.svg'

const LIMITE = 5

const solicitacoes = ref<Solicitacao[]>([])
const carregado = ref(false)

async function carregar() {
  try {
    solicitacoes.value = await listarSolicitacoes('contratador')
  } catch {
    solicitacoes.value = []
  } finally {
    carregado.value = true
  }
}

onMounted(carregar)
useAoAlterarDados(carregar)

const solicitacoesRecentes = computed(() =>
  [...solicitacoes.value]
    .sort((a, b) => b.criadaEm.localeCompare(a.criadaEm))
    .slice(0, LIMITE)
    .map((solicitacao) => {
      const status = descreverStatus(solicitacao)
      return {
        id: solicitacao.id,
        prestadorId: solicitacao.prestador.id,
        nome: solicitacao.prestador.nome,
        imagem: fotoOuAvatar(solicitacao.prestador.foto, solicitacao.prestador.nome),
        profissao: solicitacao.prestador.profissao,
        servico: solicitacao.servico ?? solicitacao.especialidade,
        data: formatarData(solicitacao.criadaEm),
        status: status.rotulo,
        tom: status.tom,
      }
    }),
)

const temSolicitacoes = computed(() => solicitacoesRecentes.value.length > 0)
</script>

<template>
  <SecaoInicio id="solicitacoes" fundo="claro">
    <CabecalhoSecao
      class="reveal"
      alinhamento="esquerda"
      titulo="Solicitações recentes"
      subtitulo="Acompanhe suas últimas solicitações"
    >
      <template v-if="temSolicitacoes" #acoes>
        <RouterLink :to="{ name: 'solicitacoes' }" class="requests__more">Ver mais &gt;</RouterLink>
      </template>
    </CabecalhoSecao>

    <template v-if="!carregado">
      <div class="requests__grid requests__grid--carregando" aria-hidden="true">
        <div v-for="n in LIMITE" :key="n" class="request-card request-card--esqueleto"></div>
      </div>
    </template>

    <template v-else-if="temSolicitacoes">
      <div class="requests__grid reveal reveal--delay-1">
        <article
          v-for="solicitacao in solicitacoesRecentes"
          :key="solicitacao.id"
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
              <RouterLink
                :to="{ name: 'prestador-sobre', params: { id: solicitacao.prestadorId } }"
                class="request-card__profile-btn"
                >Ver perfil</RouterLink
              >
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
                'request-card__status-wrap--done': solicitacao.tom === 'neutro',
                'request-card__status-wrap--ok': solicitacao.tom === 'sucesso',
                'request-card__status-wrap--info': solicitacao.tom === 'info',
                'request-card__status-wrap--erro': solicitacao.tom === 'erro',
              }"
            >
              <span class="request-card__status-bar"></span>
              <span class="request-card__status-text">{{ solicitacao.status }}</span>
            </div>

            <RouterLink
              :to="{ name: 'solicitacao', params: { id: solicitacao.id } }"
              class="request-card__details"
              >Detalhes</RouterLink
            >
          </div>
        </article>
      </div>
    </template>

    <template v-else>
      <div class="requests__empty reveal reveal--delay-1">
        <img
          :src="solicitacoesVazioImg"
          alt="Nenhuma solicitação recente"
          class="requests__empty-img"
        />

        <div class="requests__empty-content">
          <h3>Você ainda não entrou em contato com nenhum profissional.</h3>
          <p>Explore serviços e encontre prestadores agora mesmo.</p>
          <RouterLink :to="{ name: 'buscar' }" class="requests__empty-btn"
            >Buscar serviços</RouterLink
          >
        </div>
      </div>
    </template>
  </SecaoInicio>
</template>

<style scoped>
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

.requests__grid {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: min(78%, 17rem);
  gap: 0.85rem;
  width: calc(100% + 2rem);
  margin: -0.75rem -1rem -1.5rem;
  padding: 0.75rem 1rem 1.5rem;
  overflow-x: auto;
  scroll-snap-type: x proximity;
  scroll-padding-inline: 1rem;
  scrollbar-width: none;
}

.requests__grid::-webkit-scrollbar {
  display: none;
}

.requests__grid > * {
  scroll-snap-align: start;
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
  text-decoration: none;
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
}

.request-card__status-wrap--done .request-card__status-bar,
.request-card__status-wrap--ok .request-card__status-bar {
  background: var(--color-success-medium);
  box-shadow: 0 0 0.75rem rgba(58, 192, 160, 0.22);
}

.request-card__status-wrap--done .request-card__status-bar {
  animation: none;
}

.request-card__status-wrap--info .request-card__status-bar {
  background: var(--color-primary-light);
  box-shadow: 0 0 0.75rem rgba(107, 104, 202, 0.24);
}

.request-card__status-wrap--erro .request-card__status-bar {
  background: var(--color-error-medium);
  box-shadow: none;
  animation: none;
}

.request-card--esqueleto {
  min-height: 12rem;
  background: linear-gradient(
    100deg,
    rgba(228, 233, 241, 0.6) 30%,
    rgba(245, 247, 250, 0.95) 50%,
    rgba(228, 233, 241, 0.6) 70%
  );
  background-size: 200% 100%;
  animation: carregandoRecentes 1.4s ease-in-out infinite;
}

@keyframes carregandoRecentes {
  from {
    background-position: 100% 0;
  }

  to {
    background-position: -100% 0;
  }
}

.request-card__status-text {
  color: var(--color-neutral-light);
  font-size: 0.75rem;
  font-weight: 500;
  line-height: 0.9rem;
  max-width: 5.5rem;
}

.request-card__details {
  display: inline-flex;
  text-decoration: none;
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
  text-decoration: none;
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

@media (min-width: 768px) {
  .requests__more {
    font-size: 0.875rem;
  }

  .requests__grid {
    grid-auto-flow: row;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    width: 100%;
    margin: 0;
    padding: 0;
    overflow: visible;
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
}

@media (hover: none) {
  .request-card:hover,
  .request-card__details:hover,
  .request-card__profile-btn:hover,
  .requests__more:hover {
    transform: none;
  }

  .request-card:hover .request-card__shine {
    opacity: 0;
    transform: translateX(-130%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .request-card__status-bar,
  .request-card,
  .request-card__shine,
  .request-card__avatar,
  .request-card__profile-btn,
  .request-card__service,
  .request-card__date,
  .request-card__details,
  .requests__more {
    animation: none !important;
    transition: none !important;
  }
}
</style>
