<script setup lang="ts">
import ErroCarregamento from '@/components/comum/ErroCarregamento.vue'

import { computed, onMounted, ref } from 'vue'
import LayoutLogado from '@/components/layout/LayoutLogado.vue'
import HeroInicio from '@/components/inicio/HeroInicio.vue'
import SecaoNumeros from '@/components/inicio/prestador/SecaoNumeros.vue'
import SecaoSolicitacoesRecebidas from '@/components/inicio/prestador/SecaoSolicitacoesRecebidas.vue'
import SecaoServicos from '@/components/inicio/prestador/SecaoServicos.vue'
import SecaoPortfolio from '@/components/inicio/prestador/SecaoPortfolio.vue'
import SecaoAvaliacoes from '@/components/inicio/prestador/SecaoAvaliacoes.vue'
import EsqueletoCarregando from '@/components/comum/EsqueletoCarregando.vue'
import { buscarMeuPerfilProfissional } from '@/services/perfil'
import { listarSolicitacoes } from '@/services/solicitacoes'
import { useAoAlterarDados } from '@/composables/useAoAlterarDados'
import type { Prestador } from '@/types/prestador'
import type { Solicitacao } from '@/types/solicitacao'
import estrelaIcon from '@/assets/icons/estrela-hero.svg'
import pinIcon from '@/assets/icons/pin-hero.svg'
import especialidadesIcon from '@/assets/icons/especialidades-hero.svg'

const perfil = ref<Prestador | null>(null)
const recebidas = ref<Solicitacao[]>([])
const erro = ref('')
const carregado = ref(false)

async function carregar() {
  erro.value = ''
  const [dadosPerfil, solicitacoes] = await Promise.allSettled([
    buscarMeuPerfilProfissional(),
    listarSolicitacoes('prestador'),
  ])
  if (dadosPerfil.status === 'fulfilled') perfil.value = dadosPerfil.value
  if (solicitacoes.status === 'fulfilled') recebidas.value = solicitacoes.value
  if (dadosPerfil.status === 'rejected' || solicitacoes.status === 'rejected') {
    erro.value = 'Não foi possível carregar todos os dados do seu início.'
  }
  carregado.value = true
}

onMounted(carregar)
useAoAlterarDados(carregar)

const doisDigitos = (valor: number) => String(valor).padStart(2, '0')

const nota = computed(() =>
  perfil.value && perfil.value.totalAvaliacoes > 0 ? perfil.value.nota.toFixed(1) : '—',
)

const areaAtendida = computed(() => {
  const area = perfil.value?.area
  if (!area) return { valor: '00', texto: 'bairros atendidos' }
  if (area.atendeCidadeToda) return { valor: area.cidade, texto: 'inteira atendida' }
  return { valor: doisDigitos(area.bairros.length), texto: 'bairros atendidos' }
})

function aoResponder(atualizada: Solicitacao) {
  recebidas.value = recebidas.value.map((item) => (item.id === atualizada.id ? atualizada : item))
}
</script>

<template>
  <LayoutLogado>
    <HeroInicio titulo="Seu perfil está disponível para clientes da sua região">
      <ul class="hero-indicadores reveal reveal--delay-3">
        <li class="hero-indicador">
          <img :src="estrelaIcon" alt="" class="hero-indicador__icone" />
          <span
            >Avaliação média: <strong>{{ nota }}</strong></span
          >
        </li>
        <li class="hero-indicador">
          <img :src="pinIcon" alt="" class="hero-indicador__icone" />
          <span
            ><strong>{{ areaAtendida.valor }}</strong> {{ areaAtendida.texto }}</span
          >
        </li>
        <li class="hero-indicador">
          <img :src="especialidadesIcon" alt="" class="hero-indicador__icone" />
          <span
            ><strong>{{ doisDigitos(perfil?.especialidades.length ?? 0) }}</strong> especialidades
            cadastradas</span
          >
        </li>
      </ul>
    </HeroInicio>

    <div v-if="!carregado" class="carregando-inicio">
      <EsqueletoCarregando :linhas="5" altura="9rem" :colunas="5" />
      <EsqueletoCarregando :linhas="3" altura="6rem" />
    </div>

    <ErroCarregamento v-else-if="erro" :mensagem="erro" @tentar="carregar" />
    <template v-else>
      <SecaoNumeros
        :recebidas="recebidas.length"
        :nota="perfil?.nota ?? 0"
        :total-avaliacoes="perfil?.totalAvaliacoes ?? 0"
        :portfolio="perfil?.portfolio.length ?? 0"
        :especialidades="perfil?.especialidades.length ?? 0"
      />
      <SecaoSolicitacoesRecebidas :solicitacoes="recebidas" @respondida="aoResponder" />
      <SecaoServicos :especialidades="perfil?.especialidades ?? []" />
      <SecaoPortfolio :itens="perfil?.portfolio ?? []" />
      <SecaoAvaliacoes :avaliacoes="perfil?.avaliacoes ?? []" />
    </template>
  </LayoutLogado>
</template>

<style scoped>
.carregando-inicio {
  display: flex;
  flex-direction: column;
  gap: 2rem;
  width: min(90%, var(--largura-conteudo));
  margin: 2.5rem auto;
}

.hero-indicadores {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.hero-indicador {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  font-weight: 400;
  color: var(--color-neutral-light-white);
}

.hero-indicador__icone {
  width: 1rem;
  height: 1rem;
  filter: brightness(10);
  flex-shrink: 0;
}
</style>
