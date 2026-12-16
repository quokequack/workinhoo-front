<script setup lang="ts">
import ErroCarregamento from '@/components/comum/ErroCarregamento.vue'

import { computed, onMounted, ref } from 'vue'
import SecaoInicio from '@/components/inicio/SecaoInicio.vue'
import CabecalhoSecao from '@/components/inicio/CabecalhoSecao.vue'
import SeloStatus from '@/components/comum/SeloStatus.vue'
import { listarSolicitacoes } from '@/services/solicitacoes'
import { useAoAlterarDados } from '@/composables/useAoAlterarDados'
import { descreverStatus } from '@/utils/solicitacoes'
import { fotoOuAvatar } from '@/utils/avatar'
import { formatarData } from '@/utils/datas'
import type { Solicitacao } from '@/types/solicitacao'
import solicitacoesVazioImg from '@/assets/images/ilustracoes/solicitacoes-vazio.svg'

const LIMITE = 5

const solicitacoes = ref<Solicitacao[]>([])
const erro = ref('')
const carregado = ref(false)

async function carregar() {
  erro.value = ''
  carregado.value = false
  try {
    solicitacoes.value = await listarSolicitacoes('contratador')
  } catch {
    erro.value = 'Não foi possível carregar suas solicitações.'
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

    <ErroCarregamento v-if="erro" :mensagem="erro" @tentar="carregar" />
    <template v-else-if="!carregado">
      <div class="requests__grid requests__grid--carregando" aria-hidden="true">
        <div v-for="n in LIMITE" :key="n" class="request-card request-card--esqueleto"></div>
      </div>
    </template>

    <template v-else-if="temSolicitacoes">
      <div class="requests__grid reveal reveal--delay-1">
        <RouterLink
          v-for="solicitacao in solicitacoesRecentes"
          :key="solicitacao.id"
          :to="{ name: 'solicitacao', params: { id: solicitacao.id } }"
          class="request-card"
          :class="`request-card--${solicitacao.tom}`"
        >
          <span class="request-card__faixa" aria-hidden="true"></span>

          <div class="request-card__person">
            <img
              :src="solicitacao.imagem"
              :alt="`Foto de ${solicitacao.nome}`"
              class="request-card__avatar"
            />
            <div class="request-card__identity">
              <h3>{{ solicitacao.nome }}</h3>
              <p class="request-card__role">{{ solicitacao.profissao }}</p>
            </div>
          </div>

          <div class="request-card__content">
            <span class="request-card__rotulo">Serviço</span>
            <strong class="request-card__service">{{ solicitacao.servico }}</strong>
            <span class="request-card__date">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect
                  x="3"
                  y="5"
                  width="18"
                  height="16"
                  rx="3"
                  stroke="currentColor"
                  stroke-width="2"
                />
                <path
                  d="M3 10h18M8 3v4M16 3v4"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                />
              </svg>
              {{ solicitacao.data }}
            </span>
          </div>

          <div class="request-card__footer">
            <SeloStatus :tom="solicitacao.tom" :rotulo="solicitacao.status" tamanho="p" sem-ponto />
            <span class="request-card__seta" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path
                  d="M5 12h14M13 6l6 6-6 6"
                  stroke="currentColor"
                  stroke-width="2.2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </span>
          </div>
        </RouterLink>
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
  height: 100%;
  padding: 1.1rem 1.1rem 1rem;
  flex-direction: column;
  gap: 1rem;
  border-radius: var(--raio-cartao);
  background: var(--color-neutral-light-white);
  border: 1px solid rgba(201, 211, 227, 0.6);
  box-shadow: 0 0.35rem 1rem rgba(22, 29, 39, 0.04);
  color: inherit;
  text-decoration: none;
  overflow: hidden;
  --tom: var(--color-warning-medium);
  transition:
    transform 260ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 260ms cubic-bezier(0.22, 1, 0.36, 1),
    border-color 220ms ease;
}

.request-card--info {
  --tom: var(--color-primary-light);
}

.request-card--sucesso {
  --tom: var(--color-success-medium);
}

.request-card--neutro {
  --tom: var(--color-neutral-light-dark);
}

.request-card--erro {
  --tom: var(--color-error-medium);
}

.request-card__faixa {
  position: absolute;
  inset: 0 0 auto;
  height: 0.22rem;
  background: var(--tom);
}

.request-card:hover {
  transform: translateY(-0.3rem);
  border-color: rgba(107, 104, 202, 0.3);
  box-shadow:
    0 0.6rem 1.3rem rgba(22, 29, 39, 0.07),
    0 1.5rem 2.6rem rgba(62, 58, 168, 0.1);
}

.request-card:focus-visible {
  outline: none;
  box-shadow: var(--anel-foco);
}

.request-card__person {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  min-width: 0;
}

.request-card__avatar {
  width: 2.75rem;
  height: 2.75rem;
  padding: 2px;
  flex-shrink: 0;
  border-radius: 50%;
  border: 1.5px solid var(--color-primary-medium);
  object-fit: cover;
  background: var(--color-neutral-light-white);
}

.request-card__identity {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  min-width: 0;
}

.request-card__identity h3 {
  margin: 0;
  overflow: hidden;
  color: var(--color-neutral-dark);
  font-size: 0.875rem;
  font-weight: 600;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.request-card__role {
  margin: 0;
  overflow: hidden;
  color: var(--color-neutral-lightest);
  font-size: 0.75rem;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.request-card__content {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 0.3rem;
  padding: 0.8rem 0.85rem;
  border-radius: 0.75rem;
  background: var(--color-neutral-light-lightest);
}

.request-card__rotulo {
  color: var(--color-neutral-lightest);
  font-size: 0.65rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.request-card__service {
  display: -webkit-box;
  overflow: hidden;
  color: var(--color-primary-darkest);
  font-size: 0.9rem;
  font-weight: 600;
  line-height: 1.3;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.request-card__date {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  margin-top: auto;
  padding-top: 0.25rem;
  color: var(--color-neutral-light);
  font-size: 0.72rem;
  font-weight: 500;
}

.request-card__date svg {
  width: 0.8rem;
  height: 0.8rem;
}

.request-card__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  min-width: 0;
}

.request-card__footer :deep(.selo-status) {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.request-card__seta {
  display: inline-flex;
  width: 2rem;
  height: 2rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: var(--color-primary-medium);
  color: var(--color-neutral-light-white);
  box-shadow: 0 0.5rem 1rem rgba(62, 58, 168, 0.22);
  transition:
    transform 240ms cubic-bezier(0.22, 1, 0.36, 1),
    background 220ms ease;
}

.request-card__seta svg {
  width: 0.95rem;
  height: 0.95rem;
}

.request-card:hover .request-card__seta {
  transform: translateX(0.15rem);
  background: var(--color-primary-dark);
}

.request-card--esqueleto {
  min-height: 15rem;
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

@media (min-width: 1100px) {
  .requests__grid {
    grid-auto-flow: row;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    width: 100%;
    margin: 0;
    padding: 0;
    overflow: visible;
    gap: 0.9rem;
  }
}

@media (min-width: 768px) {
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
  .requests__more:hover {
    transform: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .request-card,
  .request-card__seta,
  .requests__more {
    animation: none !important;
    transition: none !important;
  }
}
</style>
