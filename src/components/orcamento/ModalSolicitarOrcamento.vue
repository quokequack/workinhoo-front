<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { Prestador } from '@/types/prestador'
import ModalSucesso from '@/components/comum/ModalSucesso.vue'
import ModalBase from '@/components/comum/ModalBase.vue'
import SelectCustomizado from '@/components/comum/SelectCustomizado.vue'

const props = withDefaults(
  defineProps<{
    aberto: boolean
    prestador: Prestador
    servicoInicial?: string
  }>(),
  {
    servicoInicial: '',
  },
)

const emit = defineEmits<{
  fechar: []
  enviado: []
}>()

const HORARIOS = ['Manhã', 'Tarde', 'Noite']

const servicoSelecionado = ref('')
const bairroSelecionado = ref('')
const cidadeSelecionada = ref('')
const descricao = ref('')
const horarios = ref<string[]>([])
const arquivos = ref<File[]>([])
const modalSucessoAberto = ref(false)

const inputArquivos = ref<HTMLInputElement | null>(null)

const paraOpcoes = (valores: string[]) => valores.map((valor) => ({ value: valor, label: valor }))

const opcoesServico = computed(() => paraOpcoes(props.prestador.especialidades.map((e) => e.nome)))
const opcoesBairro = computed(() => paraOpcoes(props.prestador.area.bairros))
const opcoesCidade = computed(() => paraOpcoes([props.prestador.area.cidade]))

const podeEnviar = computed(
  () =>
    !!servicoSelecionado.value &&
    !!bairroSelecionado.value &&
    !!cidadeSelecionada.value &&
    horarios.value.length > 0,
)

function resetarFormulario() {
  servicoSelecionado.value = ''
  bairroSelecionado.value = ''
  cidadeSelecionada.value = ''
  descricao.value = ''
  horarios.value = []
  arquivos.value = []
  if (inputArquivos.value) inputArquivos.value.value = ''
}

watch(
  () => props.aberto,
  (aberto) => {
    if (aberto) servicoSelecionado.value = props.servicoInicial
    else resetarFormulario()
  },
  { immediate: true },
)

function alternarHorario(horario: string) {
  const indice = horarios.value.indexOf(horario)
  if (indice >= 0) horarios.value.splice(indice, 1)
  else horarios.value.push(horario)
}

function aoEscolherArquivos(evento: Event) {
  const input = evento.target as HTMLInputElement
  arquivos.value = [...arquivos.value, ...Array.from(input.files ?? [])]
  input.value = ''
}

function removerArquivo(indice: number) {
  arquivos.value.splice(indice, 1)
}

function enviar() {
  emit('fechar')
  emit('enviado')
  modalSucessoAberto.value = true
}
</script>

<template>
  <ModalBase
    :aberto="aberto"
    rotulo="Solicitar orçamento"
    largura="41.25rem"
    @fechar="emit('fechar')"
  >
    <div class="modal-solicitar">
      <div class="modal-cabecalho">
        <h2 class="modal-titulo">Solicitar orçamento para</h2>
      </div>

      <div class="prestador-info">
        <img
          class="prestador-avatar"
          :src="prestador.fotoPerfil"
          :alt="prestador.nome"
          width="80"
          height="80"
        />
        <div class="prestador-dados">
          <span class="prestador-nome">{{ prestador.nome }}</span>

          <div class="prestador-roles">
            <template v-for="(role, i) in prestador.roles" :key="role">
              <span>{{ role }}</span>
              <span v-if="i < prestador.roles.length - 1" class="role-sep">|</span>
            </template>
          </div>

          <div class="prestador-local">
            {{ prestador.area.cidade }} – {{ prestador.area.estado }}
          </div>

          <div class="bairro-tags">
            <span v-for="b in prestador.area.bairros" :key="b" class="bairro-tag">
              {{ b }}
            </span>
          </div>
        </div>
      </div>

      <div class="modal-corpo">
        <div class="form-row">
          <div class="form-grupo">
            <label class="form-rotulo">Serviço desejado</label>
            <SelectCustomizado
              v-model="servicoSelecionado"
              :opcoes="opcoesServico"
              placeholder="Selecione o serviço"
            />
          </div>

          <div class="form-grupo">
            <label class="form-rotulo">Local do atendimento</label>
            <div class="local-row">
              <SelectCustomizado
                v-model="bairroSelecionado"
                :opcoes="opcoesBairro"
                placeholder="Bairro"
              />
              <SelectCustomizado
                v-model="cidadeSelecionada"
                :opcoes="opcoesCidade"
                placeholder="Cidade"
              />
            </div>
          </div>
        </div>

        <div class="form-grupo">
          <label class="form-rotulo">
            Descrição do problema ou necessidade
            <span class="rotulo-opcional">(opcional)</span>
          </label>

          <textarea
            v-model="descricao"
            class="form-textarea"
            maxlength="255"
            placeholder="Descreva o que você precisa, o local do serviço e qualquer detalhe importante"
            rows="4"
          ></textarea>

          <div class="contador-caracteres" aria-live="polite">{{ descricao.length }}/255</div>
        </div>

        <div class="form-grupo">
          <label class="form-rotulo">Faixa de horário desejada</label>
          <div class="chips-opcoes">
            <button
              v-for="h in HORARIOS"
              :key="h"
              type="button"
              class="chip-opcao"
              :class="{ 'chip-opcao--ativo': horarios.includes(h) }"
              @click="alternarHorario(h)"
            >
              {{ h }}
            </button>
          </div>
        </div>

        <div class="upload-area">
          <input
            ref="inputArquivos"
            type="file"
            multiple
            class="file-input-hidden"
            @change="aoEscolherArquivos"
          />

          <div class="upload-label">
            <img src="@/assets/icons/upload-nuvem.svg" alt="" aria-hidden="true" />

            <span class="upload-hint">
              Adicione fotos para ajudar o prestador a entender o serviço
              <span class="rotulo-opcional">(opcional)</span>
            </span>

            <button type="button" class="upload-btn-label" @click="inputArquivos?.click()">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path
                  d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
              Adicionar arquivo
            </button>
          </div>

          <div v-if="arquivos.length" class="file-list">
            <div v-for="(f, i) in arquivos" :key="`${f.name}-${i}`" class="file-item">
              <span class="file-name">{{ f.name }}</span>
              <button type="button" class="file-remove" @click="removerArquivo(i)">×</button>
            </div>
          </div>
        </div>
      </div>

      <div class="modal-rodape">
        <button class="btn-secundario" type="button" @click="emit('fechar')">Cancelar</button>
        <button class="btn-primario" type="button" :disabled="!podeEnviar" @click="enviar">
          Enviar solicitação
        </button>
      </div>
    </div>
  </ModalBase>

  <ModalSucesso
    :aberto="modalSucessoAberto"
    titulo="Solicitação enviada!"
    subtitulo="Seu pedido de orçamento foi enviado para o prestador. Aguarde o retorno com um orçamento."
    botao-texto="Fechar"
    @confirmar="modalSucessoAberto = false"
  />
</template>

<style scoped>
.prestador-info {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  border-radius: var(--raio-cartao);
  background: var(--color-neutral-light-lightest);
  animation: surgir 0.45s ease both;
  animation-delay: 0.04s;
}

.prestador-avatar {
  width: 5rem;
  height: 5rem;
  border-radius: 9999rem;
  object-fit: cover;
  flex-shrink: 0;
  border: 0.1875rem solid var(--color-neutral-light-light);
  box-shadow:
    0 0.875rem 1.5rem rgba(22, 29, 39, 0.08),
    inset 0 0 0 0.0625rem rgba(255, 255, 255, 0.65);
}

.prestador-dados {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  min-width: 0;
}

.prestador-nome {
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--color-primary-medium);
}

.prestador-roles {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.85rem;
  color: var(--color-neutral-medium);
  flex-wrap: wrap;
}

.role-sep {
  color: var(--color-neutral-lightest);
  font-size: 0.75rem;
}

.prestador-local {
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--color-neutral-dark);
  margin-top: 0.125rem;
}

.bairro-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
  margin-top: 0.375rem;
}

.bairro-tag {
  padding: 0.1875rem 0.625rem;
  background: var(--color-secondary-lightest);
  color: var(--color-secondary-dark);
  border-radius: 0.375rem;
  font-size: 0.75rem;
  font-weight: 600;
  transition:
    transform 0.18s ease,
    box-shadow 0.18s ease;
}

.bairro-tag:hover {
  transform: translateY(-0.0625rem);
  box-shadow: 0 0.375rem 0.875rem rgba(22, 29, 39, 0.06);
}

.modal-corpo {
  margin-top: 1.25rem;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1.2fr;
  gap: 1rem;
  align-items: start;
  position: relative;
  z-index: 2;
}

.local-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
}

.upload-area {
  border: 0.09375rem dashed var(--color-neutral-light-medium);
  border-radius: 1rem;
  padding: 1.25rem 1.5rem 1.5rem;
  text-align: center;
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--color-neutral-light-lightest) 95%, white) 0%,
    var(--color-neutral-light-lightest) 100%
  );
  transition:
    border-color 0.18s ease,
    background 0.18s ease,
    transform 0.18s ease,
    box-shadow 0.18s ease;
  animation: surgir 0.45s ease both;
  animation-delay: 0.16s;
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  align-items: stretch;
}

.upload-area:hover {
  border-color: var(--color-primary-light);
  transform: translateY(-0.0625rem);
  box-shadow: 0 0.75rem 1.5rem rgba(22, 29, 39, 0.05);
}

.file-input-hidden {
  display: none;
}

.upload-label {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.625rem;
  cursor: default;
  color: var(--color-neutral-lightest);
}

.upload-label img {
  width: 2rem;
  height: 2rem;
  object-fit: contain;
  opacity: 0.85;
  transition:
    transform 0.2s ease,
    opacity 0.2s ease;
}

.upload-area:hover .upload-label img {
  transform: translateY(-0.0625rem) scale(1.03);
  opacity: 1;
}

.upload-hint {
  font-size: 0.8rem;
  color: var(--color-neutral-lightest);
  max-width: 28rem;
  margin-inline: auto;
}

.upload-btn-label {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.4375rem 1rem;
  border-radius: 0.75rem;
  border: 0.09375rem solid var(--color-neutral-light-light);
  background: var(--color-neutral-light-white);
  color: var(--color-neutral-dark);
  font-size: 0.8rem;
  font-weight: 600;
  transition:
    all 0.18s ease,
    transform 0.18s ease,
    box-shadow 0.18s ease;
  cursor: pointer;
  box-shadow: 0 0.25rem 0.75rem rgba(22, 29, 39, 0.04);
}

.upload-btn-label:hover {
  border-color: var(--color-primary-medium);
  color: var(--color-primary-medium);
  transform: translateY(-0.0625rem);
  box-shadow: 0 0.75rem 1.5rem rgba(22, 29, 39, 0.08);
}

.upload-btn-label:active {
  transform: scale(0.98);
}

.file-list {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  margin-top: 0.25rem;
}

.file-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.375rem 0.625rem;
  border-radius: 0.625rem;
  background: var(--color-neutral-light-light);
  font-size: 0.78rem;
  color: var(--color-neutral-dark);
  transition:
    transform 0.18s ease,
    box-shadow 0.18s ease,
    background 0.18s ease;
}

.file-item:hover {
  transform: translateY(-0.0625rem);
  box-shadow: 0 0.5rem 1rem rgba(22, 29, 39, 0.06);
}

.file-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 90%;
}

.file-remove {
  background: none;
  border: none;
  font-size: 1.1rem;
  cursor: pointer;
  color: var(--color-neutral-light);
  line-height: 1;
  flex-shrink: 0;
  transition:
    color 0.18s ease,
    transform 0.18s ease;
}

.file-remove:hover {
  color: var(--color-neutral-dark);
  transform: scale(1.06);
}

@media (max-width: 48rem) {
  .form-row {
    grid-template-columns: 1fr;
  }

  .prestador-info {
    align-items: center;
  }
}

@media (max-width: 37.5rem) {
  .prestador-info {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }

  .prestador-dados {
    align-items: center;
  }

  .bairro-tags {
    justify-content: center;
  }

  .prestador-roles {
    justify-content: center;
  }

  .local-row {
    grid-template-columns: 1fr;
  }

  .upload-area {
    padding: 1rem;
  }
}

@media (max-width: 30rem) {
  .prestador-avatar {
    width: 4.5rem;
    height: 4.5rem;
  }

  .upload-hint {
    font-size: 0.75rem;
  }

  .upload-btn-label,
  .bairro-tag {
    font-size: 0.78rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .prestador-info,
  .upload-area,
  .bairro-tag,
  .upload-btn-label,
  .file-item,
  .file-remove {
    animation: none !important;
    transition: none !important;
  }
}
</style>
