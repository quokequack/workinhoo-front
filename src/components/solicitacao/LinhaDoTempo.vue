<script setup lang="ts">
import { computed } from 'vue'
import type { Solicitacao } from '@/types/solicitacao'
import { formatarDataHora } from '@/utils/datas'
import { formatarMoeda } from '@/utils/formatos'

const props = defineProps<{ solicitacao: Solicitacao }>()

type Estado = 'feito' | 'atual' | 'pendente' | 'erro'

interface Etapa {
  titulo: string
  texto: string
  data: string | null
  estado: Estado
}

const etapas = computed<Etapa[]>(() => {
  const s = props.solicitacao
  const ehContratador = s.papel === 'contratador'
  const prestador = s.prestador.nome.split(' ')[0]
  const cliente = s.contratador.nome.split(' ')[0]

  const lista: Etapa[] = [
    {
      titulo: 'Solicitação enviada',
      texto: ehContratador
        ? `Você pediu um orçamento para ${prestador}.`
        : `${cliente} pediu um orçamento.`,
      data: s.criadaEm,
      estado: 'feito',
    },
  ]

  if (s.status === 'cancelada' && !s.resposta) {
    lista.push({
      titulo: 'Solicitação cancelada',
      texto: ehContratador ? 'Você cancelou antes do orçamento.' : 'O cliente cancelou o pedido.',
      data: s.canceladaEm,
      estado: 'erro',
    })
    return lista
  }

  lista.push({
    titulo: 'Orçamento',
    texto: s.resposta
      ? `Proposta de ${formatarMoeda(s.resposta.valor)} enviada.`
      : ehContratador
        ? `Aguardando ${prestador} responder.`
        : 'Aguardando sua resposta.',
    data: s.resposta?.respondidaEm ?? null,
    estado: s.resposta ? 'feito' : 'atual',
  })

  if (s.status === 'cancelada') {
    lista.push({
      titulo: 'Solicitação cancelada',
      texto: ehContratador ? 'Você cancelou o pedido.' : 'O cliente cancelou o pedido.',
      data: s.canceladaEm,
      estado: 'erro',
    })
    return lista
  }

  if (s.status === 'recusada') {
    lista.push({
      titulo: 'Orçamento recusado',
      texto: ehContratador ? 'Você recusou a proposta.' : 'O cliente recusou a proposta.',
      data: s.decididaEm,
      estado: 'erro',
    })
    return lista
  }

  lista.push({
    titulo: 'Orçamento aceito',
    texto: s.decididaEm
      ? 'Serviço combinado entre vocês.'
      : ehContratador
        ? 'Você decide se aceita a proposta.'
        : 'O cliente vai decidir sobre a proposta.',
    data: s.decididaEm,
    estado: s.decididaEm ? 'feito' : s.status === 'respondida' ? 'atual' : 'pendente',
  })

  lista.push({
    titulo: 'Serviço concluído',
    texto: s.finalizadaEm
      ? 'Recibo disponível para consulta.'
      : ehContratador
        ? `${prestador} marca quando terminar.`
        : 'Marque quando terminar o serviço.',
    data: s.finalizadaEm,
    estado: s.finalizadaEm ? 'feito' : s.status === 'aceita' ? 'atual' : 'pendente',
  })

  return lista
})
</script>

<template>
  <ol class="linha-tempo">
    <li
      v-for="etapa in etapas"
      :key="etapa.titulo"
      class="linha-tempo__etapa"
      :class="`linha-tempo__etapa--${etapa.estado}`"
    >
      <span class="linha-tempo__marcador" aria-hidden="true">
        <svg v-if="etapa.estado === 'feito'" width="12" height="12" viewBox="0 0 24 24" fill="none">
          <path
            d="M20 6L9 17l-5-5"
            stroke="currentColor"
            stroke-width="3.2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        <svg
          v-else-if="etapa.estado === 'erro'"
          width="12"
          height="12"
          viewBox="0 0 24 24"
          fill="none"
        >
          <path
            d="M18 6L6 18M6 6l12 12"
            stroke="currentColor"
            stroke-width="3.2"
            stroke-linecap="round"
          />
        </svg>
      </span>
      <div class="linha-tempo__textos">
        <strong>{{ etapa.titulo }}</strong>
        <span>{{ etapa.texto }}</span>
        <small v-if="etapa.data">{{ formatarDataHora(etapa.data) }}</small>
      </div>
    </li>
  </ol>
</template>

<style scoped>
.linha-tempo {
  display: flex;
  flex-direction: column;
  list-style: none;
}

.linha-tempo__etapa {
  position: relative;
  display: flex;
  gap: 0.85rem;
  padding-bottom: 1.25rem;
}

.linha-tempo__etapa:last-child {
  padding-bottom: 0;
}

.linha-tempo__etapa::before {
  content: '';
  position: absolute;
  top: 1.5rem;
  bottom: 0.2rem;
  left: calc(0.75rem - 1px);
  width: 2px;
  border-radius: 2px;
  background: var(--color-neutral-light-medium);
}

.linha-tempo__etapa:last-child::before {
  display: none;
}

.linha-tempo__etapa--feito::before {
  background: var(--color-primary-medium);
}

.linha-tempo__marcador {
  position: relative;
  z-index: 1;
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 1.5rem;
  height: 1.5rem;
  border: 2px solid var(--color-neutral-light-medium);
  border-radius: 50%;
  background: var(--color-neutral-light-white);
  color: var(--color-neutral-light-white);
}

.linha-tempo__etapa--feito .linha-tempo__marcador {
  border-color: var(--color-primary-medium);
  background: var(--color-primary-medium);
}

.linha-tempo__etapa--atual .linha-tempo__marcador {
  border-color: var(--color-primary-medium);
  box-shadow: 0 0 0 4px rgba(62, 58, 168, 0.14);
}

.linha-tempo__etapa--atual .linha-tempo__marcador::after {
  content: '';
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  background: var(--color-primary-medium);
  animation: pulsar-etapa 1.6s ease-in-out infinite;
}

.linha-tempo__etapa--erro .linha-tempo__marcador {
  border-color: var(--color-error-dark);
  background: var(--color-error-dark);
}

.linha-tempo__textos {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  padding-top: 0.1rem;
}

.linha-tempo__textos strong {
  font-size: 0.86rem;
  font-weight: 600;
  color: var(--color-neutral-dark);
}

.linha-tempo__etapa--pendente .linha-tempo__textos strong {
  color: var(--color-neutral-light-dark);
}

.linha-tempo__textos span {
  font-size: 0.78rem;
  line-height: 1.45;
  color: var(--color-neutral-light);
}

.linha-tempo__etapa--pendente .linha-tempo__textos span {
  color: var(--color-neutral-light-dark);
}

.linha-tempo__textos small {
  font-size: 0.7rem;
  color: var(--color-neutral-lightest);
}

@keyframes pulsar-etapa {
  0%,
  100% {
    transform: scale(1);
    opacity: 1;
  }

  50% {
    transform: scale(0.6);
    opacity: 0.5;
  }
}

@media (prefers-reduced-motion: reduce) {
  .linha-tempo__etapa--atual .linha-tempo__marcador::after {
    animation: none;
  }
}
</style>
