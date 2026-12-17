<script setup lang="ts">
import { ref } from 'vue'
import { useRevelarAoRolar } from '@/composables/useRevelarAoRolar'
import CabecalhoPublico from '@/components/layout/CabecalhoPublico.vue'
import SecaoBoasVindas from '@/components/pagina-inicial/SecaoBoasVindas.vue'
import SecaoSobre from '@/components/pagina-inicial/SecaoSobre.vue'
import SecaoParaQuem from '@/components/pagina-inicial/SecaoParaQuem.vue'
import SecaoComoFunciona from '@/components/pagina-inicial/SecaoComoFunciona.vue'
import SecaoAreasAtuacao from '@/components/pagina-inicial/SecaoAreasAtuacao.vue'
import SecaoComeceAgora from '@/components/pagina-inicial/SecaoComeceAgora.vue'
import RodapeSite from '@/components/layout/RodapeSite.vue'
import type { ColunaRodape } from '@/types/navegacao'

const conteudo = ref<HTMLElement | null>(null)
useRevelarAoRolar(conteudo, { threshold: 0.15 })

const colunasRodape: ColunaRodape[] = [
  {
    titulo: 'Links rápidos',
    links: [
      { rotulo: 'Sobre', href: '#sobre' },
      { rotulo: 'Como funciona', href: '#como-funciona' },
      { rotulo: 'Serviços', href: '#servicos' },
      { rotulo: 'Entrar', para: { name: 'entrar' } },
      { rotulo: 'Cadastrar', para: { name: 'cadastrar' } },
    ],
  },
  {
    titulo: 'Suporte',
    links: [
      { rotulo: 'Central de ajuda', para: { name: 'ajuda' } },
      { rotulo: 'Termos de uso', para: { name: 'termos' } },
      { rotulo: 'Privacidade', para: { name: 'privacidade' } },
    ],
  },
]
</script>

<template>
  <CabecalhoPublico />

  <main ref="conteudo">
    <SecaoBoasVindas />
    <SecaoSobre />
    <SecaoParaQuem />
    <SecaoComoFunciona />
    <SecaoAreasAtuacao />
    <SecaoComeceAgora />
  </main>

  <RodapeSite :colunas="colunasRodape" />
</template>

<style scoped>
main {
  padding-top: 5rem;
}

@media (min-width: 768px) {
  main {
    padding: 0;
  }
}
</style>
