<script setup lang="ts">
import ErroCarregamento from '@/components/comum/ErroCarregamento.vue'

import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { listarNotificacoes, marcarNotificacoesComoLidas } from '@/services/avaliacoes'
import { useAoAlterarDados } from '@/composables/useAoAlterarDados'
import type { Notificacao, TipoNotificacao } from '@/types/notificacao'
import { tempoRelativo } from '@/utils/datas'

const router = useRouter()

const aberto = ref(false)
const notificacoes = ref<Notificacao[]>([])
const erro = ref('')
const carregando = ref(true)
const raiz = ref<HTMLElement | null>(null)

const naoLidas = computed(() => notificacoes.value.filter((n) => !n.lida))
const contador = computed(() => (naoLidas.value.length > 9 ? '9+' : String(naoLidas.value.length)))

const ICONES: Record<TipoNotificacao, { cor: string; caminho: string }> = {
  'nova-solicitacao': { cor: 'info', caminho: 'M4 4h16v12H5.17L4 17.17V4zm4 5h8M8 12h5' },
  'orcamento-recebido': {
    cor: 'info',
    caminho: 'M12 1v22M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6',
  },
  'orcamento-aceito': { cor: 'sucesso', caminho: 'M20 6L9 17l-5-5' },
  'orcamento-recusado': { cor: 'erro', caminho: 'M18 6L6 18M6 6l12 12' },
  'solicitacao-cancelada': { cor: 'erro', caminho: 'M18 6L6 18M6 6l12 12' },
  'servico-concluido': {
    cor: 'sucesso',
    caminho: 'M22 11.08V12a10 10 0 11-5.93-9.14M22 4L12 14.01l-3-3',
  },
  avaliar: {
    cor: 'aviso',
    caminho:
      'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z',
  },
  'avaliacao-recebida': {
    cor: 'aviso',
    caminho:
      'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z',
  },
}

async function carregar() {
  carregando.value = true
  erro.value = ''
  try {
    notificacoes.value = await listarNotificacoes()
  } catch {
    erro.value = 'Não foi possível carregar suas notificações.'
  } finally {
    carregando.value = false
  }
}

async function marcarTodas() {
  const ids = naoLidas.value.map((n) => n.id)
  if (!ids.length) return
  notificacoes.value = notificacoes.value.map((n) => ({ ...n, lida: true }))
  try {
    notificacoes.value = await marcarNotificacoesComoLidas(ids)
  } catch {
    await carregar()
  }
}

async function abrirNotificacao(notificacao: Notificacao) {
  aberto.value = false
  if (!notificacao.lida) {
    notificacao.lida = true
    marcarNotificacoesComoLidas([notificacao.id]).catch(() => undefined)
  }
  if (notificacao.solicitacaoId) {
    await router.push({ name: 'solicitacao', params: { id: notificacao.solicitacaoId } })
  }
}

function alternar() {
  aberto.value = !aberto.value
}

function aoClicarFora(evento: MouseEvent) {
  if (aberto.value && !raiz.value?.contains(evento.target as Node)) aberto.value = false
}

function aoPressionarTecla(evento: KeyboardEvent) {
  if (evento.key === 'Escape') aberto.value = false
}

onMounted(() => {
  carregar()
  document.addEventListener('mousedown', aoClicarFora)
  window.addEventListener('keydown', aoPressionarTecla)
})

onBeforeUnmount(() => {
  document.removeEventListener('mousedown', aoClicarFora)
  window.removeEventListener('keydown', aoPressionarTecla)
})

useAoAlterarDados(carregar)

defineExpose({ fechar: () => (aberto.value = false) })
</script>

<template>
  <div ref="raiz" class="sino">
    <button
      type="button"
      class="sino__gatilho"
      :class="{ 'sino__gatilho--ativo': aberto }"
      :aria-label="`Notificações${naoLidas.length ? `, ${naoLidas.length} não lidas` : ''}`"
      :aria-expanded="aberto"
      @click="alternar"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
      <span v-if="naoLidas.length" class="sino__contador">{{ contador }}</span>
    </button>

    <Transition name="sino-painel">
      <div v-if="aberto" class="sino__painel" role="dialog" aria-label="Notificações">
        <div class="sino__topo">
          <div>
            <strong>Notificações</strong>
            <span v-if="naoLidas.length">{{ naoLidas.length }} não lidas</span>
            <span v-else-if="!erro && !carregando">Tudo em dia</span>
          </div>
          <button v-if="naoLidas.length" type="button" class="sino__marcar" @click="marcarTodas">
            Marcar todas como lidas
          </button>
        </div>

        <div class="sino__lista">
          <ErroCarregamento v-if="erro" :mensagem="erro" @tentar="carregar" />
          <p v-else-if="carregando" class="sino__vazio">Carregando…</p>

          <div v-else-if="!notificacoes.length" class="sino__vazio">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0"
                stroke="currentColor"
                stroke-width="1.6"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
            <p>Você não tem notificações por enquanto.</p>
          </div>

          <button
            v-for="notificacao in notificacoes"
            v-else
            :key="notificacao.id"
            type="button"
            class="sino__item"
            :class="{ 'sino__item--nova': !notificacao.lida }"
            @click="abrirNotificacao(notificacao)"
          >
            <span class="sino__icone" :class="`sino__icone--${ICONES[notificacao.tipo].cor}`">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  :d="ICONES[notificacao.tipo].caminho"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </span>
            <span class="sino__textos">
              <strong>{{ notificacao.titulo }}</strong>
              <span>{{ notificacao.texto }}</span>
              <small>{{ tempoRelativo(notificacao.criadaEm) }}</small>
            </span>
          </button>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.sino {
  position: relative;
}

.sino__gatilho {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.75rem;
  height: 2.75rem;
  border: 1px solid rgba(168, 184, 214, 0.34);
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.88);
  color: var(--color-primary-dark);
  cursor: pointer;
  box-shadow: 0 8px 22px rgba(36, 45, 90, 0.08);
  transition:
    transform 220ms cubic-bezier(0.16, 1, 0.3, 1),
    box-shadow 260ms ease,
    border-color 220ms ease;
}

.sino__gatilho:hover {
  transform: translateY(-1px);
  border-color: rgba(62, 58, 168, 0.28);
  box-shadow: 0 12px 28px rgba(36, 45, 90, 0.12);
}

.sino__gatilho:hover svg {
  animation: balancar 0.6s ease;
}

.sino__gatilho--ativo {
  border-color: rgba(62, 58, 168, 0.34);
  box-shadow:
    0 10px 26px rgba(36, 45, 90, 0.12),
    0 0 0 4px rgba(62, 58, 168, 0.06);
}

.sino__contador {
  position: absolute;
  top: -0.2rem;
  right: -0.2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 1.15rem;
  height: 1.15rem;
  padding: 0 0.25rem;
  border: 2px solid var(--color-neutral-light-white);
  border-radius: 999px;
  background: var(--color-error-dark);
  color: var(--color-neutral-light-white);
  font-size: 0.6rem;
  font-weight: 700;
  line-height: 1;
}

.sino__painel {
  position: absolute;
  top: calc(100% + 0.75rem);
  right: -3.5rem;
  z-index: 320;
  display: flex;
  flex-direction: column;
  width: min(23rem, calc(100vw - 1.5rem));
  max-height: min(30rem, 70vh);
  border: 1px solid rgba(168, 184, 214, 0.2);
  border-radius: 1rem;
  background: rgba(255, 255, 255, 0.99);
  box-shadow:
    0 18px 38px rgba(24, 30, 61, 0.14),
    0 6px 14px rgba(62, 58, 168, 0.06);
  overflow: hidden;
  transform-origin: top right;
}

.sino__topo {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 1rem 1rem 0.85rem;
  border-bottom: 1px solid var(--color-neutral-light-light);
}

.sino__topo div {
  display: flex;
  flex-direction: column;
}

.sino__topo strong {
  font-size: 0.95rem;
  color: var(--color-neutral-dark);
}

.sino__topo span {
  font-size: 0.72rem;
  color: var(--color-neutral-lightest);
}

.sino__marcar {
  border: none;
  background: none;
  color: var(--color-primary-medium);
  font-size: 0.72rem;
  font-weight: 600;
  cursor: pointer;
}

.sino__marcar:hover {
  text-decoration: underline;
}

.sino__lista {
  display: flex;
  flex-direction: column;
  padding: 0.4rem;
  overflow-y: auto;
}

.sino__vazio {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 2rem 1rem;
  color: var(--color-neutral-light-dark);
  font-size: 0.82rem;
  text-align: center;
}

.sino__vazio p {
  color: var(--color-neutral-lightest);
}

.sino__item {
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  width: 100%;
  padding: 0.75rem 0.75rem 0.75rem 0.65rem;
  border: none;
  border-radius: 0.75rem;
  background: transparent;
  text-align: left;
  cursor: pointer;
  transition: background 180ms ease;
}

.sino__item:hover {
  background: linear-gradient(135deg, #f4f6ff 0%, #eef3fb 100%);
}

.sino__item--nova {
  background: color-mix(in srgb, var(--color-primary-lightest) 12%, white);
}

.sino__item--nova::after {
  content: '';
  position: absolute;
  top: 1rem;
  right: 0.75rem;
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  background: var(--color-primary-medium);
}

.sino__icone {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 2.1rem;
  height: 2.1rem;
  border-radius: 50%;
}

.sino__icone--info {
  background: color-mix(in srgb, var(--color-primary-lightest) 30%, white);
  color: var(--color-primary-medium);
}

.sino__icone--sucesso {
  background: var(--color-success-light);
  color: var(--color-success-dark);
}

.sino__icone--erro {
  background: var(--color-error-light);
  color: var(--color-error-dark);
}

.sino__icone--aviso {
  background: color-mix(in srgb, var(--color-warning-light) 50%, white);
  color: #b26b00;
}

.sino__textos {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  min-width: 0;
  padding-right: 0.9rem;
}

.sino__textos strong {
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--color-neutral-dark);
}

.sino__textos span {
  font-size: 0.76rem;
  line-height: 1.4;
  color: var(--color-neutral-light);
}

.sino__textos small {
  margin-top: 0.15rem;
  font-size: 0.68rem;
  color: var(--color-neutral-light-dark);
}

.sino-painel-enter-active {
  transition:
    opacity 240ms cubic-bezier(0.16, 1, 0.3, 1),
    transform 240ms cubic-bezier(0.16, 1, 0.3, 1);
}

.sino-painel-leave-active {
  transition:
    opacity 160ms ease,
    transform 160ms ease;
}

.sino-painel-enter-from,
.sino-painel-leave-to {
  opacity: 0;
  transform: translateY(-6px) scale(0.985);
}

@keyframes balancar {
  0%,
  100% {
    transform: rotate(0);
  }

  25% {
    transform: rotate(12deg);
  }

  50% {
    transform: rotate(-10deg);
  }

  75% {
    transform: rotate(6deg);
  }
}

@media (min-width: 768px) {
  .sino__gatilho {
    width: 3rem;
    height: 3rem;
  }

  .sino__painel {
    right: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .sino__gatilho,
  .sino__gatilho:hover svg,
  .sino-painel-enter-active,
  .sino-painel-leave-active {
    animation: none;
    transition: none;
  }
}
</style>
