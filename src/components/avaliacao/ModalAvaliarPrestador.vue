<script setup lang="ts">
import { ref, watch } from 'vue'
import type { Prestador } from '@/types/prestador'
import ratingIcon from '@/assets/icons/avaliacao.svg'
import ModalSucesso from '@/components/comum/ModalSucesso.vue'
import ModalBase from '@/components/comum/ModalBase.vue'

const props = defineProps<{
  aberto: boolean
  prestador: Prestador
}>()

const emit = defineEmits<{
  fechar: []
  publicado: []
}>()

const nota = ref(0)
const notaHover = ref(0)
const tagsSelecionadas = ref<string[]>([])
const descricao = ref('')

const tags = [
  'Pontual',
  'Educado(a)',
  'Serviço rápido',
  'Preço justo',
  'Resolveu o problema',
  'Recomendo',
]

const modalSucessoAberto = ref(false)

function toggleTag(tag: string) {
  const idx = tagsSelecionadas.value.indexOf(tag)
  if (idx >= 0) tagsSelecionadas.value.splice(idx, 1)
  else tagsSelecionadas.value.push(tag)
}

function publicar() {
  if (nota.value === 0) return
  emit('publicado')
  emit('fechar')
  abrirModalSucesso()
}

function resetarEstado() {
  nota.value = 0
  notaHover.value = 0
  tagsSelecionadas.value = []
  descricao.value = ''
}

function abrirModalSucesso() {
  modalSucessoAberto.value = true
}

function fecharModalSucesso() {
  modalSucessoAberto.value = false
}

defineExpose({ resetarEstado })

watch(
  () => props.aberto,
  (aberto) => {
    if (aberto === false) {
      resetarEstado()
    }
  },
)
</script>

<template>
  <ModalBase :aberto="aberto" rotulo="Avaliar prestador" largura="34rem" @fechar="emit('fechar')">
    <div class="modal-cabecalho">
      <img :src="ratingIcon" alt="" width="44" height="44" class="modal-avaliar__icone" />
      <h2 class="modal-titulo">
        Avalie seu atendimento com
        <span class="nome-destaque">{{ prestador.nome.split(' ')[0] }}</span>
      </h2>
      <p class="modal-subtitulo">Sua avaliação ajuda outros clientes da comunidade</p>
    </div>

    <div class="modal-corpo">
      <div class="form-grupo">
        <label class="form-rotulo">Sua nota</label>

        <div class="stars-row" role="group" aria-label="Selecione uma nota de 1 a 5 estrelas">
          <button
            v-for="i in 5"
            :key="i"
            type="button"
            class="star-btn"
            :class="{ filled: i <= (notaHover || nota) }"
            :aria-label="`${i} estrela${i > 1 ? 's' : ''}`"
            @mouseenter="notaHover = i"
            @mouseleave="notaHover = 0"
            @click="nota = i"
          >
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M12 2l2.9 6 6.6.96-4.75 4.63 1.12 6.53L12 17.27l-5.87 3.09 1.12-6.53L2.5 9.41 9.1 8.4 12 2z"
                stroke-width="1.2"
                stroke-linejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>

      <div class="form-grupo">
        <label class="form-rotulo">
          Como foi o atendimento?
          <span class="rotulo-opcional">(opcional)</span>
        </label>

        <div class="chips-opcoes">
          <button
            v-for="tag in tags"
            :key="tag"
            type="button"
            class="chip-opcao"
            :class="{ 'chip-opcao--ativo': tagsSelecionadas.includes(tag) }"
            @click="toggleTag(tag)"
          >
            {{ tag }}
          </button>
        </div>
      </div>

      <div class="form-grupo">
        <label class="form-rotulo">
          Descreva sua experiência
          <span class="rotulo-opcional">(opcional)</span>
        </label>

        <textarea
          v-model="descricao"
          class="form-textarea"
          maxlength="255"
          placeholder="Conte um pouco sobre sua experiência com esse profissional"
          rows="4"
        ></textarea>

        <div class="contador-caracteres" aria-live="polite">{{ descricao.length }}/255</div>
      </div>
    </div>

    <div class="modal-rodape">
      <button class="btn-secundario" type="button" @click="emit('fechar')">Cancelar</button>
      <button class="btn-primario" type="button" :disabled="nota === 0" @click="publicar">
        Publicar avaliação
      </button>
    </div>
  </ModalBase>

  <ModalSucesso
    :aberto="modalSucessoAberto"
    titulo="Avaliação publicada!"
    subtitulo="Obrigado por avaliar esse prestador de serviço."
    botao-texto="Fechar"
    @confirmar="fecharModalSucesso"
  />
</template>

<style scoped>
.modal-avaliar__icone {
  margin-bottom: 0.25rem;
}

.nome-destaque {
  color: var(--color-primary-medium);
  position: relative;
}

.stars-row {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.star-btn {
  width: 3.75rem;
  height: 3.75rem;
  padding: 0.375rem;
  border-radius: 0.9rem;
  border: 0.09375rem solid var(--color-neutral-light-light);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.95), rgba(249, 249, 249, 0.95));
  cursor: pointer;
  transition:
    transform 0.22s ease,
    border-color 0.22s ease,
    box-shadow 0.22s ease,
    background 0.22s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 0.25rem 0.875rem rgba(22, 29, 39, 0.04);
}

.star-btn svg {
  width: 100%;
  height: 100%;
  stroke: var(--color-neutral-light-medium);
  fill: var(--color-neutral-light-light);
  transition:
    stroke 0.2s ease,
    fill 0.2s ease,
    transform 0.2s ease;
}

.star-btn:hover {
  transform: translateY(-0.125rem) scale(1.06);
  border-color: var(--color-warning-dark);
  box-shadow: 0 0.75rem 1.5rem rgba(245, 158, 11, 0.18);
}

.star-btn:hover svg {
  transform: scale(1.05);
}

.star-btn:active {
  transform: scale(0.97);
}

.star-btn.filled {
  border-color: var(--color-warning-dark);
  background: linear-gradient(180deg, #fffdf3 0%, #fffbeb 100%);
  box-shadow:
    0 0.75rem 1.5rem rgba(245, 158, 11, 0.14),
    inset 0 0 0 0.0625rem rgba(255, 255, 255, 0.65);
}

.star-btn.filled svg {
  stroke: var(--color-warning-dark);
  fill: #fbbf24;
}

@media (max-width: 48rem) {
  .stars-row {
    gap: 0.375rem;
  }

  .star-btn {
    width: 3rem;
    height: 3rem;
    border-radius: 0.75rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .star-btn {
    animation: none !important;
    transition: none !important;
  }
}
</style>
