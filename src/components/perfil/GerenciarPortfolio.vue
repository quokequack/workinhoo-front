<script setup lang="ts">
import { computed, ref } from 'vue'
import ModalConfirmacao from '@/components/comum/ModalConfirmacao.vue'
import ModalItemPortfolio from '@/components/perfil/ModalItemPortfolio.vue'
import { excluirItemPortfolio } from '@/services/portfolio'
import { useAvisosStore } from '@/stores/avisos'
import type { PortfolioItem, Prestador } from '@/types/prestador'
import { mensagemDeErro } from '@/utils/erros'
import { pluralizar } from '@/utils/formatos'
import portfolioVazioImg from '@/assets/images/ilustracoes/portfolio-vazio.webp'

const props = defineProps<{ prestador: Prestador }>()
const emit = defineEmits<{ alterado: [] }>()

const avisos = useAvisosStore()

const modalAberto = ref(false)
const itemEditado = ref<PortfolioItem | null>(null)
const itemExcluido = ref<PortfolioItem | null>(null)
const excluindo = ref(false)

const categorias = computed(() => props.prestador.especialidades.map((e) => e.nome))

function novo() {
  itemEditado.value = null
  modalAberto.value = true
}

function editar(item: PortfolioItem) {
  itemEditado.value = item
  modalAberto.value = true
}

function aoSalvar() {
  avisos.sucesso(itemEditado.value ? 'Trabalho atualizado.' : 'Trabalho publicado no portfólio!')
  emit('alterado')
}

async function excluir() {
  if (!itemExcluido.value) return
  excluindo.value = true
  try {
    await excluirItemPortfolio(itemExcluido.value.id)
    avisos.sucesso('Trabalho removido do portfólio.')
    itemExcluido.value = null
    emit('alterado')
  } catch (erro) {
    avisos.erro(mensagemDeErro(erro))
  } finally {
    excluindo.value = false
  }
}
</script>

<template>
  <section class="portfolio">
    <header class="portfolio__cabecalho">
      <div>
        <h2>Seu portfólio</h2>
        <p>
          {{
            pluralizar(prestador.portfolio.length, 'trabalho publicado', 'trabalhos publicados')
          }}. Fotos bem iluminadas e com antes e depois chamam mais atenção.
        </p>
      </div>
      <button type="button" class="btn-primario" @click="novo">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 5v14M5 12h14"
            stroke="currentColor"
            stroke-width="2.4"
            stroke-linecap="round"
          />
        </svg>
        Adicionar trabalho
      </button>
    </header>

    <div v-if="!prestador.portfolio.length" class="portfolio__vazio">
      <img :src="portfolioVazioImg" alt="" />
      <h3>Seu portfólio está vazio</h3>
      <p>Mostre seus melhores trabalhos para transmitir mais confiança aos clientes.</p>
      <button type="button" class="btn-secundario" @click="novo">
        Publicar o primeiro trabalho
      </button>
    </div>

    <TransitionGroup v-else name="item" tag="div" class="portfolio__grade">
      <article v-for="item in prestador.portfolio" :key="item.id" class="trabalho">
        <div class="trabalho__imagem">
          <img
            v-if="item.imagemUrl"
            :src="item.imagemUrl"
            :alt="item.alt || item.titulo"
            loading="lazy"
          />
          <span v-else class="trabalho__sem-foto">Sem foto</span>
          <div class="trabalho__acoes">
            <button type="button" :aria-label="`Editar ${item.titulo}`" @click="editar(item)">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M12 20h9M16.5 3.5a2.12 2.12 0 013 3L7 19l-4 1 1-4 12.5-12.5z"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </button>
            <button
              type="button"
              class="trabalho__excluir"
              :aria-label="`Excluir ${item.titulo}`"
              @click="itemExcluido = item"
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
          </div>
        </div>
        <div class="trabalho__info">
          <strong>{{ item.titulo || 'Sem título' }}</strong>
          <span>{{ item.data }}</span>
          <div v-if="item.categorias.length" class="trabalho__tags">
            <span v-for="categoria in item.categorias" :key="categoria">{{ categoria }}</span>
          </div>
        </div>
      </article>
    </TransitionGroup>

    <ModalItemPortfolio
      :aberto="modalAberto"
      :prestador-id="prestador.id"
      :item="itemEditado"
      :categorias-disponiveis="categorias"
      @fechar="modalAberto = false"
      @salvo="aoSalvar"
    />

    <ModalConfirmacao
      :aberto="!!itemExcluido"
      titulo="Excluir este trabalho?"
      :texto="`“${itemExcluido?.titulo ?? ''}” será removido do seu portfólio. Essa ação não pode ser desfeita.`"
      confirmar-texto="Excluir"
      perigo
      :carregando="excluindo"
      @fechar="itemExcluido = null"
      @confirmar="excluir"
    />
  </section>
</template>

<style scoped>
.portfolio {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  padding: 1.5rem 1.25rem;
  border: 1px solid rgba(201, 211, 227, 0.6);
  border-radius: 1.1rem;
  background: var(--color-neutral-light-white);
  box-shadow: 0 0.5rem 1.5rem rgba(22, 29, 39, 0.04);
}

.portfolio__cabecalho {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem;
}

.portfolio__cabecalho h2 {
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--color-neutral-dark);
}

.portfolio__cabecalho p {
  max-width: 34rem;
  font-size: 0.84rem;
  color: var(--color-neutral-lightest);
}

.portfolio__vazio {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.6rem;
  padding: 2rem 1rem;
  border: 1.5px dashed var(--color-neutral-light-medium);
  border-radius: 1rem;
  text-align: center;
}

.portfolio__vazio img {
  width: min(10rem, 60%);
}

.portfolio__vazio h3 {
  font-size: 1.05rem;
  font-weight: 600;
  color: var(--color-neutral-dark);
}

.portfolio__vazio p {
  font-size: 0.85rem;
  color: var(--color-neutral-medium);
}

.portfolio__grade {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr));
  gap: 1rem;
}

.trabalho {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--color-neutral-light-light);
  border-radius: 0.95rem;
  background: var(--color-neutral-light-white);
  overflow: hidden;
  transition:
    transform 0.25s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.25s ease;
}

.trabalho:hover {
  transform: translateY(-0.2rem);
  box-shadow: 0 1rem 2rem rgba(22, 29, 39, 0.08);
}

.trabalho__imagem {
  position: relative;
  aspect-ratio: 4 / 3;
  background: var(--color-neutral-light-lightest);
}

.trabalho__imagem img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.trabalho__sem-foto {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  font-size: 0.8rem;
  color: var(--color-neutral-light-dark);
}

.trabalho__acoes {
  position: absolute;
  top: 0.6rem;
  right: 0.6rem;
  display: flex;
  gap: 0.4rem;
  opacity: 0;
  transform: translateY(-4px);
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}

.trabalho:hover .trabalho__acoes,
.trabalho:focus-within .trabalho__acoes {
  opacity: 1;
  transform: translateY(0);
}

.trabalho__acoes button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.25rem;
  height: 2.25rem;
  border: none;
  border-radius: 0.65rem;
  background: rgba(255, 255, 255, 0.95);
  color: var(--color-primary-dark);
  cursor: pointer;
  box-shadow: 0 0.5rem 1rem rgba(22, 29, 39, 0.15);
  transition:
    background 0.2s ease,
    color 0.2s ease;
}

.trabalho__acoes button:hover {
  background: var(--color-primary-medium);
  color: var(--color-neutral-light-white);
}

.trabalho__acoes .trabalho__excluir:hover {
  background: var(--color-error-dark);
}

.trabalho__info {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  padding: 0.85rem 1rem 1rem;
}

.trabalho__info strong {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--color-neutral-dark);
}

.trabalho__info > span {
  font-size: 0.72rem;
  color: var(--color-neutral-lightest);
}

.trabalho__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
  margin-top: 0.4rem;
}

.trabalho__tags span {
  padding: 0.12rem 0.5rem;
  border-radius: 999px;
  background: color-mix(in srgb, var(--color-primary-lightest) 22%, white);
  color: var(--color-primary-dark);
  font-size: 0.68rem;
  font-weight: 600;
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
  transform: scale(0.96);
}

@media (max-width: 34rem) {
  .portfolio__grade {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.65rem;
  }

  .trabalho__imagem {
    aspect-ratio: 1;
  }

  .trabalho__info {
    padding: 0.6rem 0.7rem 0.75rem;
  }

  .trabalho__info strong {
    overflow: hidden;
    font-size: 0.8rem;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .trabalho__tags {
    display: none;
  }

  .trabalho__acoes {
    top: 0.4rem;
    right: 0.4rem;
  }

  .trabalho__acoes button {
    width: 2rem;
    height: 2rem;
  }
}

@media (hover: none) {
  .trabalho__acoes {
    opacity: 1;
    transform: none;
  }
}

@media (min-width: 768px) {
  .portfolio {
    padding: 1.75rem 2rem;
  }
}
</style>
