<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import ModalBase from '@/components/comum/ModalBase.vue'
import ModalSucesso from '@/components/comum/ModalSucesso.vue'
import type { Solicitacao } from '@/types/solicitacao'

const props = defineProps<{
  aberto: boolean
  solicitacao: Solicitacao | null
}>()

const emit = defineEmits<{
  fechar: []
  enviado: []
}>()

const valorEmCentavos = ref(0)
const observacoes = ref('')
const modalSucessoAberto = ref(false)

const valorFormatado = computed(() => {
  const centavos = valorEmCentavos.value % 100
  const reais = Math.floor(valorEmCentavos.value / 100)
  const reaisStr = reais.toLocaleString('pt-BR')
  return `${reaisStr},${String(centavos).padStart(2, '0')}`
})

function onValorKeydown(e: KeyboardEvent) {
  const permitidas = ['Backspace', 'Delete', 'Tab', 'ArrowLeft', 'ArrowRight', 'Home', 'End']
  if (permitidas.includes(e.key)) return
  if (!/^\d$/.test(e.key)) e.preventDefault()
}

function onValorInput(e: Event) {
  const input = e.target as HTMLInputElement
  const digitos = input.value.replace(/\D/g, '')
  valorEmCentavos.value = parseInt(digitos || '0', 10)
  input.value = valorFormatado.value
}

const podeEnviar = computed(() => valorEmCentavos.value > 0)

function enviar() {
  if (!podeEnviar.value) return
  modalSucessoAberto.value = true
  emit('enviado')
  emit('fechar')
}

function resetar() {
  valorEmCentavos.value = 0
  observacoes.value = ''
}

function fecharSucesso() {
  modalSucessoAberto.value = false
}

watch(
  () => props.aberto,
  (aberto) => {
    if (!aberto) resetar()
  },
)
</script>

<template>
  <ModalBase
    :aberto="aberto && !!solicitacao"
    rotulo="Responder solicitação"
    largura="34rem"
    @fechar="emit('fechar')"
  >
    <div class="modal-cabecalho">
      <h2 class="modal-titulo">Responder solicitação</h2>
      <p class="modal-subtitulo">Envie sua proposta para o cliente</p>
    </div>

    <div v-if="solicitacao" class="modal-corpo">
      <div class="info-card">
        <dl class="info-list">
          <div class="info-pair">
            <div class="info-row">
              <dt class="info-label">Solicitante</dt>
              <dd class="info-value">{{ solicitacao.clienteNome }}</dd>
            </div>
            <div class="info-row">
              <dt class="info-label">Data</dt>
              <dd class="info-value">{{ solicitacao.dataRecebida }}</dd>
            </div>
          </div>
          <div class="info-pair">
            <div class="info-row">
              <dt class="info-label">Serviço</dt>
              <dd class="info-value">{{ solicitacao.servicoSolicitado }}</dd>
            </div>
            <div v-if="solicitacao.localAtendimento" class="info-row">
              <dt class="info-label">Local</dt>
              <dd class="info-value">{{ solicitacao.localAtendimento }}</dd>
            </div>
          </div>
          <div v-if="solicitacao.faixaHorario" class="info-row info-row--full">
            <dt class="info-label">Faixa de horário</dt>
            <dd class="info-value">{{ solicitacao.faixaHorario }}</dd>
          </div>
          <div v-if="solicitacao.descricao" class="info-row info-row--full info-row--last">
            <dt class="info-label">Descrição</dt>
            <dd class="info-value">{{ solicitacao.descricao }}</dd>
          </div>
        </dl>
      </div>

      <div class="proposta-section">
        <h3 class="proposta-titulo">Sua proposta</h3>

        <div class="form-group">
          <label class="form-label" for="modal-valor">Valor</label>
          <div class="input-prefix-wrap">
            <span class="input-prefix">R$</span>
            <input
              id="modal-valor"
              type="text"
              inputmode="numeric"
              :value="valorFormatado"
              class="valor-input"
              placeholder="0,00"
              @keydown="onValorKeydown"
              @input="onValorInput"
            />
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="modal-obs">
            Observações
            <span class="rotulo-opcional">(opcional)</span>
          </label>
          <textarea
            id="modal-obs"
            v-model="observacoes"
            class="form-textarea"
            maxlength="500"
            rows="4"
            placeholder="Explique o que está incluso no valor, condições ou informações importantes para o cliente."
          />
          <div class="char-count" aria-live="polite">{{ observacoes.length }}/500</div>
        </div>
      </div>
    </div>

    <div class="modal-rodape">
      <button class="btn-secundario" type="button" @click="emit('fechar')">Cancelar</button>
      <button class="btn-primario" type="button" :disabled="!podeEnviar" @click="enviar">
        Enviar orçamento
      </button>
    </div>
  </ModalBase>

  <ModalSucesso
    :aberto="modalSucessoAberto"
    titulo="Orçamento enviado!"
    subtitulo="Sua proposta foi enviada ao cliente com sucesso."
    botao-texto="Fechar"
    @confirmar="fecharSucesso"
  />
</template>

<style scoped>
.modal-corpo {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.info-card {
  background: var(--color-neutral-light-lightest);
  border: 0.0625rem solid var(--color-neutral-light-light);
  border-radius: 0.875rem;
  overflow: hidden;
}

.info-list {
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
}

.info-pair {
  display: grid;
  grid-template-columns: 1fr 1fr;
  animation: fade-up 0.4s ease both;
}

.info-pair:nth-child(1) {
  animation-delay: 0.04s;
}
.info-pair:nth-child(2) {
  animation-delay: 0.12s;
}

.info-row {
  padding: 0.875rem 1.125rem;
  animation: fade-up 0.4s ease both;
}

.info-row--full {
  grid-column: 1 / -1;
}

.info-row--last {
  border-bottom: none;
}

.info-row:nth-child(3) {
  animation-delay: 0.2s;
}
.info-row:nth-child(4) {
  animation-delay: 0.28s;
}

.info-label {
  font-size: 0.8125rem;
  font-weight: 700;
  color: var(--color-neutral-dark);
  display: block;
  margin-bottom: 0.25rem;
}

.info-value {
  font-size: 0.8125rem;
  font-weight: 400;
  color: var(--color-neutral-medium);
  margin: 0;
  line-height: 1.5;
}

.proposta-section {
  display: flex;
  flex-direction: column;
  gap: 1.125rem;
  animation: fade-up 0.5s ease 0.1s both;
}

.proposta-titulo {
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--color-neutral-dark);
  text-align: center;
  margin: 0;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-label {
  font-size: 0.875rem;
  font-weight: 700;
  color: var(--color-neutral-dark);
  letter-spacing: 0.01em;
}

.input-prefix-wrap {
  display: inline-flex;
  align-items: center;
  border: 0.0625rem solid var(--color-neutral-light-light);
  border-radius: 0.75rem;
  background: var(--color-neutral-light-white);
  overflow: hidden;
  transition:
    border-color 0.18s ease,
    box-shadow 0.18s ease;
  box-shadow: inset 0 0.0625rem 0 rgba(255, 255, 255, 0.7);
  width: fit-content;
}

.input-prefix-wrap:focus-within {
  border-color: var(--color-primary-medium);
  box-shadow:
    0 0 0 0.25rem color-mix(in srgb, var(--color-primary-lightest) 28%, transparent),
    0 0.75rem 1.5rem rgba(22, 29, 39, 0.06);
}

.input-prefix {
  padding: 0.625rem 0.75rem;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--color-neutral-medium);
  border-right: 0.0625rem solid var(--color-neutral-light-light);
  background: var(--color-neutral-light-lightest);
  white-space: nowrap;
  user-select: none;
}

.rotulo-opcional {
  font-weight: 400;
  color: var(--color-neutral-lightest);
  margin-left: 0.25rem;
  font-size: 0.82rem;
}

.valor-input {
  padding: 0.625rem 0.875rem;
  font-size: 0.875rem;
  color: var(--color-neutral-dark);
  background: transparent;
  border: none;
  outline: none;
  width: 9rem;
}

.form-textarea {
  width: 100%;
  min-height: 7rem;
  box-sizing: border-box;
  padding: 0.75rem 0.875rem;
  border-radius: 0.875rem;
  border: 0.0625rem solid var(--color-neutral-light-light);
  background: var(--color-neutral-light-white);
  color: var(--color-neutral-dark);
  font-size: 0.82rem;
  resize: vertical;
  line-height: 1.55;
  transition:
    border-color 0.18s ease,
    box-shadow 0.18s ease,
    background 0.18s ease;
  box-shadow: inset 0 0.0625rem 0 rgba(255, 255, 255, 0.7);
}

.form-textarea::placeholder {
  color: var(--color-neutral-lightest);
}

.form-textarea:hover {
  border-color: color-mix(in srgb, var(--color-primary-lightest) 70%, white);
}

.form-textarea:focus {
  outline: none;
  border-color: var(--color-primary-medium);
  background: color-mix(in srgb, var(--color-primary-lightest) 7%, white);
  box-shadow:
    0 0 0 0.25rem color-mix(in srgb, var(--color-primary-lightest) 28%, transparent),
    0 0.75rem 1.5rem rgba(22, 29, 39, 0.06);
}

.char-count {
  align-self: flex-end;
  font-size: 0.75rem;
  color: var(--color-neutral-lightest);
  margin-top: 0.125rem;
}

@keyframes fade-up {
  from {
    opacity: 0;
    transform: translateY(0.375rem);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 30rem) {
  .info-row {
    padding: 0.75rem 0.875rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .info-pair,
  .info-row,
  .proposta-section,
  .form-textarea,
  .input-prefix-wrap {
    animation: none !important;
    transition: none !important;
  }
}
</style>
