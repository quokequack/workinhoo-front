<script setup lang="ts">
import SecaoInicio from '@/components/inicio/SecaoInicio.vue'
import MenuOrdenacao from '@/components/comum/MenuOrdenacao.vue'
import CarrosselDepoimentos from '@/components/avaliacao/CarrosselDepoimentos.vue'
import { opcoesOrdemAvaliacoes, useOrdenacaoAvaliacoes } from '@/composables/useOrdenacaoAvaliacoes'
import { avaliacoes } from '@/mocks/inicioPrestador'

const { ordem, avaliacoesOrdenadas } = useOrdenacaoAvaliacoes(avaliacoes)
</script>

<template>
  <SecaoInicio id="avaliacoes">
    <div class="avaliacoes-toolbar reveal">
      <MenuOrdenacao v-model="ordem" :opcoes="opcoesOrdemAvaliacoes" />
    </div>

    <CarrosselDepoimentos
      class="reveal reveal--delay-1"
      titulo="O que estão dizendo sobre você"
      :avaliacoes="avaliacoesOrdenadas"
    />
  </SecaoInicio>
</template>

<style scoped>
.avaliacoes-toolbar {
  display: flex;
  justify-content: flex-end;
}

@media (max-width: 40rem) {
  .avaliacoes-toolbar {
    justify-content: flex-start;
  }
}
</style>
