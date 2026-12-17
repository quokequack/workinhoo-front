<script setup lang="ts">
import SecaoInicio from '@/components/inicio/SecaoInicio.vue'
import MenuOrdenacao from '@/components/comum/MenuOrdenacao.vue'
import CarrosselDepoimentos from '@/components/avaliacao/CarrosselDepoimentos.vue'
import { opcoesOrdemAvaliacoes, useOrdenacaoAvaliacoes } from '@/composables/useOrdenacaoAvaliacoes'
import EstadoVazio from '@/components/comum/EstadoVazio.vue'
import type { Avaliacao } from '@/types/prestador'

const props = defineProps<{ avaliacoes: Avaliacao[] }>()

const { ordem, avaliacoesOrdenadas } = useOrdenacaoAvaliacoes(() => props.avaliacoes)
</script>

<template>
  <SecaoInicio id="avaliacoes">
    <template v-if="avaliacoes.length > 0">
      <div class="avaliacoes-toolbar reveal">
        <MenuOrdenacao v-model="ordem" :opcoes="opcoesOrdemAvaliacoes" />
      </div>

      <CarrosselDepoimentos
        class="reveal reveal--delay-1"
        titulo="O que estão dizendo sobre você"
        :avaliacoes="avaliacoesOrdenadas"
      />
    </template>

    <EstadoVazio
      v-else
      class="reveal"
      titulo="Você ainda não recebeu avaliações"
      texto="Conclua seus primeiros serviços pela plataforma e peça para o cliente avaliar o seu trabalho."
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
