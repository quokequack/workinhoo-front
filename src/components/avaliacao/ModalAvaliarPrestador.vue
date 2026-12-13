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
      <div class="form-group">
        <label class="form-label">Sua nota</label>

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

      <div class="form-group form-group-char">
        <label class="form-label">
          Como foi o atendimento?
          <span class="rotulo-opcional">(opcional)</span>
        </label>

        <div class="tag-chips">
          <button
            v-for="tag in tags"
            :key="tag"
            type="button"
            class="tag-chip"
            :class="{ active: tagsSelecionadas.includes(tag) }"
            @click="toggleTag(tag)"
          >
            {{ tag }}
          </button>
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">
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

        <div class="char-count" aria-live="polite">{{ descricao.length }}/255</div>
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

.modal-corpo {
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
  animation: fade-up 0.45s ease both;
}

.rotulo-opcional {
  font-weight: 400;
  color: var(--color-neutral-light-dark);
  margin-left: 0.25rem;
  font-size: 0.82rem;
}

.char-count {
  align-self: flex-end;
  font-size: 0.75rem;
  color: var(--color-neutral-light-dark);
  margin-top: 0.125rem;
}

.form-group:nth-child(1) {
  animation-delay: 0.04s;
}

.form-group:nth-child(2) {
  animation-delay: 0.08s;
}

.form-group:nth-child(3) {
  animation-delay: 0.12s;
}

.form-label {
  font-size: 0.88rem;
  font-weight: 700;
  color: var(--color-neutral-dark);
  letter-spacing: 0.01em;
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

.tag-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.tag-chip {
  padding: 0.4375rem 1rem;
  border-radius: 0.75rem;
  border: 0.09375rem solid var(--color-neutral-light-light);
  background: var(--color-neutral-light-white);
  color: var(--color-neutral-dark);
  font-size: 0.82rem;
  font-weight: 500;
  cursor: pointer;
  transition:
    all 0.18s ease,
    transform 0.18s ease,
    box-shadow 0.18s ease;
  box-shadow: 0 0.1875rem 0.625rem rgba(22, 29, 39, 0.03);
}

.tag-chip:hover:not(.active) {
  border-color: var(--color-primary-lightest);
  color: var(--color-primary-dark);
  transform: translateY(-0.0625rem);
  box-shadow: 0 0.5rem 1rem rgba(22, 29, 39, 0.06);
}

.tag-chip:active {
  transform: scale(0.98);
}

.tag-chip.active {
  border-color: var(--color-primary-dark);
  background: color-mix(in srgb, var(--color-primary-lightest) 30%, white);
  color: var(--color-primary-dark);
  font-weight: 600;
  box-shadow:
    0 0.625rem 1.25rem rgba(22, 29, 39, 0.08),
    inset 0 0 0 0.0625rem rgba(255, 255, 255, 0.65);
}

.form-textarea {
  width: 100%;
  min-height: 7rem;
  box-sizing: border-box;
  padding: 0.75rem 0.875rem;
  border-radius: 0.875rem;
  border: 0.09375rem solid var(--color-neutral-light-light);
  background: var(--color-neutral-light-white);
  color: var(--color-neutral-dark);
  font-size: 0.82rem;
  resize: vertical;
  line-height: 1.55;
  transition:
    border-color 0.18s ease,
    box-shadow 0.18s ease,
    background 0.18s ease,
    transform 0.18s ease;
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
  transform: translateY(-0.0625rem);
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

@media (max-width: 30rem) {
  .form-label {
    font-size: 0.82rem;
  }

  .tag-chips {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 0.5rem;
  }

  .tag-chip {
    width: 100%;
    justify-content: center;
  }

  .form-textarea {
    min-height: 6.5rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .form-group,
  .star-btn,
  .tag-chip,
  .form-textarea {
    animation: none !important;
    transition: none !important;
  }
}
</style>
