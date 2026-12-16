<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref, watch } from 'vue'
import ModalBase from '@/components/comum/ModalBase.vue'
import {
  adicionarItemPortfolio,
  editarItemPortfolio,
  trocarFotoPortfolio,
} from '@/services/portfolio'
import type { PortfolioItem } from '@/types/prestador'
import { mensagemDeErro } from '@/utils/erros'
import uploadIcon from '@/assets/icons/upload-nuvem.svg'

const props = defineProps<{
  aberto: boolean
  prestadorId: number
  item: PortfolioItem | null
  categoriasDisponiveis: string[]
}>()

const emit = defineEmits<{ fechar: []; salvo: [] }>()

const form = reactive({ titulo: '', descricao: '', categorias: [] as string[] })
const foto = ref<File | null>(null)
const previa = ref('')
const salvando = ref(false)
const erro = ref('')
const tentou = ref(false)
const inputFoto = ref<HTMLInputElement | null>(null)
const arrastando = ref(false)

const editando = computed(() => !!props.item)
const imagemAtual = computed(() => previa.value || props.item?.imagemUrl || '')
const valido = computed(() => !!form.titulo.trim() && (editando.value || !!foto.value))

function limparPrevia() {
  if (previa.value) URL.revokeObjectURL(previa.value)
  previa.value = ''
}

watch(
  () => props.aberto,
  (aberto) => {
    if (!aberto) return
    form.titulo = props.item?.titulo ?? ''
    form.descricao = props.item?.descricao ?? ''
    form.categorias = [...(props.item?.categorias ?? [])]
    foto.value = null
    limparPrevia()
    erro.value = ''
    tentou.value = false
  },
)

function definirFoto(arquivo: File | undefined) {
  if (!arquivo) return
  if (!arquivo.type.startsWith('image/')) {
    erro.value = 'Escolha um arquivo de imagem.'
    return
  }
  erro.value = ''
  limparPrevia()
  foto.value = arquivo
  previa.value = URL.createObjectURL(arquivo)
}

function aoEscolher(evento: Event) {
  const input = evento.target as HTMLInputElement
  definirFoto(input.files?.[0])
  input.value = ''
}

function aoSoltar(evento: DragEvent) {
  arrastando.value = false
  definirFoto(evento.dataTransfer?.files[0])
}

function alternarCategoria(categoria: string) {
  const indice = form.categorias.indexOf(categoria)
  if (indice >= 0) form.categorias.splice(indice, 1)
  else form.categorias.push(categoria)
}

async function salvar() {
  tentou.value = true
  if (!valido.value) return
  salvando.value = true
  erro.value = ''
  const dados = {
    titulo: form.titulo.trim(),
    descricao: form.descricao.trim(),
    categorias: [...form.categorias],
  }
  try {
    if (props.item) {
      await editarItemPortfolio(props.item.id, dados)
      if (foto.value) await trocarFotoPortfolio(props.item.id, foto.value)
    } else if (foto.value) {
      await adicionarItemPortfolio(props.prestadorId, dados, foto.value)
    }
    emit('salvo')
    emit('fechar')
  } catch (e) {
    erro.value = mensagemDeErro(e, 'Não foi possível salvar o trabalho.')
  } finally {
    salvando.value = false
  }
}

onBeforeUnmount(limparPrevia)
</script>

<template>
  <ModalBase
    :aberto="aberto"
    :rotulo="editando ? 'Editar trabalho' : 'Adicionar trabalho'"
    largura="38rem"
    :fechavel="!salvando"
    @fechar="emit('fechar')"
  >
    <div class="modal-cabecalho">
      <h2 class="modal-titulo">
        {{ editando ? 'Editar trabalho' : 'Novo trabalho no portfólio' }}
      </h2>
      <p class="modal-subtitulo">Fotos reais do seu trabalho passam mais confiança aos clientes.</p>
    </div>

    <form class="modal-corpo" novalidate @submit.prevent="salvar">
      <div
        class="foto"
        :class="{
          'foto--arrastando': arrastando,
          'foto--erro': tentou && !editando && !foto,
          'foto--com-imagem': imagemAtual,
        }"
        @dragover.prevent="arrastando = true"
        @dragleave="arrastando = false"
        @drop.prevent="aoSoltar"
      >
        <img v-if="imagemAtual" :src="imagemAtual" alt="Prévia do trabalho" class="foto__previa" />
        <div class="foto__conteudo">
          <img :src="uploadIcon" alt="" class="foto__icone" />
          <span>{{
            imagemAtual ? 'Trocar foto' : 'Arraste uma foto ou clique para escolher'
          }}</span>
          <button type="button" class="btn-secundario foto__botao" @click="inputFoto?.click()">
            {{ imagemAtual ? 'Escolher outra' : 'Escolher foto' }}
          </button>
        </div>
        <input
          ref="inputFoto"
          type="file"
          accept="image/*"
          class="foto__input"
          @change="aoEscolher"
        />
      </div>
      <p v-if="tentou && !editando && !foto" class="erro-texto">Adicione uma foto do trabalho.</p>

      <div class="form-grupo">
        <label class="form-rotulo" for="portfolio-titulo">Título</label>
        <input
          id="portfolio-titulo"
          v-model="form.titulo"
          type="text"
          class="form-input"
          :class="{ 'input-erro': tentou && !form.titulo.trim() }"
          maxlength="80"
          placeholder="Ex.: Reforma de banheiro completo"
        />
        <p v-if="tentou && !form.titulo.trim()" class="erro-texto">Dê um título ao trabalho.</p>
      </div>

      <div class="form-grupo">
        <label class="form-rotulo" for="portfolio-descricao">
          Descrição
          <span class="rotulo-opcional">(opcional)</span>
        </label>
        <textarea
          id="portfolio-descricao"
          v-model="form.descricao"
          class="form-textarea"
          rows="3"
          maxlength="255"
          placeholder="Conte o que foi feito, materiais usados, prazo…"
        ></textarea>
        <span class="contador-caracteres">{{ form.descricao.length }}/255</span>
      </div>

      <div v-if="categoriasDisponiveis.length" class="form-grupo">
        <span class="form-rotulo">
          Especialidades relacionadas
          <span class="rotulo-opcional">(usadas no filtro do portfólio)</span>
        </span>
        <div class="chips-opcoes">
          <button
            v-for="categoria in categoriasDisponiveis"
            :key="categoria"
            type="button"
            class="chip-opcao"
            :class="{ 'chip-opcao--ativo': form.categorias.includes(categoria) }"
            @click="alternarCategoria(categoria)"
          >
            {{ categoria }}
          </button>
        </div>
      </div>

      <p v-if="erro" class="erro-servidor-texto" role="alert">{{ erro }}</p>

      <div class="modal-rodape">
        <button type="button" class="btn-secundario" :disabled="salvando" @click="emit('fechar')">
          Cancelar
        </button>
        <button type="submit" class="btn-primario" :disabled="salvando">
          {{ salvando ? 'Salvando…' : editando ? 'Salvar alterações' : 'Publicar trabalho' }}
        </button>
      </div>
    </form>
  </ModalBase>
</template>

<style scoped>
.foto {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 12rem;
  border: 1.5px dashed var(--color-neutral-light-medium);
  border-radius: 1rem;
  background: var(--color-neutral-light-lightest);
  overflow: hidden;
  transition:
    border-color 0.2s ease,
    background 0.2s ease;
}

.foto--arrastando {
  border-color: var(--color-primary-medium);
  background: color-mix(in srgb, var(--color-primary-lightest) 18%, white);
}

.foto--erro {
  border-color: var(--color-error-medium);
}

.foto__previa {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.foto__conteudo {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 1.25rem;
  text-align: center;
  font-size: 0.82rem;
  color: var(--color-neutral-medium);
}

.foto--com-imagem .foto__conteudo {
  margin-top: auto;
  width: 100%;
  padding: 2.5rem 1rem 1rem;
  background: linear-gradient(180deg, transparent 0%, rgba(17, 17, 40, 0.72) 100%);
  color: var(--color-neutral-light-white);
  align-self: flex-end;
}

.foto--com-imagem {
  min-height: 15rem;
  align-items: flex-end;
}

.foto--com-imagem .foto__icone {
  display: none;
}

.foto__icone {
  width: 2.25rem;
  height: 2.25rem;
}

.foto__botao {
  height: 36px;
  font-size: 0.8rem;
  background: var(--color-neutral-light-white);
}

.foto__input {
  display: none;
}
</style>
