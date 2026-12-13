<script setup lang="ts">
import LayoutInicio from '@/components/inicio/LayoutInicio.vue'
import HeroInicio from '@/components/inicio/HeroInicio.vue'
import SecaoNumeros from '@/components/inicio/prestador/SecaoNumeros.vue'
import SecaoSolicitacoesRecebidas from '@/components/inicio/prestador/SecaoSolicitacoesRecebidas.vue'
import SecaoServicos from '@/components/inicio/prestador/SecaoServicos.vue'
import SecaoPortfolio from '@/components/inicio/prestador/SecaoPortfolio.vue'
import SecaoAvaliacoes from '@/components/inicio/prestador/SecaoAvaliacoes.vue'
import { usuario } from '@/mocks/inicioPrestador'
import estrelaIcon from '@/assets/icons/estrela-hero.svg'
import pinIcon from '@/assets/icons/pin-hero.svg'
import especialidadesIcon from '@/assets/icons/especialidades-hero.svg'

const navItems = [
  { label: 'Início', href: '#inicio' },
  { label: 'Solicitações', href: '#solicitacoes' },
  { label: 'Serviços', href: '#servicos' },
  { label: 'Avaliações', href: '#avaliacoes' },
]
</script>

<template>
  <LayoutInicio :nav-items="navItems">
    <HeroInicio titulo="Seu perfil está disponível para clientes da sua região">
      <ul class="hero-indicadores reveal reveal--delay-3">
        <li class="hero-indicador">
          <img :src="estrelaIcon" alt="" class="hero-indicador__icone" />
          <span
            >Avaliação média: <strong>{{ usuario.avaliacao.toFixed(1) }}</strong></span
          >
        </li>
        <li class="hero-indicador">
          <img :src="pinIcon" alt="" class="hero-indicador__icone" />
          <span
            ><strong>{{ String(usuario.bairros).padStart(2, '0') }}</strong> bairros atendidos</span
          >
        </li>
        <li class="hero-indicador">
          <img :src="especialidadesIcon" alt="" class="hero-indicador__icone" />
          <span
            ><strong>{{ String(usuario.especialidades).padStart(2, '0') }}</strong> especialidades
            cadastradas</span
          >
        </li>
      </ul>
    </HeroInicio>

    <SecaoNumeros />
    <SecaoSolicitacoesRecebidas />
    <SecaoServicos />
    <SecaoPortfolio />
    <SecaoAvaliacoes />
  </LayoutInicio>
</template>

<style scoped>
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
