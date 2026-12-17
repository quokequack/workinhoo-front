<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import SelectCustomizado from '@/components/comum/SelectCustomizado.vue'
import ModalLocalizacaoMapa from '@/components/cadastro/ModalLocalizacaoMapa.vue'
import { listarBairros, listarCidades, type Opcao } from '@/services/catalogo'
import { atualizarPerfilProfissional } from '@/services/perfil'
import { useAvisosStore } from '@/stores/avisos'
import type { Prestador } from '@/types/prestador'
import { errosDeCampo, mensagemDeErro } from '@/utils/erros'

const props = defineProps<{ prestador: Prestador }>()
const emit = defineEmits<{ salvo: [prestador: Prestador] }>()

const avisos = useAvisosStore()

const LIMITE_BIO = 1000

function estadoInicial() {
  return {
    descricao: props.prestador.bio,
    instagram: props.prestador.instagram,
    cidadeId: props.prestador.area.cidadeId,
    atendeCidadeToda: props.prestador.area.atendeCidadeToda,
    bairros: props.prestador.area.bairroIds.map(String),
    latitude: props.prestador.localizacao?.latitude ?? null,
    longitude: props.prestador.localizacao?.longitude ?? null,
  }
}

const form = reactive(estadoInicial())
const cidades = ref<Opcao<number>[]>([])
const bairros = ref<Opcao<number>[]>([])
const carregandoBairros = ref(false)
const salvando = ref(false)
const erros = ref<Record<string, string>>({})
const mapaAberto = ref(false)

const alterado = computed(() => JSON.stringify(form) !== JSON.stringify(estadoInicial()))

const cidadeSelecionada = computed({
  get: () => String(form.cidadeId),
  set: (valor: string) => {
    form.cidadeId = Number(valor)
    form.bairros = []
  },
})

const opcoesCidades = computed(() =>
  cidades.value.map((c) => ({ value: String(c.value), label: c.label })),
)
const opcoesBairros = computed(() =>
  bairros.value.map((b) => ({ value: String(b.value), label: b.label })),
)

async function carregarBairros(cidadeId: number) {
  carregandoBairros.value = true
  try {
    bairros.value = await listarBairros(cidadeId)
  } finally {
    carregandoBairros.value = false
  }
}

watch(() => form.cidadeId, carregarBairros)

watch(
  () => props.prestador,
  () => {
    if (!salvando.value) Object.assign(form, estadoInicial())
  },
)

function descartar() {
  Object.assign(form, estadoInicial())
  erros.value = {}
}

function confirmarLocalizacao(latitude: number, longitude: number) {
  form.latitude = latitude
  form.longitude = longitude
  mapaAberto.value = false
}

async function salvar() {
  erros.value = {}
  salvando.value = true
  try {
    const atualizado = await atualizarPerfilProfissional({
      descricao: form.descricao.trim(),
      instagram: form.instagram.trim().replace(/^@/, ''),
      cidade_id: form.cidadeId,
      atende_cidade_toda: form.atendeCidadeToda,
      bairros: form.atendeCidadeToda ? [] : form.bairros.map(Number),
      latitude: form.latitude,
      longitude: form.longitude,
    })
    emit('salvo', atualizado)
    avisos.sucesso('Perfil profissional atualizado.')
  } catch (erro) {
    erros.value = errosDeCampo(erro)
    if (!Object.keys(erros.value).length) avisos.erro(mensagemDeErro(erro))
  } finally {
    salvando.value = false
  }
}

onMounted(async () => {
  cidades.value = await listarCidades()
  carregarBairros(form.cidadeId)
})
</script>

<template>
  <form class="form-perfil" novalidate @submit.prevent="salvar">
    <section class="bloco">
      <header class="bloco__cabecalho">
        <h2>Apresentação</h2>
        <p>
          É o primeiro texto que o cliente lê no seu perfil. Conte sua experiência e diferenciais.
        </p>
      </header>

      <div class="form-grupo">
        <label class="form-rotulo" for="perfil-bio">Sobre você</label>
        <textarea
          id="perfil-bio"
          v-model="form.descricao"
          class="form-textarea"
          :class="{ 'input-erro': erros.descricao }"
          rows="6"
          :maxlength="LIMITE_BIO"
          placeholder="Ex.: Sou eletricista há 10 anos, especializado em instalações residenciais…"
        ></textarea>
        <div class="linha-ajuda">
          <p v-if="erros.descricao" class="erro-texto">{{ erros.descricao }}</p>
          <span class="contador-caracteres">{{ form.descricao.length }}/{{ LIMITE_BIO }}</span>
        </div>
      </div>

      <div class="form-grupo form-grupo--curto">
        <label class="form-rotulo" for="perfil-instagram">
          Instagram
          <span class="rotulo-opcional">(opcional)</span>
        </label>
        <div class="campo-prefixo">
          <span>@</span>
          <input
            id="perfil-instagram"
            v-model="form.instagram"
            type="text"
            class="form-input"
            placeholder="seuusuario"
            autocomplete="off"
          />
        </div>
      </div>
    </section>

    <section class="bloco">
      <header class="bloco__cabecalho">
        <h2>Onde você atende</h2>
        <p>Usamos essas informações para mostrar você nas buscas da região certa.</p>
      </header>

      <div class="grade">
        <div class="form-grupo">
          <span class="form-rotulo">Cidade</span>
          <SelectCustomizado
            v-model="cidadeSelecionada"
            :opcoes="opcoesCidades"
            :carregando="!cidades.length"
            placeholder="Selecione sua cidade"
          />
          <p v-if="erros.cidade_id" class="erro-texto">{{ erros.cidade_id }}</p>
        </div>

        <div class="form-grupo">
          <span class="form-rotulo">Área de atendimento</span>
          <div class="alternador" role="radiogroup" aria-label="Área de atendimento">
            <button
              type="button"
              role="radio"
              :aria-checked="form.atendeCidadeToda"
              :class="{ ativo: form.atendeCidadeToda }"
              @click="form.atendeCidadeToda = true"
            >
              Cidade toda
            </button>
            <button
              type="button"
              role="radio"
              :aria-checked="!form.atendeCidadeToda"
              :class="{ ativo: !form.atendeCidadeToda }"
              @click="form.atendeCidadeToda = false"
            >
              Bairros específicos
            </button>
          </div>
        </div>
      </div>

      <Transition name="expandir">
        <div v-if="!form.atendeCidadeToda" class="form-grupo">
          <span class="form-rotulo">Bairros atendidos</span>
          <SelectCustomizado
            v-model="form.bairros"
            :opcoes="opcoesBairros"
            multiplo
            :carregando="carregandoBairros"
            placeholder="Selecione os bairros"
          />
          <p v-if="erros.bairros" class="erro-texto">{{ erros.bairros }}</p>
          <p v-else class="dica">{{ form.bairros.length }} bairro(s) selecionado(s).</p>
        </div>
      </Transition>

      <div class="localizacao">
        <div class="localizacao__textos">
          <strong>Ponto de referência no mapa</strong>
          <span v-if="form.latitude !== null && form.longitude !== null">
            Marcado em {{ form.latitude.toFixed(4) }}, {{ form.longitude.toFixed(4) }}. Usado para
            calcular a distância até o cliente.
          </span>
          <span v-else>Opcional. Ajuda a aparecer em "Mais próximos" na busca.</span>
        </div>
        <div class="localizacao__acoes">
          <button type="button" class="btn-secundario" @click="mapaAberto = true">
            {{ form.latitude !== null ? 'Ajustar no mapa' : 'Marcar no mapa' }}
          </button>
          <button
            v-if="form.latitude !== null"
            type="button"
            class="link-remover"
            @click="((form.latitude = null), (form.longitude = null))"
          >
            Remover
          </button>
        </div>
      </div>
    </section>

    <div class="barra-salvar" :class="{ 'barra-salvar--visivel': alterado }">
      <span>Você tem alterações não salvas.</span>
      <div>
        <button type="button" class="btn-secundario" :disabled="salvando" @click="descartar">
          Descartar
        </button>
        <button type="submit" class="btn-primario" :disabled="salvando || !alterado">
          {{ salvando ? 'Salvando…' : 'Salvar perfil' }}
        </button>
      </div>
    </div>

    <ModalLocalizacaoMapa
      :aberto="mapaAberto"
      :latitude="form.latitude"
      :longitude="form.longitude"
      @fechar="mapaAberto = false"
      @confirmar="confirmarLocalizacao"
    />
  </form>
</template>

<style scoped>
.form-perfil {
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

.bloco:nth-of-type(2) {
  position: relative;
  z-index: 2;
  animation-delay: 60ms;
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

.form-grupo--curto {
  max-width: 22rem;
}

.linha-ajuda {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
}

.linha-ajuda .contador-caracteres {
  margin-left: auto;
}

.campo-prefixo {
  position: relative;
}

.campo-prefixo span {
  position: absolute;
  top: 50%;
  left: 0.8rem;
  transform: translateY(-50%);
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--color-primary-medium);
}

.campo-prefixo .form-input {
  padding-left: 1.75rem;
}

.grade {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr));
  gap: 1rem;
}

.alternador {
  display: grid;
  grid-template-columns: 1fr 1fr;
  padding: 0.25rem;
  border-radius: var(--raio-campo);
  background: var(--color-neutral-light-lightest);
}

.alternador button {
  height: 32px;
  border: none;
  border-radius: 0.5rem;
  background: transparent;
  color: var(--color-neutral-medium);
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  transition:
    background 0.2s ease,
    color 0.2s ease,
    box-shadow 0.2s ease;
}

.alternador button.ativo {
  background: var(--color-neutral-light-white);
  color: var(--color-primary-medium);
  box-shadow: 0 0.25rem 0.75rem rgba(22, 29, 39, 0.08);
}

.dica {
  font-size: 0.75rem;
  color: var(--color-neutral-lightest);
}

.localizacao {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem 1.1rem;
  border-radius: 0.85rem;
  background: var(--color-neutral-light-lightest);
}

.localizacao__textos {
  display: flex;
  flex-direction: column;
  max-width: 32rem;
}

.localizacao__textos strong {
  font-size: 0.88rem;
  color: var(--color-neutral-dark);
}

.localizacao__textos span {
  font-size: 0.78rem;
  line-height: 1.5;
  color: var(--color-neutral-lightest);
}

.localizacao__acoes {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.localizacao__acoes .btn-secundario {
  height: 38px;
  font-size: 0.8rem;
}

.link-remover {
  border: none;
  background: none;
  color: var(--color-error-dark);
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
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

.expandir-enter-active,
.expandir-leave-active {
  transition:
    opacity 0.25s ease,
    transform 0.25s ease;
}

.expandir-enter-from,
.expandir-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

@media (min-width: 768px) {
  .bloco {
    padding: 1.75rem 2rem;
  }
}
</style>
