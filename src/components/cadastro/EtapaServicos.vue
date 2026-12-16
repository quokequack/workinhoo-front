<script setup lang="ts">
import { reactive, ref, computed, watch, onMounted } from 'vue'
import SelectCustomizado from '@/components/comum/SelectCustomizado.vue'
import ModalLocalizacaoMapa from '@/components/cadastro/ModalLocalizacaoMapa.vue'
import { listarBairros } from '@/services/catalogo'

interface Servicos {
  is_prestador: boolean
  prestador: {
    descricao: string
    instagram: string | null
    cidade_id: number | null
    atende_cidade_toda: boolean
    latitude: number | null
    longitude: number | null
    especialidades: Record<string, string[]>
    bairros: number[]
  } | null
}

interface OpcaoSelect {
  value: string | number
  label: string
}

const props = withDefaults(
  defineProps<{
    dados: Servicos
    carregando: boolean
    erro?: string | null
    carregandoCidades: boolean
    carregandoEspecialidades: boolean
    erroCidades?: string | null
    erroEspecialidades?: string | null
    cidadesDisponiveis: { value: number; label: string }[]
    especialidadesDisponiveis: { value: string; label: string }[]
    conversao?: boolean
  }>(),
  { erro: null, conversao: false },
)

const emit = defineEmits<{
  recarregarCidades: []
  recarregarEspecialidades: []
  cadastrar: [dados: Servicos]
  voltar: []
  atualizar: [dados: Servicos]
}>()

const cacheBairros: Record<number, OpcaoSelect[]> = {}

const enviado = ref(false)
const agitando = ref(false)
const entrou = ref(false)

const isPrestador = ref(props.conversao || props.dados.is_prestador)

const especialidadesIds = ref<string[]>(Object.keys(props.dados.prestador?.especialidades ?? {}))

const subcategorias = ref<Record<string, string[]>>(
  Object.fromEntries(
    Object.entries(props.dados.prestador?.especialidades ?? {}).map(([id, subs]) => [
      id,
      [...subs],
    ]),
  ),
)

const inputSubcategorias = reactive<Record<string, string>>({})
const inputsAbandonados = reactive<Record<string, boolean>>({})

const prestadorForm = reactive({
  descricao: props.dados.prestador?.descricao ?? '',
  instagram: props.dados.prestador?.instagram ?? '',
  cidade_id: props.dados.prestador?.cidade_id ?? (null as number | null),
  atende_cidade_toda: props.dados.prestador?.atende_cidade_toda ?? true,
  latitude: props.dados.prestador?.latitude ?? (null as number | null),
  longitude: props.dados.prestador?.longitude ?? (null as number | null),
  bairros: [...(props.dados.prestador?.bairros ?? [])] as number[],
})

const opcoesCidades = computed(() => props.cidadesDisponiveis)
const opcoesEspecialidades = computed(() => props.especialidadesDisponiveis)
const opcoesBairros = ref<OpcaoSelect[]>([])
const carregandoBairros = ref(false)
let montado = false

const mapaAberto = ref(false)
const localizacaoSalva = computed(
  () => prestadorForm.latitude !== null && prestadorForm.longitude !== null,
)

watch(especialidadesIds, (novasIds, antigasIds) => {
  if (!antigasIds) return
  antigasIds.forEach((id) => {
    if (!novasIds.includes(id)) {
      delete subcategorias.value[id]
      delete inputSubcategorias[id]
    }
  })
  novasIds.forEach((id) => {
    if (!subcategorias.value[id]) {
      subcategorias.value[id] = []
    }
  })
})

function onBlurSubcategoria(especialidadeId: string) {
  const texto = (inputSubcategorias[especialidadeId] ?? '').trim()
  inputsAbandonados[especialidadeId] = texto.length > 0
}

function onFocusSubcategoria(especialidadeId: string) {
  inputsAbandonados[especialidadeId] = false
}

function adicionarSubcategoria(especialidadeId: string) {
  const texto = (inputSubcategorias[especialidadeId] ?? '').trim()
  if (!texto) return
  if (!subcategorias.value[especialidadeId]) subcategorias.value[especialidadeId] = []
  subcategorias.value[especialidadeId].push(texto)
  inputSubcategorias[especialidadeId] = ''
  inputsAbandonados[especialidadeId] = false
}

function removerSubcategoria(especialidadeId: string, index: number) {
  subcategorias.value[especialidadeId]?.splice(index, 1)
}

function onInputSubcategoriaKeydown(especialidadeId: string, event: KeyboardEvent) {
  if (event.key === 'Enter') {
    event.preventDefault()
    adicionarSubcategoria(especialidadeId)
  }
}

const especialidadesPayload = computed<Record<string, string[]>>(() =>
  Object.fromEntries(especialidadesIds.value.map((id) => [id, subcategorias.value[id] ?? []])),
)

async function carregarBairros(cidadeId: number, preservarBairros = false) {
  if (cacheBairros[cidadeId]) {
    opcoesBairros.value = cacheBairros[cidadeId]
    if (!preservarBairros) prestadorForm.bairros = []
    return
  }
  carregandoBairros.value = true
  if (!preservarBairros) prestadorForm.bairros = []
  try {
    const opcoes = await listarBairros(cidadeId)
    cacheBairros[cidadeId] = opcoes
    opcoesBairros.value = opcoes
  } catch {
    opcoesBairros.value = []
  } finally {
    carregandoBairros.value = false
  }
}

watch(
  () => prestadorForm.cidade_id,
  (id) => {
    if (!montado) return
    if (id !== null) carregarBairros(id)
    else opcoesBairros.value = []
  },
)

watch(
  [isPrestador, prestadorForm, especialidadesIds, subcategorias],
  () => {
    emit('atualizar', {
      is_prestador: isPrestador.value,
      prestador: isPrestador.value
        ? {
            ...prestadorForm,
            especialidades: especialidadesPayload.value,
            bairros: prestadorForm.atende_cidade_toda ? [] : prestadorForm.bairros,
          }
        : null,
    })
  },
  { deep: true },
)

onMounted(() => {
  montado = true
  if (isPrestador.value && prestadorForm.cidade_id) {
    carregarBairros(prestadorForm.cidade_id, true)
  }
})

function confirmarLocalizacao(latitude: number, longitude: number) {
  prestadorForm.latitude = latitude
  prestadorForm.longitude = longitude
  mapaAberto.value = false
}

function removerLocalizacao() {
  prestadorForm.latitude = null
  prestadorForm.longitude = null
}

const bairrosSelecionados = computed({
  get: () => prestadorForm.bairros.map(String),
  set: (v: string[]) => {
    prestadorForm.bairros = v.map(Number)
  },
})

const cidadeIdStr = computed({
  get: () => (prestadorForm.cidade_id !== null ? String(prestadorForm.cidade_id) : ''),
  set: (v: string) => {
    prestadorForm.cidade_id = v ? Number(v) : null
  },
})

function validar() {
  if (!isPrestador.value) return true
  return (
    especialidadesIds.value.length > 0 &&
    prestadorForm.cidade_id !== null &&
    prestadorForm.descricao.trim().length > 0 &&
    (prestadorForm.atende_cidade_toda || prestadorForm.bairros.length > 0)
  )
}

function onAnimacaoEntrar() {
  entrou.value = true
}

function handleCadastrar() {
  enviado.value = true
  if (!validar()) {
    agitando.value = true
    setTimeout(() => (agitando.value = false), 500)
    return
  }

  const payload: Servicos = {
    is_prestador: isPrestador.value,
    prestador: isPrestador.value
      ? {
          descricao: prestadorForm.descricao.trim(),
          instagram: prestadorForm.instagram?.trim() || null,
          cidade_id: prestadorForm.cidade_id!,
          atende_cidade_toda: prestadorForm.atende_cidade_toda,
          latitude: prestadorForm.latitude,
          longitude: prestadorForm.longitude,
          especialidades: especialidadesPayload.value,
          bairros: prestadorForm.atende_cidade_toda ? [] : prestadorForm.bairros,
        }
      : null,
  }
  emit('cadastrar', payload)
}
</script>

<template>
  <form
    @submit.prevent="handleCadastrar"
    class="form-etapa"
    :class="{
      'form-etapa--entrar': !entrou,
      'form-agitando': agitando,
    }"
    @animationend="onAnimacaoEntrar"
    novalidate
  >
    <div v-if="!conversao" class="pergunta-wrapper">
      <h3 class="pergunta-titulo">Você deseja oferecer serviços na plataforma?</h3>
      <div class="radio-grupo">
        <label class="radio-item">
          <input type="radio" :value="false" v-model="isPrestador" class="radio-input" />
          <span class="radio-circulo"></span>
          <span class="radio-texto">Não, apenas quero contratar</span>
        </label>
        <label class="radio-item">
          <input type="radio" :value="true" v-model="isPrestador" class="radio-input" />
          <span class="radio-circulo"></span>
          <span class="radio-texto">Sim, quero prestar serviços</span>
        </label>
      </div>
    </div>

    <Transition name="servicos-expandir">
      <div v-if="isPrestador" class="servicos-bloco">
        <div v-if="!conversao" class="separador">
          <div class="separador-linha"></div>
          <div class="separador-icone">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path
                d="M6 9l6 6 6-6"
                stroke="currentColor"
                stroke-width="2.2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </div>
          <div class="separador-linha"></div>
        </div>

        <h3 v-if="!conversao" class="servicos-titulo">Informações profissionais</h3>

        <div class="form-grupo">
          <label class="form-rotulo">Especialidades</label>
          <SelectCustomizado
            v-model="especialidadesIds"
            :opcoes="opcoesEspecialidades"
            placeholder="Selecione suas especialidades"
            :multiplo="true"
            :carregando="carregandoEspecialidades"
            :class="{ 'select-erro': enviado && !especialidadesIds.length }"
          />
          <p v-if="erroEspecialidades" class="erro-texto" role="alert">
            {{ erroEspecialidades }}
            <button
              type="button"
              class="catalogo-recarregar"
              @click="emit('recarregarEspecialidades')"
            >
              Tentar novamente
            </button>
          </p>
          <p v-if="enviado && !especialidadesIds.length" class="erro-texto">
            Selecione ao menos uma especialidade
          </p>
        </div>

        <Transition name="servicos-expandir">
          <div v-if="especialidadesIds.length" class="subcategorias-wrapper">
            <div class="subcategorias-header">
              <label class="form-rotulo">
                Subcategorias por especialidade
                <span class="rotulo-opcional">(opcional)</span>
              </label>
            </div>

            <div class="subcategorias-lista">
              <div v-for="id in especialidadesIds" :key="id" class="subcategoria-bloco">
                <p class="subcategoria-nome">
                  {{ opcoesEspecialidades.find((e) => String(e.value) === id)?.label }}
                </p>

                <div v-if="(subcategorias[id] ?? []).length" class="chips-lista">
                  <span v-for="(sub, i) in subcategorias[id]" :key="i" class="chip">
                    {{ sub }}
                    <button
                      type="button"
                      class="chip-remover"
                      @click="removerSubcategoria(id, i)"
                      :aria-label="`Remover ${sub}`"
                    >
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none">
                        <path
                          d="M18 6L6 18M6 6l12 12"
                          stroke="currentColor"
                          stroke-width="2.5"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                        />
                      </svg>
                    </button>
                  </span>
                </div>

                <div class="subcategoria-input-row">
                  <input
                    type="text"
                    class="form-input subcategoria-input"
                    placeholder="Ex.: Residencial, Industrial..."
                    v-model="inputSubcategorias[id]"
                    @keydown="onInputSubcategoriaKeydown(id, $event)"
                    @blur="onBlurSubcategoria(id)"
                    @focus="onFocusSubcategoria(id)"
                    autocomplete="off"
                  />
                  <button
                    type="button"
                    class="btn-add-sub"
                    @click="adicionarSubcategoria(id)"
                    :disabled="!(inputSubcategorias[id] ?? '').trim()"
                    aria-label="Adicionar subcategoria"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M12 5v14M5 12h14"
                        stroke="currentColor"
                        stroke-width="2.5"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      />
                    </svg>
                  </button>
                </div>
                <p v-if="inputsAbandonados[id]" class="dica-texto">
                  Clique em <strong>+</strong> para adicionar
                </p>
              </div>
            </div>
          </div>
        </Transition>

        <div class="form-grupo">
          <label class="form-rotulo">Descrição profissional</label>
          <textarea
            v-model="prestadorForm.descricao"
            class="form-textarea"
            :class="{ 'input-erro': enviado && !prestadorForm.descricao.trim() }"
            placeholder="Descreva seus serviços, experiência e diferenciais"
            rows="4"
          />
          <p v-if="enviado && !prestadorForm.descricao.trim()" class="erro-texto">
            Campo obrigatório
          </p>
        </div>

        <div class="form-grupo">
          <label class="form-rotulo">
            Instagram
            <span class="rotulo-opcional">(opcional)</span>
          </label>
          <input
            v-model="prestadorForm.instagram"
            type="text"
            class="form-input"
            placeholder="@seuusuario"
            autocomplete="off"
          />
        </div>

        <div class="form-grupo">
          <label class="form-rotulo">Cidade</label>
          <SelectCustomizado
            v-model="cidadeIdStr"
            :opcoes="opcoesCidades"
            placeholder="Selecione sua cidade"
            :multiplo="false"
            :carregando="carregandoCidades"
            :class="{ 'select-erro': enviado && !prestadorForm.cidade_id }"
          />
          <p v-if="erroCidades" class="erro-texto" role="alert">
            {{ erroCidades }}
            <button type="button" class="catalogo-recarregar" @click="emit('recarregarCidades')">
              Tentar novamente
            </button>
          </p>
          <p v-if="enviado && !prestadorForm.cidade_id" class="erro-texto">Selecione uma cidade</p>
        </div>

        <div class="form-grupo">
          <label class="form-rotulo">Área de atendimento</label>
          <div class="toggle-wrapper">
            <button
              type="button"
              class="toggle-btn"
              :class="{ 'toggle-ativo': prestadorForm.atende_cidade_toda }"
              @click="prestadorForm.atende_cidade_toda = true"
            >
              Cidade toda
            </button>
            <button
              type="button"
              class="toggle-btn"
              :class="{ 'toggle-ativo': !prestadorForm.atende_cidade_toda }"
              @click="prestadorForm.atende_cidade_toda = false"
            >
              Bairros específicos
            </button>
          </div>
        </div>

        <Transition name="servicos-expandir">
          <div v-if="!prestadorForm.atende_cidade_toda" class="form-grupo">
            <label class="form-rotulo">Bairros atendidos</label>
            <SelectCustomizado
              v-model="bairrosSelecionados"
              :opcoes="opcoesBairros"
              placeholder="Selecione os bairros"
              :multiplo="true"
              :carregando="carregandoBairros"
              :disabled="!prestadorForm.cidade_id"
              :class="{ 'select-erro': enviado && !prestadorForm.bairros.length }"
            />
            <p v-if="!prestadorForm.cidade_id" class="dica-texto">Selecione uma cidade primeiro</p>
            <p v-else-if="enviado && !prestadorForm.bairros.length" class="erro-texto">
              Selecione ao menos um bairro
            </p>
          </div>
        </Transition>

        <div class="form-grupo">
          <label class="form-rotulo">
            Localização
            <span class="rotulo-opcional">(opcional)</span>
          </label>

          <div v-if="localizacaoSalva" class="localizacao-salva">
            <div class="localizacao-salva-info">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path
                  d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
                <circle cx="12" cy="10" r="3" stroke="currentColor" stroke-width="2" />
              </svg>
              <span>Localização salva</span>
              <span class="localizacao-coords"
                >{{ prestadorForm.latitude?.toFixed(4) }},
                {{ prestadorForm.longitude?.toFixed(4) }}</span
              >
            </div>
            <div class="localizacao-acoes">
              <button type="button" class="btn-loc-acao" @click="mapaAberto = true">Editar</button>
              <button
                type="button"
                class="btn-loc-acao btn-loc-remover"
                @click="removerLocalizacao"
              >
                Remover
              </button>
            </div>
          </div>

          <button v-else type="button" class="btn-mapa" @click="mapaAberto = true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path
                d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <circle cx="12" cy="10" r="3" stroke="currentColor" stroke-width="2" />
            </svg>
            Adicionar localização no mapa
          </button>

          <ModalLocalizacaoMapa
            :aberto="mapaAberto"
            :latitude="prestadorForm.latitude"
            :longitude="prestadorForm.longitude"
            @fechar="mapaAberto = false"
            @confirmar="confirmarLocalizacao"
          />
        </div>
      </div>
    </Transition>

    <p v-if="props.erro" class="erro-servidor-texto">{{ props.erro }}</p>

    <div class="form-acoes">
      <button type="button" class="btn-secundario" @click="$emit('voltar')">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
          <path
            d="M19 12H5M12 19l-7-7 7-7"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        {{ conversao ? 'Cancelar' : 'Voltar' }}
      </button>
      <button type="submit" class="btn-primario" :disabled="carregando">
        <svg
          v-if="carregando"
          class="spinner"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
        >
          <circle
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            stroke-width="3"
            stroke-dasharray="31.4 31.4"
            stroke-linecap="round"
          />
        </svg>
        <template v-if="conversao">
          {{ carregando ? 'Ativando perfil...' : 'Ativar perfil profissional' }}
        </template>
        <template v-else>{{ carregando ? 'Cadastrando...' : 'Cadastrar' }}</template>
      </button>
    </div>
  </form>
</template>

<style scoped>
.catalogo-recarregar {
  border: 0;
  padding: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-decoration: underline;
  cursor: pointer;
}
.pergunta-wrapper {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.pergunta-titulo {
  font-size: 1rem;
  font-weight: 700;
  color: var(--color-neutral-darkest);
  line-height: 1.4;
}

.radio-grupo {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.radio-item {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  cursor: pointer;
  padding: 0.2rem 0;
}

.radio-input {
  display: none;
}

.radio-circulo {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: 2px solid var(--color-neutral-light-medium);
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: border-color 0.22s ease;
  position: relative;
}

.radio-circulo::after {
  content: '';
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--color-primary-medium);
  opacity: 0;
  transform: scale(0);
  transition:
    opacity 0.22s ease,
    transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.radio-input:checked + .radio-circulo {
  border-color: var(--color-primary-medium);
}

.radio-input:checked + .radio-circulo::after {
  opacity: 1;
  transform: scale(1);
}

.radio-item:hover .radio-circulo {
  border-color: var(--color-primary-light);
}

.radio-texto {
  font-size: 0.85rem;
  color: var(--color-neutral-dark);
  font-weight: 500;
  transition: color 0.2s ease;
}

.radio-input:checked ~ .radio-texto {
  color: var(--color-neutral-darkest);
  font-weight: 600;
}

.servicos-bloco {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.separador {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.separador-linha {
  flex: 1;
  height: 1px;
  background: var(--color-neutral-light-light);
}

.separador-icone {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 1.5px solid var(--color-neutral-light-medium);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-neutral-light-dark);
  flex-shrink: 0;
}

.servicos-titulo {
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--color-neutral-darkest);
}

.select-erro :deep(.select-gatilho) {
  border-color: var(--color-error-medium) !important;
  box-shadow: 0 0 0 3px rgba(255, 97, 109, 0.12) !important;
}

.dica-texto {
  font-size: 0.72rem;
  color: var(--color-neutral-light-dark);
  font-weight: 500;
}

.subcategorias-wrapper {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 0.75rem;
  background: var(--color-neutral-light-lightest);
  border: 1.5px solid var(--color-neutral-light-light);
  border-radius: 12px;
}

.subcategorias-header {
  display: flex;
  align-items: baseline;
  gap: 0;
}

.subcategorias-lista {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.subcategoria-bloco {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  padding-top: 0.65rem;
  border-top: 1px solid var(--color-neutral-light-light);
}

.subcategoria-bloco:first-child {
  padding-top: 0;
  border-top: none;
}

.subcategoria-nome {
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--color-neutral-darkest);
}

.chips-lista {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.chip {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.2rem 0.55rem 0.2rem 0.65rem;
  background: var(--color-primary-medium);
  color: white;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 600;
  line-height: 1;
}

.chip-remover {
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.25);
  border: none;
  border-radius: 50%;
  width: 16px;
  height: 16px;
  padding: 0;
  cursor: pointer;
  color: white;
  flex-shrink: 0;
  transition: background 0.18s ease;
}

.chip-remover:hover {
  background: rgba(255, 255, 255, 0.45);
}

.subcategoria-input-row {
  display: flex;
  gap: 0.4rem;
  align-items: center;
}

.subcategoria-input {
  flex: 1;
  height: 36px;
  font-size: 0.78rem;
}

.subcategoria-input:focus {
  transform: none;
}

.btn-add-sub {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  border: 1.5px solid var(--color-primary-medium);
  border-radius: 10px;
  background: transparent;
  color: var(--color-primary-medium);
  cursor: pointer;
  transition:
    background 0.2s ease,
    color 0.2s ease,
    transform 0.2s ease;
}

.btn-add-sub:hover:not(:disabled) {
  background: var(--color-primary-medium);
  color: white;
  transform: scale(1.05);
}

.btn-add-sub:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.toggle-wrapper {
  display: flex;
  border: 1.5px solid var(--color-neutral-light-medium);
  border-radius: 10px;
  overflow: hidden;
}

.toggle-btn {
  flex: 1;
  height: 38px;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  border: none;
  background: var(--color-neutral-light-white);
  color: var(--color-neutral-light-dark);
  transition:
    background 0.2s ease,
    color 0.2s ease;
}

.toggle-btn + .toggle-btn {
  border-left: 1.5px solid var(--color-neutral-light-medium);
}

.toggle-ativo {
  background: var(--color-primary-medium);
  color: white;
}

.btn-mapa {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  height: 40px;
  padding: 0 0.9rem;
  border: 1.5px dashed var(--color-neutral-light-medium);
  border-radius: 10px;
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--color-neutral-medium);
  background: transparent;
  cursor: pointer;
  transition:
    border-color 0.2s ease,
    color 0.2s ease;
  width: fit-content;
}

.btn-mapa:hover {
  border-color: var(--color-primary-medium);
  color: var(--color-primary-medium);
}

.localizacao-salva {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.55rem 0.75rem;
  border: 1.5px solid var(--color-neutral-light-light);
  border-radius: 10px;
  background: var(--color-neutral-light-lightest);
  gap: 0.5rem;
}

.localizacao-salva-info {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--color-neutral-dark);
}

.localizacao-coords {
  font-weight: 400;
  color: var(--color-neutral-medium);
  font-size: 0.72rem;
}

.localizacao-acoes {
  display: flex;
  gap: 0.5rem;
}

.btn-loc-acao {
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--color-primary-medium);
  background: none;
  border: none;
  cursor: pointer;
  padding: 0.2rem 0.4rem;
  border-radius: 6px;
  transition: background 0.2s ease;
}

.btn-loc-acao:hover {
  background: rgba(62, 58, 168, 0.08);
}

.btn-loc-remover {
  color: var(--color-error-dark);
}

.btn-loc-remover:hover {
  background: rgba(255, 97, 109, 0.08);
}

.servicos-expandir-enter-active {
  transition:
    opacity 0.3s ease,
    transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.servicos-expandir-leave-active {
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}

.servicos-expandir-enter-from {
  opacity: 0;
  transform: translateY(-12px);
}

.servicos-expandir-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
