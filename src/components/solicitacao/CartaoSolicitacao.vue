<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import SeloStatus from '@/components/comum/SeloStatus.vue'
import type { Solicitacao } from '@/types/solicitacao'
import { fotoOuAvatar } from '@/utils/avatar'
import { formatarMoeda } from '@/utils/formatos'
import { tempoRelativo } from '@/utils/datas'
import { descreverStatus, numeroSolicitacao, outraParte, precisaDeAcao } from '@/utils/solicitacoes'

const props = defineProps<{ solicitacao: Solicitacao }>()

const parte = computed(() => outraParte(props.solicitacao))
const status = computed(() => descreverStatus(props.solicitacao))
const acao = computed(() => precisaDeAcao(props.solicitacao))
const subtitulo = computed(() =>
  props.solicitacao.papel === 'contratador' ? props.solicitacao.prestador.profissao : 'Cliente',
)
</script>

<template>
  <RouterLink
    :to="{ name: 'solicitacao', params: { id: solicitacao.id } }"
    class="cartao-solicitacao"
    :class="{ 'cartao-solicitacao--acao': acao }"
  >
    <div class="cartao-solicitacao__pessoa">
      <img
        :src="fotoOuAvatar(parte.foto, parte.nome)"
        :alt="`Foto de ${parte.nome}`"
        class="cartao-solicitacao__avatar"
        loading="lazy"
      />
      <div class="cartao-solicitacao__identidade">
        <strong>{{ parte.nome }}</strong>
        <span>{{ subtitulo }}</span>
      </div>
    </div>

    <div class="cartao-solicitacao__servico">
      <span class="cartao-solicitacao__numero">{{ numeroSolicitacao(solicitacao.id) }}</span>
      <strong>{{ solicitacao.servico ?? solicitacao.especialidade }}</strong>
      <span>
        <template v-if="solicitacao.servico">{{ solicitacao.especialidade }} · </template>
        {{ solicitacao.bairro }}, {{ solicitacao.cidade }}
      </span>
    </div>

    <div class="cartao-solicitacao__estado">
      <SeloStatus :tom="status.tom" :rotulo="status.rotulo" tamanho="p" sem-ponto />
      <span class="cartao-solicitacao__data">{{ tempoRelativo(solicitacao.criadaEm) }}</span>
    </div>

    <div class="cartao-solicitacao__valor">
      <template v-if="solicitacao.resposta">
        <span>Orçamento</span>
        <strong>{{ formatarMoeda(solicitacao.resposta.valor) }}</strong>
      </template>
      <span v-else class="cartao-solicitacao__sem-valor">Sem orçamento</span>
    </div>

    <span class="cartao-solicitacao__seta" aria-hidden="true">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path
          d="M9 6l6 6-6 6"
          stroke="currentColor"
          stroke-width="2.2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </span>

    <span v-if="acao" class="cartao-solicitacao__alerta">Ação necessária</span>
  </RouterLink>
</template>

<style scoped>
.cartao-solicitacao {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 0.9rem 1rem;
  align-items: center;
  padding: 1.1rem 1.15rem;
  border: 1px solid rgba(201, 211, 227, 0.6);
  border-radius: var(--raio-cartao);
  background: var(--color-neutral-light-white);
  color: inherit;
  text-decoration: none;
  overflow: hidden;
  box-shadow: 0 0.375rem 1.125rem rgba(22, 29, 39, 0.04);
  animation: surgir 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
  transition:
    transform 240ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 240ms ease,
    border-color 200ms ease;
}

.cartao-solicitacao::before {
  content: '';
  position: absolute;
  inset: 0 auto 0 0;
  width: 4px;
  background: transparent;
  transition: background 200ms ease;
}

.cartao-solicitacao--acao::before {
  background: linear-gradient(180deg, #4d47c3 0%, var(--color-primary-medium) 100%);
}

.cartao-solicitacao:hover {
  transform: translateY(-0.2rem);
  border-color: rgba(107, 104, 202, 0.32);
  box-shadow:
    0 0.25rem 0.75rem rgba(22, 29, 39, 0.05),
    0 1rem 2rem rgba(22, 29, 39, 0.07);
}

.cartao-solicitacao:focus-visible {
  outline: 3px solid color-mix(in srgb, var(--color-primary-light) 58%, white);
  outline-offset: 2px;
}

.cartao-solicitacao__pessoa {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-width: 0;
}

.cartao-solicitacao__avatar {
  flex-shrink: 0;
  width: 3rem;
  height: 3rem;
  border: 2px solid var(--color-neutral-light-white);
  border-radius: 50%;
  object-fit: cover;
  box-shadow: 0 0 0 2px var(--color-primary-lightest);
}

.cartao-solicitacao__identidade,
.cartao-solicitacao__servico,
.cartao-solicitacao__valor {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.cartao-solicitacao__identidade strong,
.cartao-solicitacao__servico strong {
  overflow: hidden;
  font-size: 0.92rem;
  font-weight: 600;
  color: var(--color-neutral-dark);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cartao-solicitacao__identidade span,
.cartao-solicitacao__servico span:not(.cartao-solicitacao__numero) {
  overflow: hidden;
  font-size: 0.76rem;
  color: var(--color-neutral-lightest);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cartao-solicitacao__pessoa,
.cartao-solicitacao__servico {
  grid-column: 1 / -1;
}

.cartao-solicitacao__numero {
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: var(--color-primary-light);
}

.cartao-solicitacao__estado {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}

.cartao-solicitacao__data {
  font-size: 0.72rem;
  color: var(--color-neutral-light);
}

.cartao-solicitacao__valor {
  align-items: flex-end;
  text-align: right;
}

.cartao-solicitacao__valor span {
  font-size: 0.68rem;
  color: var(--color-neutral-lightest);
}

.cartao-solicitacao__valor strong {
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--color-secondary-darkest);
}

.cartao-solicitacao__valor .cartao-solicitacao__sem-valor {
  font-size: 0.75rem;
  color: var(--color-neutral-light-dark);
}

.cartao-solicitacao__seta {
  display: none;
  align-items: center;
  justify-content: center;
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 50%;
  background: var(--color-neutral-light-lightest);
  color: var(--color-primary-medium);
  transition:
    transform 220ms ease,
    background 220ms ease;
}

.cartao-solicitacao:hover .cartao-solicitacao__seta {
  transform: translateX(3px);
  background: color-mix(in srgb, var(--color-primary-lightest) 30%, white);
}

.cartao-solicitacao__alerta {
  order: -1;
  grid-column: 1 / -1;
  justify-self: start;
  margin-bottom: -0.4rem;
  padding: 0.15rem 0.55rem;
  border-radius: 999px;
  background: var(--color-primary-medium);
  color: var(--color-neutral-light-white);
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.02em;
}

@media (min-width: 900px) {
  .cartao-solicitacao {
    grid-template-columns:
      minmax(12rem, 1.1fr) minmax(12rem, 1.3fr) minmax(11rem, 1fr) minmax(7rem, auto)
      auto;
    padding: 1.1rem 1.25rem 1.1rem 1.5rem;
  }

  .cartao-solicitacao__pessoa,
  .cartao-solicitacao__servico {
    grid-column: auto;
  }

  .cartao-solicitacao__estado {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.3rem;
  }

  .cartao-solicitacao__seta {
    display: flex;
  }

  .cartao-solicitacao__alerta {
    top: 0.5rem;
    right: auto;
    left: 1.5rem;
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .cartao-solicitacao,
  .cartao-solicitacao__seta {
    animation: none;
    transition: none;
  }
}
</style>
