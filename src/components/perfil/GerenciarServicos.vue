<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import SelectCustomizado from '@/components/comum/SelectCustomizado.vue'
import CampoMoeda from '@/components/comum/CampoMoeda.vue'
import BotaoAdicionar from '@/components/comum/BotaoAdicionar.vue'
import ModalConfirmacao from '@/components/comum/ModalConfirmacao.vue'
import { listarEspecialidades, type Opcao } from '@/services/catalogo'
import { atualizarServicos } from '@/services/perfil'
import { useAvisosStore } from '@/stores/avisos'
import type { PrecosReferencia, Prestador, ServicoOferecido } from '@/types/prestador'
import { mensagemDeErro } from '@/utils/erros'
import specialtyIcon from '@/assets/icons/especialidade.svg'

interface EspecialidadeEditavel {
  id: number
  nome: string
  precoBase: number | null
  servicos: ServicoOferecido[]
  novoServico: string
}

const props = defineProps<{ prestador: Prestador }>()
const emit = defineEmits<{ salvo: [prestador: Prestador] }>()

const avisos = useAvisosStore()

const FORMAS_PAGAMENTO = [
  'Pix',
  'Dinheiro',
  'Cartão de crédito',
  'Cartão de débito',
  'Transferência',
]

const PRECOS: { chave: keyof PrecosReferencia; rotulo: string; dica: string }[] = [
  { chave: 'hora', rotulo: 'Por hora', dica: 'Serviços rápidos' },
  { chave: 'diaria', rotulo: 'Diária', dica: 'Um dia de trabalho' },
  { chave: 'quinzena', rotulo: 'Quinzena', dica: 'Contratos de 15 dias' },
  { chave: 'mes', rotulo: 'Mensal', dica: 'Acompanhamento contínuo' },
]

function clonarEstado() {
  return {
    especialidades: props.prestador.especialidades.map<EspecialidadeEditavel>((e) => ({
      id: e.id,
      nome: e.nome,
      precoBase: e.precoBase,
      servicos: e.servicos.map((s) => ({ ...s })),
      novoServico: '',
    })),
    precosReferencia: { ...props.prestador.precosReferencia },
    formasPagamento: [...props.prestador.formasPagamento],
    extras: props.prestador.extras.map((s) => ({ ...s })),
  }
}

const estado = reactive(clonarEstado())
const catalogo = ref<Opcao<string>[]>([])
const novaEspecialidade = ref('')
const salvando = ref(false)
const removendo = ref<EspecialidadeEditavel | null>(null)
const novoExtra = reactive<ServicoOferecido>({ nome: '', preco: null })

function serializar(dados: ReturnType<typeof clonarEstado>) {
  return JSON.stringify({
    ...dados,
    especialidades: dados.especialidades.map((e) => ({
      id: e.id,
      precoBase: e.precoBase,
      servicos: e.servicos,
    })),
  })
}

const referencia = computed(() => serializar(clonarEstado()))
const alterado = computed(() => serializar(estado) !== referencia.value)

const opcoesNovas = computed(() =>
  catalogo.value.filter((o) => !estado.especialidades.some((e) => String(e.id) === o.value)),
)

watch(
  () => props.prestador,
  () => {
    if (!salvando.value) Object.assign(estado, clonarEstado())
  },
)

function adicionarEspecialidade(valor: string | number | (string | number)[]) {
  const opcao = catalogo.value.find((o) => o.value === String(valor))
  if (!opcao) return
  estado.especialidades.push({
    id: Number(opcao.value),
    nome: opcao.label,
    precoBase: null,
    servicos: [],
    novoServico: '',
  })
  novaEspecialidade.value = ''
}

function confirmarRemocao() {
  if (!removendo.value) return
  estado.especialidades = estado.especialidades.filter((e) => e !== removendo.value)
  removendo.value = null
}

function pedirRemocao(especialidade: EspecialidadeEditavel) {
  if (estado.especialidades.length === 1) {
    avisos.info('Mantenha ao menos uma especialidade no seu perfil.')
    return
  }
  removendo.value = especialidade
}

function adicionarServico(especialidade: EspecialidadeEditavel) {
  const nome = especialidade.novoServico.trim()
  if (!nome) return
  if (especialidade.servicos.some((s) => s.nome.toLowerCase() === nome.toLowerCase())) {
    avisos.info('Esse serviço já está na lista.')
    return
  }
  especialidade.servicos.push({ nome, preco: null })
  especialidade.novoServico = ''
}

function alternarPagamento(forma: string) {
  const indice = estado.formasPagamento.indexOf(forma)
  if (indice >= 0) estado.formasPagamento.splice(indice, 1)
  else estado.formasPagamento.push(forma)
}

function adicionarExtra() {
  const nome = novoExtra.nome.trim()
  if (!nome) return
  estado.extras.push({ nome, preco: novoExtra.preco })
  novoExtra.nome = ''
  novoExtra.preco = null
}

function descartar() {
  Object.assign(estado, clonarEstado())
}

async function salvar() {
  salvando.value = true
  try {
    const atualizado = await atualizarServicos({
      especialidades: estado.especialidades.map((e) => ({
        id: e.id,
        precoBase: e.precoBase,
        servicos: e.servicos,
      })),
      precosReferencia: estado.precosReferencia,
      formasPagamento: estado.formasPagamento,
      extras: estado.extras,
    })
    emit('salvo', atualizado)
    avisos.sucesso('Serviços e preços atualizados.')
  } catch (erro) {
    avisos.erro(mensagemDeErro(erro, 'Não foi possível salvar seus serviços.'))
  } finally {
    salvando.value = false
  }
}

onMounted(async () => {
  catalogo.value = await listarEspecialidades()
})
</script>

<template>
  <div class="servicos">
    <section class="bloco">
      <header class="bloco__cabecalho">
        <div>
          <h2>Especialidades e serviços</h2>
          <p>Defina o preço inicial e liste os serviços que você faz em cada especialidade.</p>
        </div>
      </header>

      <TransitionGroup name="item" tag="div" class="especialidades">
        <article
          v-for="especialidade in estado.especialidades"
          :key="especialidade.id"
          class="especialidade"
        >
          <header class="especialidade__topo">
            <div class="especialidade__identidade">
              <span class="especialidade__icone"><img :src="specialtyIcon" alt="" /></span>
              <div>
                <span class="especialidade__rotulo">Especialidade</span>
                <h3>{{ especialidade.nome }}</h3>
              </div>
            </div>
            <button
              type="button"
              class="botao-icone botao-icone--perigo"
              :aria-label="`Remover ${especialidade.nome}`"
              @click="pedirRemocao(especialidade)"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </button>
          </header>

          <div class="form-grupo especialidade__preco">
            <span class="form-rotulo">Preço a partir de</span>
            <CampoMoeda v-model="especialidade.precoBase" placeholder="Sob consulta" />
          </div>

          <div class="especialidade__servicos">
            <span class="form-rotulo">Serviços oferecidos</span>
            <ul v-if="especialidade.servicos.length" class="servicos-lista">
              <li v-for="(servico, i) in especialidade.servicos" :key="servico.nome">
                <span class="servicos-lista__nome">{{ servico.nome }}</span>
                <CampoMoeda
                  v-model="servico.preco"
                  compacto
                  placeholder="Opcional"
                  class="servicos-lista__preco"
                />
                <button
                  type="button"
                  class="botao-icone"
                  :aria-label="`Remover ${servico.nome}`"
                  @click="especialidade.servicos.splice(i, 1)"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M18 6L6 18M6 6l12 12"
                      stroke="currentColor"
                      stroke-width="2.4"
                      stroke-linecap="round"
                    />
                  </svg>
                </button>
              </li>
            </ul>
            <p v-else class="dica">Nenhum serviço listado. Adicione o primeiro abaixo.</p>

            <form class="servicos-novo" @submit.prevent="adicionarServico(especialidade)">
              <input
                v-model="especialidade.novoServico"
                type="text"
                class="form-input"
                maxlength="60"
                placeholder="Ex.: Troca de tomada"
                :aria-label="`Novo serviço de ${especialidade.nome}`"
              />
              <button
                type="submit"
                class="btn-secundario"
                :disabled="!especialidade.novoServico.trim()"
              >
                Adicionar
              </button>
            </form>
          </div>
        </article>
      </TransitionGroup>

      <div class="nova-especialidade">
        <span class="form-rotulo">Adicionar especialidade</span>
        <SelectCustomizado
          :model-value="novaEspecialidade"
          :opcoes="opcoesNovas"
          :carregando="!catalogo.length"
          placeholder="Escolha uma especialidade para adicionar"
          @update:model-value="adicionarEspecialidade"
        />
      </div>
    </section>

    <section class="bloco">
      <header class="bloco__cabecalho">
        <div>
          <h2>Valores de referência</h2>
          <p>Opcional. Ajuda o cliente a ter uma ideia do investimento antes de pedir orçamento.</p>
        </div>
      </header>

      <div class="precos">
        <div v-for="preco in PRECOS" :key="preco.chave" class="form-grupo">
          <span class="form-rotulo">{{ preco.rotulo }}</span>
          <CampoMoeda
            v-model="estado.precosReferencia[preco.chave]"
            placeholder="Não cobro assim"
          />
          <span class="dica">{{ preco.dica }}</span>
        </div>
      </div>
    </section>

    <section class="bloco">
      <header class="bloco__cabecalho">
        <div>
          <h2>Formas de pagamento</h2>
          <p>Marque como você aceita receber.</p>
        </div>
      </header>

      <div class="chips-opcoes">
        <button
          v-for="forma in FORMAS_PAGAMENTO"
          :key="forma"
          type="button"
          class="chip-opcao"
          :class="{ 'chip-opcao--ativo': estado.formasPagamento.includes(forma) }"
          :aria-pressed="estado.formasPagamento.includes(forma)"
          @click="alternarPagamento(forma)"
        >
          {{ forma }}
        </button>
      </div>
    </section>

    <section class="bloco">
      <header class="bloco__cabecalho">
        <div>
          <h2>Adicionais</h2>
          <p>Taxas ou serviços extras, como deslocamento ou material incluso.</p>
        </div>
      </header>

      <ul v-if="estado.extras.length" class="servicos-lista">
        <li v-for="(extra, i) in estado.extras" :key="`${extra.nome}-${i}`">
          <span class="servicos-lista__nome">{{ extra.nome }}</span>
          <CampoMoeda
            v-model="extra.preco"
            compacto
            placeholder="A combinar"
            class="servicos-lista__preco"
          />
          <button
            type="button"
            class="botao-icone"
            :aria-label="`Remover ${extra.nome}`"
            @click="estado.extras.splice(i, 1)"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M18 6L6 18M6 6l12 12"
                stroke="currentColor"
                stroke-width="2.4"
                stroke-linecap="round"
              />
            </svg>
          </button>
        </li>
      </ul>

      <form class="extras-novo" @submit.prevent="adicionarExtra">
        <input
          v-model="novoExtra.nome"
          type="text"
          class="form-input"
          maxlength="60"
          placeholder="Ex.: Taxa de deslocamento"
          aria-label="Nome do adicional"
        />
        <CampoMoeda v-model="novoExtra.preco" placeholder="Valor" />
        <BotaoAdicionar type="submit" :disabled="!novoExtra.nome.trim()">Adicionar</BotaoAdicionar>
      </form>
    </section>

    <div class="barra-salvar" :class="{ 'barra-salvar--visivel': alterado }">
      <span>Você tem alterações não salvas.</span>
      <div>
        <button type="button" class="btn-secundario" :disabled="salvando" @click="descartar">
          Descartar
        </button>
        <button
          type="button"
          class="btn-primario"
          :disabled="salvando || !alterado"
          @click="salvar"
        >
          {{ salvando ? 'Salvando…' : 'Salvar serviços' }}
        </button>
      </div>
    </div>

    <ModalConfirmacao
      :aberto="!!removendo"
      titulo="Remover especialidade?"
      :texto="`${removendo?.nome ?? ''} e os serviços listados nela sairão do seu perfil quando você salvar.`"
      confirmar-texto="Remover"
      perigo
      @fechar="removendo = null"
      @confirmar="confirmarRemocao"
    />
  </div>
</template>

<style scoped>
.servicos {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.bloco {
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
  padding: 1.5rem 1.25rem;
  border: 1px solid rgba(201, 211, 227, 0.6);
  border-radius: 1.1rem;
  background: var(--color-neutral-light-white);
  box-shadow: 0 0.5rem 1.5rem rgba(22, 29, 39, 0.04);
  animation: surgir 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.bloco:first-child {
  position: relative;
  z-index: 2;
}

.bloco__cabecalho h2 {
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--color-neutral-dark);
}

.bloco__cabecalho p {
  font-size: 0.84rem;
  color: var(--color-neutral-lightest);
}

.especialidades {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 24rem), 1fr));
  gap: 1rem;
}

.especialidade {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1.15rem;
  border: 1px solid var(--color-neutral-light-light);
  border-radius: 0.95rem;
  background: var(--color-neutral-light-lightest);
}

.especialidade__topo {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
}

.especialidade__identidade {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.especialidade__icone {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 0.75rem;
  background: var(--color-neutral-light-white);
  box-shadow: 0 0.25rem 0.75rem rgba(22, 29, 39, 0.06);
}

.especialidade__icone img {
  width: 1.6rem;
  height: 1.6rem;
}

.especialidade__rotulo {
  font-size: 0.7rem;
  color: var(--color-neutral-lightest);
}

.especialidade h3 {
  font-size: 1rem;
  font-weight: 600;
  color: var(--color-neutral-dark);
}

.especialidade__preco {
  max-width: 14rem;
}

.especialidade__servicos {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.servicos-lista {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  list-style: none;
}

.servicos-lista li {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 9.5rem auto;
  align-items: center;
  gap: 0.5rem;
  padding: 0.35rem 0.35rem 0.35rem 0.75rem;
  border-radius: 0.65rem;
  background: var(--color-neutral-light-white);
}

.servicos-lista__nome {
  overflow: hidden;
  font-size: 0.84rem;
  font-weight: 500;
  color: var(--color-neutral-dark);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.servicos-novo {
  display: flex;
  gap: 0.5rem;
}

.servicos-novo .btn-secundario {
  height: 40px;
  flex-shrink: 0;
  font-size: 0.8rem;
}

.botao-icone {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 2.1rem;
  height: 2.1rem;
  border: none;
  border-radius: 0.6rem;
  background: transparent;
  color: var(--color-neutral-lightest);
  cursor: pointer;
  transition:
    background 0.2s ease,
    color 0.2s ease;
}

.botao-icone:hover {
  background: var(--color-neutral-light-light);
  color: var(--color-neutral-dark);
}

.botao-icone--perigo:hover {
  background: var(--color-error-light);
  color: var(--color-error-dark);
}

.nova-especialidade {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  max-width: 26rem;
}

.precos {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr));
  gap: 1rem;
}

.dica {
  font-size: 0.74rem;
  color: var(--color-neutral-lightest);
}

.extras-novo {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.6rem;
}

.barra-salvar {
  position: sticky;
  bottom: 1rem;
  z-index: 5;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.85rem 1rem;
  border: 1px solid rgba(201, 211, 227, 0.6);
  border-radius: 1rem;
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(10px);
  box-shadow: 0 1rem 2.5rem rgba(22, 29, 39, 0.12);
  opacity: 0;
  pointer-events: none;
  transform: translateY(1rem);
  transition:
    opacity 0.25s ease,
    transform 0.25s ease;
}

.barra-salvar--visivel {
  opacity: 1;
  pointer-events: auto;
  transform: translateY(0);
}

.barra-salvar span {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--color-neutral-dark);
}

.barra-salvar div {
  display: flex;
  gap: 0.6rem;
}

.barra-salvar button {
  height: 40px;
}

.item-enter-active,
.item-leave-active {
  transition:
    opacity 0.25s ease,
    transform 0.25s ease;
}

.item-enter-from,
.item-leave-to {
  opacity: 0;
  transform: scale(0.97);
}

@media (min-width: 640px) {
  .extras-novo {
    grid-template-columns: minmax(0, 1fr) 10rem auto;
    align-items: center;
  }
}

@media (max-width: 30rem) {
  .servicos-lista li {
    grid-template-columns: minmax(0, 1fr) auto;
  }

  .servicos-lista__preco {
    grid-column: 1;
    grid-row: 2;
  }
}

@media (min-width: 768px) {
  .bloco {
    padding: 1.75rem 2rem;
  }
}
</style>
