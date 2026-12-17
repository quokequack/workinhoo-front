<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import ModalBase from '@/components/comum/ModalBase.vue'
import ModalSucesso from '@/components/comum/ModalSucesso.vue'
import CampoMoeda from '@/components/comum/CampoMoeda.vue'
import { responderSolicitacao } from '@/services/solicitacoes'
import type { Solicitacao } from '@/types/solicitacao'
import { formatarData } from '@/utils/datas'
import { mensagemDeErro } from '@/utils/erros'

const props = defineProps<{
  aberto: boolean
  solicitacao: Solicitacao | null
}>()

const emit = defineEmits<{
  fechar: []
  enviado: [solicitacao: Solicitacao]
}>()

const valor = ref<number | null>(null)
const observacoes = ref('')
const enviando = ref(false)
const erro = ref('')
const modalSucessoAberto = ref(false)

const podeEnviar = computed(() => (valor.value ?? 0) > 0 && !enviando.value)

async function enviar() {
  if (!props.solicitacao || !podeEnviar.value) return
  enviando.value = true
  erro.value = ''
  try {
    const atualizada = await responderSolicitacao(
      props.solicitacao.id,
      valor.value ?? 0,
      observacoes.value.trim(),
    )
    emit('enviado', atualizada)
    emit('fechar')
    modalSucessoAberto.value = true
  } catch (e) {
    erro.value = mensagemDeErro(e, 'Não foi possível enviar o orçamento.')
  } finally {
    enviando.value = false
  }
}

function resetar() {
  valor.value = null
  observacoes.value = ''
  erro.value = ''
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
    :fechavel="!enviando"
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
              <dd class="info-value info-cliente">
                <img :src="solicitacao.contratador.foto" alt="" />
                {{ solicitacao.contratador.nome }}
              </dd>
            </div>
            <div class="info-row">
              <dt class="info-label">Recebida em</dt>
              <dd class="info-value">{{ formatarData(solicitacao.criadaEm) }}</dd>
            </div>
          </div>
          <div class="info-pair">
            <div class="info-row">
              <dt class="info-label">Serviço</dt>
              <dd class="info-value">
                {{ solicitacao.servico ?? solicitacao.especialidade }}
              </dd>
            </div>
            <div class="info-row">
              <dt class="info-label">Local</dt>
              <dd class="info-value">{{ solicitacao.bairro }}, {{ solicitacao.cidade }}</dd>
            </div>
          </div>
          <div class="info-row info-row--full">
            <dt class="info-label">Faixa de horário</dt>
            <dd class="info-value">{{ solicitacao.horarios.join(', ') }}</dd>
          </div>
          <div v-if="solicitacao.descricao" class="info-row info-row--full info-row--last">
            <dt class="info-label">Descrição</dt>
            <dd class="info-value">{{ solicitacao.descricao }}</dd>
          </div>
        </dl>
      </div>

      <div class="proposta-section">
        <h3 class="proposta-titulo">Sua proposta</h3>

        <div class="form-grupo">
          <label class="form-rotulo" for="modal-valor">Valor</label>
          <CampoMoeda id="modal-valor" v-model="valor" class="campo-valor" />
        </div>

        <div class="form-grupo">
          <label class="form-rotulo" for="modal-obs">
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
          <div class="contador-caracteres" aria-live="polite">{{ observacoes.length }}/500</div>
        </div>

        <p v-if="erro" class="erro-servidor-texto" role="alert">{{ erro }}</p>
      </div>
    </div>

    <div class="modal-rodape">
      <button class="btn-secundario" type="button" :disabled="enviando" @click="emit('fechar')">
        Cancelar
      </button>
      <button class="btn-primario" type="button" :disabled="!podeEnviar" @click="enviar">
        {{ enviando ? 'Enviando…' : 'Enviar orçamento' }}
      </button>
    </div>
  </ModalBase>

  <ModalSucesso
    :aberto="modalSucessoAberto"
    titulo="Orçamento enviado!"
    subtitulo="Sua proposta foi enviada ao cliente. Você será avisado quando ele decidir."
    botao-texto="Fechar"
    @confirmar="modalSucessoAberto = false"
  />
</template>

<style scoped>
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
  animation: surgir 0.4s ease both;
}

.info-pair:nth-child(1) {
  animation-delay: 0.04s;
}
.info-pair:nth-child(2) {
  animation-delay: 0.12s;
}

.info-row {
  padding: 0.875rem 1.125rem;
  animation: surgir 0.4s ease both;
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
  animation: surgir 0.5s ease 0.1s both;
}

.proposta-titulo {
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--color-neutral-dark);
  text-align: center;
  margin: 0;
}

.campo-valor {
  max-width: 14rem;
}

.info-cliente {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}

.info-cliente img {
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  object-fit: cover;
}

@media (max-width: 30rem) {
  .info-row {
    padding: 0.75rem 0.875rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .info-pair,
  .info-row,
  .proposta-section {
    animation: none !important;
    transition: none !important;
  }
}
</style>
