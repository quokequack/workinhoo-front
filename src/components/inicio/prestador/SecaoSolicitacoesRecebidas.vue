<script setup lang="ts">
import { computed, ref } from 'vue'
import SecaoInicio from '@/components/inicio/SecaoInicio.vue'
import CabecalhoSecao from '@/components/inicio/CabecalhoSecao.vue'
import MenuOrdenacao from '@/components/comum/MenuOrdenacao.vue'
import ModalResponderSolicitacao from '@/components/orcamento/ModalResponderSolicitacao.vue'
import type { Solicitacao } from '@/types/solicitacao'
import { solicitacoes } from '@/mocks/inicioPrestador'
import { dataParaTimestamp } from '@/utils/datas'
import solicitacoesVazioImg from '@/assets/images/ilustracoes/solicitacoes-recebidas-vazio.webp'
import arrowRightIcon from '@/assets/icons/responder.svg'

type Ordem = 'recentes' | 'antigas'

const opcoesOrdem = [
  { valor: 'recentes', rotulo: 'Mais recentes' },
  { valor: 'antigas', rotulo: 'Mais antigas' },
] as const

const ordem = ref<Ordem>('recentes')
const temSolicitacoes = solicitacoes.length > 0

const solicitacoesOrdenadas = computed(() =>
  [...solicitacoes].sort((a, b) => {
    const diferenca = dataParaTimestamp(a.dataRecebida) - dataParaTimestamp(b.dataRecebida)
    return ordem.value === 'antigas' ? diferenca : -diferenca
  }),
)

const solicitacaoSelecionada = ref<Solicitacao | null>(null)
const modalAberto = ref(false)

function abrirResposta(sol: (typeof solicitacoes)[number]) {
  solicitacaoSelecionada.value = {
    clienteNome: sol.clienteNome,
    dataRecebida: sol.dataRecebida,
    servicoSolicitado: sol.servicoSolicitado,
    localAtendimento: sol.localAtendimento,
    faixaHorario: sol.faixaHorario,
    descricao: sol.descricao,
  }
  modalAberto.value = true
}
</script>

<template>
  <SecaoInicio id="solicitacoes" fundo="claro">
    <CabecalhoSecao
      class="reveal"
      alinhamento="esquerda"
      titulo="Solicitações recebidas"
      subtitulo="Veja os pedidos de orçamento enviados ao seu perfil"
    >
      <template v-if="temSolicitacoes" #acoes>
        <MenuOrdenacao v-model="ordem" :opcoes="opcoesOrdem" />
      </template>
    </CabecalhoSecao>

    <template v-if="temSolicitacoes">
      <div class="requests-list reveal reveal--delay-1">
        <article v-for="sol in solicitacoesOrdenadas" :key="sol.clienteNome" class="request-item">
          <div class="request-item__avatar-wrap">
            <img :src="sol.imagem" :alt="sol.clienteNome" class="request-item__avatar" />
          </div>

          <div class="request-item__info">
            <h3 class="request-item__name">{{ sol.clienteNome }}</h3>
            <p class="request-item__detail">
              Serviço solicitado: <strong>{{ sol.servicoSolicitado }}</strong>
            </p>
            <p class="request-item__detail">
              Recebida em: <strong>{{ sol.dataRecebida }}</strong>
            </p>
            <p class="request-item__detail">
              Status: <strong>{{ sol.status }}</strong>
            </p>
          </div>

          <button type="button" class="respond-btn" @click="abrirResposta(sol)">
            Responder
            <img :src="arrowRightIcon" alt="" class="respond-btn__icon" />
          </button>
        </article>
      </div>
    </template>

    <template v-else>
      <div class="requests-empty reveal reveal--delay-1">
        <img :src="solicitacoesVazioImg" alt="" class="requests-empty__img" />
        <div class="requests-empty__text">
          <h3>Nenhuma solicitação recebida</h3>
          <p>Quando clientes solicitarem orçamentos para seus serviços, eles aparecerão aqui</p>
        </div>
      </div>
    </template>

    <ModalResponderSolicitacao
      :aberto="modalAberto"
      :solicitacao="solicitacaoSelecionada"
      @fechar="modalAberto = false"
      @enviado="modalAberto = false"
    />
  </SecaoInicio>
</template>

<style scoped>
.requests-list {
  background: var(--color-neutral-light-white);
  border: 0.0625rem solid var(--color-neutral-light-light);
  border-radius: 1rem;
  height: 27rem;
  overflow-y: auto;
  box-shadow:
    0 0.0625rem 0.1875rem rgba(22, 29, 39, 0.06),
    0 0.5rem 1.5rem rgba(22, 29, 39, 0.04);
  scrollbar-width: thin;
  scrollbar-color: var(--color-primary-medium) var(--color-neutral-light-lightest);
}

.requests-list::-webkit-scrollbar {
  width: 0.375rem;
}

.requests-list::-webkit-scrollbar-track {
  background: var(--color-neutral-light-lightest);
  border-radius: 9999px;
  margin-block: 0.5rem;
}

.requests-list::-webkit-scrollbar-thumb {
  background: var(--color-primary-medium);
  border-radius: 9999px;
}

.request-item {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  padding: 1.25rem 1.5rem;
  border-bottom: 0.0625rem solid var(--color-neutral-light-light);
  transition: background 180ms ease;
}

.request-item:last-child {
  border-bottom: none;
}

.request-item:hover {
  background: var(--color-neutral-light-lightest);
}

.request-item__avatar-wrap {
  width: 6.5rem;
  height: 6.5rem;
  border-radius: 0.5rem;
  overflow: hidden;
  flex-shrink: 0;
  background: var(--color-neutral-light-light);
}

.request-item__avatar {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  display: block;
}

.request-item__info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.1875rem;
}

.request-item__name {
  font-size: 1rem;
  font-weight: 700;
  color: var(--color-neutral-dark);
  margin: 0 0 0.25rem;
}

.request-item__detail {
  font-size: 0.8125rem;
  color: var(--color-neutral-light);
  margin: 0;
  font-weight: 500;
}

.request-item__detail strong {
  color: var(--color-primary-dark);
  font-weight: 600;
}

.respond-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.8rem;
  padding: 0.75rem 3rem;
  border: none;
  border-radius: 0.5rem;
  background: var(--color-primary-dark);
  color: var(--color-neutral-light-white);
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  transition:
    transform 180ms ease,
    background 180ms ease,
    box-shadow 180ms ease;
}

.respond-btn:hover {
  background: var(--color-primary-medium);
  transform: translateY(-0.0625rem);
  box-shadow: 0 0.5rem 1rem rgba(62, 58, 168, 0.25);
}

.respond-btn:active {
  transform: scale(0.985);
}

.respond-btn__icon {
  width: 0.725rem;
  height: 0.725rem;
  filter: brightness(10);
  flex-shrink: 0;
}

.requests-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  padding: 2.5rem 1rem;
  text-align: center;
  background: var(--color-neutral-light-white);
  border-radius: 1rem;
  border: 1px solid rgba(201, 211, 227, 0.55);
}

.requests-empty__img {
  width: 7.5rem;
  height: auto;
}

.requests-empty__text h3 {
  font-size: 1.0625rem;
  font-weight: 600;
  color: var(--color-neutral-dark);
  margin: 0 0 0.375rem;
}

.requests-empty__text p {
  font-size: 0.875rem;
  color: var(--color-neutral-lightest);
  margin: 0;
  max-width: 22rem;
}

@media (max-width: 48rem) {
  .request-item {
    flex-wrap: wrap;
    gap: 0.875rem;
    padding: 1rem 1.125rem;
  }

  .request-item__avatar-wrap {
    width: 4.5rem;
    height: 4.5rem;
  }

  .respond-btn {
    flex: 0 0 100%;
    padding: 0.625rem 1rem;
    justify-content: center;
  }
}

@media (min-width: 768px) {
  .request-item {
    padding: 1.25rem 1.5rem;
    gap: 1.25rem;
  }

  .request-item__avatar {
    width: 6.5rem;
    height: 6.5rem;
  }

  .request-item__name {
    font-size: 1rem;
  }
}

@media (hover: none) {
  .request-item:hover,
  .respond-btn:hover {
    transform: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .request-item,
  .respond-btn {
    animation: none !important;
    transition: none !important;
  }
}
</style>
