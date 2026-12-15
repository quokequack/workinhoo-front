<script setup lang="ts">
import LayoutLogado from '@/components/layout/LayoutLogado.vue'
import HeroInicio from '@/components/inicio/HeroInicio.vue'
import SecaoCategorias from '@/components/inicio/contratador/SecaoCategorias.vue'
import SecaoDestaques from '@/components/inicio/contratador/SecaoDestaques.vue'
import SecaoSolicitacoesRecentes from '@/components/inicio/contratador/SecaoSolicitacoesRecentes.vue'
import SecaoSejaPrestador from '@/components/inicio/contratador/SecaoSejaPrestador.vue'
</script>

<template>
  <LayoutLogado>
    <HeroInicio titulo="Precisa de um serviço? Encontre especialistas em minutos.">
      <template #descricao>
        <p class="hero-descricao">
          Busque prestadores avaliados, compare perfis e solicite serviços diretamente pela
          plataforma.
        </p>
      </template>

      <div class="hero-acoes reveal reveal--delay-3">
        <RouterLink :to="{ name: 'buscar' }" class="btn btn--white">Buscar serviços</RouterLink>
        <RouterLink :to="{ name: 'tornar-se-prestador' }" class="btn btn--outline-white">
          Tornar-se prestador
        </RouterLink>
      </div>
    </HeroInicio>

    <SecaoCategorias />
    <SecaoDestaques />
    <SecaoSolicitacoesRecentes />
    <SecaoSejaPrestador />
  </LayoutLogado>
</template>

<style scoped>
.hero-descricao {
  margin: 0;
  font-size: 0.875rem;
  font-weight: 400;
  line-height: 1.375rem;
  color: var(--color-neutral-light-white);
  max-width: 32rem;
}

.hero-acoes {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  width: 100%;
}

.btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 3rem;
  padding: 1rem 1.5rem;
  font-size: 0.95rem;
  font-weight: 700;
  border-radius: 0.75rem;
  background: transparent;
  cursor: pointer;
  border: none;
  text-decoration: none;
  overflow: hidden;
  isolation: isolate;
  transition:
    transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 260ms cubic-bezier(0.22, 1, 0.36, 1),
    background-color 220ms ease,
    border-color 220ms ease,
    color 220ms ease,
    filter 220ms ease;
}

.btn::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    120deg,
    transparent 0%,
    rgba(255, 255, 255, 0.22) 35%,
    transparent 68%
  );
  transform: translateX(-130%);
  transition: transform 520ms ease;
  z-index: 0;
}

.btn:hover::before {
  transform: translateX(130%);
}

.btn:hover {
  transform: translateY(-0.125rem);
}

.btn:active {
  transform: translateY(0) scale(0.985);
}

.hero-acoes .btn {
  width: 100%;
}

.hero-acoes .btn--white {
  background: var(--color-neutral-light-white);
  color: var(--color-primary-dark);
  border: 2px solid var(--color-neutral-light-white);
  box-shadow: 0 0.875rem 1.75rem rgba(18, 16, 67, 0.18);
}

.hero-acoes .btn--white:hover {
  box-shadow: 0 1.125rem 2.25rem rgba(18, 16, 67, 0.24);
  filter: brightness(1.01);
}

.hero-acoes .btn--outline-white {
  background: rgba(255, 255, 255, 0.05);
  color: var(--color-neutral-light-white);
  border: 2px solid rgba(255, 255, 255, 0.88) !important;
  backdrop-filter: blur(10px);
}

.hero-acoes .btn--outline-white:hover {
  background: rgba(255, 255, 255, 0.12);
  box-shadow: 0 1rem 2rem rgba(18, 16, 67, 0.18);
}

@media (min-width: 768px) {
  .hero-descricao {
    max-width: 36.875rem;
    font-size: 1.125rem;
    line-height: 1.875rem;
  }

  .hero-acoes {
    flex-direction: row;
    align-items: center;
    justify-content: flex-start;
    width: auto;
  }

  .hero-acoes .btn {
    width: auto;
  }
}

@media (hover: none) {
  .btn:hover {
    transform: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .btn,
  .btn::before {
    animation: none !important;
    transition: none !important;
  }
}
</style>
