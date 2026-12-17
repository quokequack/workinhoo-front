<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import type { Prestador } from '@/types/prestador'
import type { Solicitacao } from '@/types/solicitacao'
import ModalSucesso from '@/components/comum/ModalSucesso.vue'
import ModalBase from '@/components/comum/ModalBase.vue'
import SelectCustomizado from '@/components/comum/SelectCustomizado.vue'
import { listarBairros } from '@/services/catalogo'
import { solicitarOrcamento } from '@/services/solicitacoes'
import { fotoOuAvatar } from '@/utils/avatar'
import { mensagemDeErro } from '@/utils/erros'
import { formatarMoeda } from '@/utils/formatos'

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
  enviado: [solicitacao: Solicitacao]
}>()

const router = useRouter()

const HORARIOS = ['Manhã', 'Tarde', 'Noite']
const MAXIMO_ANEXOS = 4

const especialidadeSelecionada = ref('')
const servicoSelecionado = ref('')
const bairroSelecionado = ref('')
const descricao = ref('')
const horarios = ref<string[]>([])
const arquivos = ref<File[]>([])
const enviando = ref(false)
const enviadoUmaVez = ref(false)
const erro = ref('')
const modalSucessoAberto = ref(false)
const ultimaSolicitacao = ref<Solicitacao | null>(null)
const bairrosDaCidade = ref<string[]>([])
const carregandoBairros = ref(false)

const inputArquivos = ref<HTMLInputElement | null>(null)

const paraOpcoes = (valores: string[]) => valores.map((valor) => ({ value: valor, label: valor }))

const opcoesEspecialidade = computed(() =>
  paraOpcoes(props.prestador.especialidades.map((e) => e.nome)),
)

const especialidadeAtual = computed(() =>
  props.prestador.especialidades.find((e) => e.nome === especialidadeSelecionada.value),
)

const opcoesServico = computed(() => [
  { value: '', label: 'Ainda não sei / outro' },
  ...(especialidadeAtual.value?.servicos ?? []).map((s) => ({
    value: s.nome,
    label: s.preco !== null ? `${s.nome} · ${formatarMoeda(s.preco)}` : s.nome,
  })),
])

const opcoesBairro = computed(() =>
  paraOpcoes(
    props.prestador.area.atendeCidadeToda ? bairrosDaCidade.value : props.prestador.area.bairros,
  ),
)

const podeEnviar = computed(
  () =>
    !!especialidadeSelecionada.value &&
    !!bairroSelecionado.value &&
    horarios.value.length > 0 &&
    !enviando.value,
)

const avisoAnexos = computed(() =>
  arquivos.value.length >= MAXIMO_ANEXOS ? `Limite de ${MAXIMO_ANEXOS} fotos atingido.` : '',
)

function resetarFormulario() {
  especialidadeSelecionada.value = ''
  servicoSelecionado.value = ''
  bairroSelecionado.value = ''
  cidadeSelecionada.value = ''
  descricao.value = ''
  horarios.value = []
  arquivos.value = []
  erro.value = ''
  enviadoUmaVez.value = false
  if (inputArquivos.value) inputArquivos.value.value = ''
}

async function carregarBairrosDaCidade() {
  if (!props.prestador.area.atendeCidadeToda || bairrosDaCidade.value.length) return
  carregandoBairros.value = true
  try {
    const opcoes = await listarBairros(props.prestador.area.cidadeId)
    bairrosDaCidade.value = opcoes.map((o) => o.label)
  } finally {
    carregandoBairros.value = false
  }
}

watch(
  () => props.aberto,
  (aberto) => {
    if (aberto) {
      const inicial = props.prestador.especialidades.find((e) => e.nome === props.servicoInicial)
      especialidadeSelecionada.value =
        inicial?.nome ??
        (props.prestador.especialidades.length === 1
          ? (props.prestador.especialidades[0]?.nome ?? '')
          : '')
      carregarBairrosDaCidade()
    } else resetarFormulario()
  },
  { immediate: true },
)

watch(especialidadeSelecionada, () => (servicoSelecionado.value = ''))

function alternarHorario(horario: string) {
  const indice = horarios.value.indexOf(horario)
  if (indice >= 0) horarios.value.splice(indice, 1)
  else horarios.value.push(horario)
}

function aoEscolherArquivos(evento: Event) {
  const input = evento.target as HTMLInputElement
  const imagens = Array.from(input.files ?? []).filter((f) => f.type.startsWith('image/'))
  arquivos.value = [...arquivos.value, ...imagens].slice(0, MAXIMO_ANEXOS)
  input.value = ''
}

function removerArquivo(indice: number) {
  arquivos.value.splice(indice, 1)
}

async function enviar() {
  enviadoUmaVez.value = true
  if (!podeEnviar.value) return
  enviando.value = true
  erro.value = ''
  try {
    const solicitacao = await solicitarOrcamento({
      prestador_id: props.prestador.id,
      especialidade: especialidadeSelecionada.value,
      servico: servicoSelecionado.value || null,
      descricao: descricao.value.trim(),
      bairro: bairroSelecionado.value,
      cidade: props.prestador.area.cidade,
      horarios: [...horarios.value],
      anexos: [...arquivos.value],
    })
    ultimaSolicitacao.value = solicitacao
    emit('enviado', solicitacao)
    emit('fechar')
    modalSucessoAberto.value = true
  } catch (e) {
    erro.value = mensagemDeErro(e, 'Não foi possível enviar a solicitação.')
  } finally {
    enviando.value = false
  }
}

function acompanhar() {
  modalSucessoAberto.value = false
  if (ultimaSolicitacao.value) {
    router.push({ name: 'solicitacao', params: { id: ultimaSolicitacao.value.id } })
  }
}
</script>

<template>
  <ModalBase
    :aberto="aberto"
    rotulo="Solicitar orçamento"
    largura="41.25rem"
    :fechavel="!enviando"
    @fechar="emit('fechar')"
  >
    <div class="modal-solicitar">
      <div class="modal-cabecalho">
        <h2 class="modal-titulo">Solicitar orçamento para</h2>
      </div>

      <div class="prestador-info">
        <img
          class="prestador-avatar"
          :src="fotoOuAvatar(prestador.fotoPerfil, prestador.nome)"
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
            <span v-if="prestador.area.atendeCidadeToda" class="bairro-tag">Cidade toda</span>
            <template v-else>
              <span v-for="b in prestador.area.bairros.slice(0, 6)" :key="b" class="bairro-tag">
                {{ b }}
              </span>
              <span v-if="prestador.area.bairros.length > 6" class="bairro-tag">
                +{{ prestador.area.bairros.length - 6 }}
              </span>
            </template>
          </div>
        </div>
      </div>

      <div class="modal-corpo">
        <div class="form-row">
          <div class="form-grupo">
            <span class="form-rotulo">Especialidade</span>
            <SelectCustomizado
              v-model="especialidadeSelecionada"
              :opcoes="opcoesEspecialidade"
              placeholder="Selecione a especialidade"
              :class="{ 'select-erro': enviadoUmaVez && !especialidadeSelecionada }"
            />
            <p v-if="enviadoUmaVez && !especialidadeSelecionada" class="erro-texto">
              Escolha uma especialidade
            </p>
          </div>

          <div class="form-grupo">
            <span class="form-rotulo">
              Serviço
              <span class="rotulo-opcional">(opcional)</span>
            </span>
            <SelectCustomizado
              v-model="servicoSelecionado"
              :opcoes="opcoesServico"
              :disabled="!especialidadeSelecionada"
              :placeholder="
                especialidadeSelecionada ? 'Selecione o serviço' : 'Escolha a especialidade'
              "
            />
          </div>
        </div>

        <div class="form-grupo form-grupo--local">
          <span class="form-rotulo">Local do atendimento</span>
          <div class="local-row">
            <SelectCustomizado
              v-model="bairroSelecionado"
              :opcoes="opcoesBairro"
              :carregando="carregandoBairros"
              placeholder="Selecione o bairro"
              :class="{ 'select-erro': enviadoUmaVez && !bairroSelecionado }"
            />
            <div class="cidade-fixa">{{ prestador.area.cidade }} – {{ prestador.area.estado }}</div>
          </div>
          <p v-if="enviadoUmaVez && !bairroSelecionado" class="erro-texto">
            Escolha o bairro do atendimento
          </p>
        </div>

        <div class="form-grupo">
          <label class="form-rotulo" for="orcamento-descricao">
            Descrição do problema ou necessidade
            <span class="rotulo-opcional">(opcional)</span>
          </label>

          <textarea
            id="orcamento-descricao"
            v-model="descricao"
            class="form-textarea"
            maxlength="255"
            placeholder="Descreva o que você precisa, o local do serviço e qualquer detalhe importante"
            rows="4"
          ></textarea>

          <div class="contador-caracteres" aria-live="polite">{{ descricao.length }}/255</div>
        </div>

        <div class="form-grupo">
          <span class="form-rotulo">Faixa de horário desejada</span>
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
          <p v-if="enviadoUmaVez && !horarios.length" class="erro-texto">
            Escolha ao menos um horário
          </p>
        </div>

        <div class="upload-area">
          <input
            ref="inputArquivos"
            type="file"
            accept="image/*"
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

            <button
              type="button"
              class="upload-btn-label"
              :disabled="arquivos.length >= MAXIMO_ANEXOS"
              @click="inputArquivos?.click()"
            >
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
              <button
                type="button"
                class="file-remove"
                :aria-label="`Remover ${f.name}`"
                @click="removerArquivo(i)"
              >
                ×
              </button>
            </div>
          </div>
          <p v-if="avisoAnexos" class="upload-aviso">{{ avisoAnexos }}</p>
        </div>
      </div>

      <p v-if="erro" class="erro-servidor-texto erro-envio" role="alert">{{ erro }}</p>

      <div class="modal-rodape">
        <button class="btn-secundario" type="button" :disabled="enviando" @click="emit('fechar')">
          Cancelar
        </button>
        <button class="btn-primario" type="button" :disabled="enviando" @click="enviar">
          {{ enviando ? 'Enviando…' : 'Enviar solicitação' }}
        </button>
      </div>
    </div>
  </ModalBase>

  <ModalSucesso
    :aberto="modalSucessoAberto"
    titulo="Solicitação enviada!"
    subtitulo="Seu pedido de orçamento foi enviado para o prestador. Aguarde o retorno com um orçamento."
    botao-texto="Acompanhar solicitação"
    fechavel
    @fechar="modalSucessoAberto = false"
    @confirmar="acompanhar"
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
  z-index: 3;
}

.local-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
}

.form-grupo--local {
  position: relative;
  z-index: 2;
}

.cidade-fixa {
  display: flex;
  align-items: center;
  height: 40px;
  padding: 0 0.75rem;
  border: 1.5px solid var(--color-neutral-light-light);
  border-radius: var(--raio-campo);
  background: var(--color-neutral-light-lightest);
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--color-neutral-medium);
}

.upload-aviso {
  margin-top: 0.5rem;
  font-size: 0.75rem;
  color: var(--color-neutral-lightest);
}

.erro-envio {
  margin-top: 1rem;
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
