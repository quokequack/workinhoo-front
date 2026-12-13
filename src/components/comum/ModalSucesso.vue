<script setup lang="ts">
import ModalBase from '@/components/comum/ModalBase.vue'
import sucessoIcon from '@/assets/icons/sucesso.svg'

withDefaults(
  defineProps<{
    aberto: boolean
    titulo: string
    subtitulo: string
    botaoTexto: string
    fechavel?: boolean
  }>(),
  { fechavel: false },
)

const emit = defineEmits<{
  confirmar: []
  fechar: []
}>()
</script>

<template>
  <ModalBase
    :aberto="aberto"
    :rotulo="titulo"
    largura="30rem"
    :fechavel="fechavel"
    @fechar="emit('fechar')"
  >
    <div class="modal-cabecalho">
      <img :src="sucessoIcon" alt="" width="52" height="52" class="modal-sucesso__icone" />
      <h2 class="modal-titulo">{{ titulo }}</h2>
      <p class="modal-subtitulo">{{ subtitulo }}</p>
    </div>

    <button class="btn-primario btn-bloco" type="button" @click="emit('confirmar')">
      {{ botaoTexto }}
    </button>
  </ModalBase>
</template>

<style scoped>
.modal-sucesso__icone {
  margin-bottom: 0.5rem;
}
</style>
