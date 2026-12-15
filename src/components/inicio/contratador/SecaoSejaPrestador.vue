<script setup lang="ts">
import SecaoInicio from '@/components/inicio/SecaoInicio.vue'
import criePerfilIcon from '@/assets/icons/beneficio-perfil.svg'
import divulgueIcon from '@/assets/icons/beneficio-divulgar.svg'
import alcanceIcon from '@/assets/icons/beneficio-alcance.svg'

const beneficios = [
  {
    titulo: 'Crie um perfil profissional',
    texto: 'Monte seu perfil e apresente suas habilidades para novos clientes.',
    icone: criePerfilIcon,
    classe: 'provider-benefit--green',
  },
  {
    titulo: 'Divulgue seus serviços',
    texto: 'Mostre seus serviços de forma simples e aumente sua visibilidade.',
    icone: divulgueIcon,
    classe: 'provider-benefit--yellow',
  },
  {
    titulo: 'Alcance clientes da sua região',
    texto: 'Conecte-se com pessoas próximas que estão em busca de profissionais como você.',
    icone: alcanceIcon,
    classe: 'provider-benefit--red',
  },
]
</script>

<template>
  <SecaoInicio>
    <div class="provider-cta__inner">
      <div class="provider-cta__heading reveal reveal--delay-1">
        <h2 class="provider-cta__title">
          Transforme sua habilidade em
          <span class="provider-cta__highlight">oportunidades</span>
        </h2>
        <p class="provider-cta__subtitle">
          Cadastre seu perfil e conecte-se com clientes de forma simples e rápida
        </p>
      </div>

      <div class="provider-cta__cards reveal reveal--delay-2">
        <article
          v-for="beneficio in beneficios"
          :key="beneficio.titulo"
          class="provider-benefit"
          :class="beneficio.classe"
        >
          <div class="provider-benefit__icon-wrap">
            <img :src="beneficio.icone" :alt="beneficio.titulo" />
          </div>

          <div class="provider-benefit__text">
            <h3>{{ beneficio.titulo }}</h3>
            <p>{{ beneficio.texto }}</p>
          </div>
        </article>
      </div>

      <RouterLink
        :to="{ name: 'tornar-se-prestador' }"
        class="provider-cta__btn reveal reveal--delay-3"
      >
        Quero ser prestador &gt;
      </RouterLink>
    </div>
  </SecaoInicio>
</template>

<style scoped>
.provider-cta__inner {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 2.5rem;
}

.provider-cta__heading {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  text-align: center;
}

.provider-cta__title {
  margin: 0;
  max-width: 48.875rem;
  color: var(--color-neutral-dark);
  text-align: center;
  font-size: clamp(1.875rem, 4vw, 2.5rem);
  font-weight: 600;
  line-height: 1.25;
}

.provider-cta__highlight {
  display: block;
  color: var(--color-primary-medium);
  font-size: clamp(2rem, 4.3vw, 2.625rem);
  font-weight: 600;
  line-height: 1.2;
  animation: softGlow 4.5s ease-in-out infinite;
}

.provider-cta__subtitle {
  margin: 0;
  color: var(--color-neutral-medium);
  text-align: center;
  font-size: clamp(0.875rem, 1.5vw, 1.125rem);
  font-weight: 400;
  line-height: normal;
}

.provider-cta__cards {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  width: 100%;
}

.provider-benefit {
  display: flex;
  width: 100%;
  min-height: 10.5rem;
  padding: 1.75rem 1.5rem;
  align-items: center;
  gap: 1.5rem;
  border-radius: 1rem;
  box-shadow:
    0 0.25rem 0.75rem rgba(0, 0, 0, 0.06),
    0 1.2rem 2.25rem rgba(0, 0, 0, 0.08);
  box-sizing: border-box;
  transition:
    transform 280ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 280ms cubic-bezier(0.22, 1, 0.36, 1),
    filter 240ms ease;
}

.provider-benefit:hover {
  transform: translateY(-0.35rem);
  box-shadow:
    0 0.5rem 1rem rgba(0, 0, 0, 0.08),
    0 1.5rem 2.6rem rgba(0, 0, 0, 0.1);
  filter: saturate(1.02);
}

.provider-benefit:hover .provider-benefit__icon-wrap {
  transform: scale(1.05) rotate(-4deg);
  box-shadow: 0 1rem 1.75rem rgba(22, 29, 39, 0.12);
}

.provider-benefit--green {
  background: linear-gradient(
    90deg,
    var(--color-success-medium) 0%,
    var(--color-secondary-lightest) 100%
  );
}

.provider-benefit--yellow {
  background: linear-gradient(
    90deg,
    var(--color-warning-medium) 0%,
    var(--color-warning-light) 100%
  );
}

.provider-benefit--red {
  background: linear-gradient(90deg, var(--color-error-medium) 0%, #ffb7be 100%);
}

.provider-benefit__icon-wrap {
  display: flex;
  width: 3.75rem;
  height: 3.75rem;
  min-width: 3.75rem;
  flex-shrink: 0;
  justify-content: center;
  align-items: center;
  border-radius: 2.557rem;
  background: var(--color-neutral-light-white);
  box-shadow: 0 0.25rem 0.25rem 0.25rem rgba(0, 0, 0, 0.05);
  transition:
    transform 260ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 260ms ease;
}

.provider-benefit__icon-wrap img {
  width: 1.5rem;
  height: 1.5rem;
  object-fit: contain;
}

.provider-benefit__text {
  display: flex;
  flex: 1;
  min-width: 0;
  flex-direction: column;
  justify-content: center;
  gap: 0.35rem;
}

.provider-benefit__text h3 {
  margin: 0;
  color: var(--color-neutral-medium);
  font-size: 1rem;
  font-weight: 600;
  line-height: 1.5rem;
}

.provider-benefit__text p {
  margin: 0;
  color: var(--color-neutral-medium);
  font-size: 0.875rem;
  font-weight: 400;
  line-height: 1.125rem;
}

.provider-cta__btn {
  position: relative;
  text-decoration: none;
  display: inline-flex;
  padding: 0.9rem 1.75rem;
  justify-content: center;
  align-items: center;
  border-radius: 0.85rem;
  border: 2px solid var(--color-primary-darkest);
  background: transparent;
  color: var(--color-primary-darkest);
  font-size: 1rem;
  font-weight: 600;
  line-height: normal;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  transition:
    transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
    background 220ms ease,
    color 220ms ease,
    border-color 220ms ease,
    box-shadow 240ms ease;
}

.provider-cta__btn::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(120deg, transparent 0%, rgba(62, 58, 168, 0.09) 38%, transparent 72%);
  transform: translateX(-130%);
  transition: transform 500ms ease;
}

.provider-cta__btn:hover::before {
  transform: translateX(130%);
}

.provider-cta__btn:hover {
  transform: translateY(-0.12rem);
  background: rgba(62, 58, 168, 0.05);
  border-color: var(--color-primary-medium);
  color: var(--color-primary-medium);
  box-shadow: 0 1rem 1.75rem rgba(62, 58, 168, 0.08);
}

@media (min-width: 768px) {
  .provider-cta__inner {
    gap: 4rem;
  }

  .provider-cta__cards {
    flex-direction: row;
    justify-content: space-between;
    align-items: stretch;
    gap: 1rem;
    padding: 1rem 0;
  }

  .provider-benefit {
    flex: 1 1 0;
    width: 0;
    min-width: 0;
    min-height: 12rem;
    padding: 3rem 2rem;
    gap: 1.5rem;
    align-items: center;
  }

  .provider-benefit__icon-wrap {
    width: 3.75rem;
    height: 3.75rem;
    min-width: 3.75rem;
    flex-shrink: 0;
  }

  .provider-benefit__text {
    flex: 1;
    min-width: 0;
    gap: 0.5rem;
  }

  .provider-benefit__text h3 {
    font-size: 1.125rem;
    line-height: 1.875rem;
  }

  .provider-benefit__text p {
    font-size: 1rem;
    line-height: 1.125rem;
  }

  .provider-cta__btn {
    font-size: 1rem;
    padding: 0.75rem 1.5rem;
  }
}

@media (hover: none) {
  .provider-benefit:hover,
  .provider-cta__btn:hover {
    transform: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .provider-cta__highlight,
  .provider-benefit,
  .provider-benefit__icon-wrap,
  .provider-cta__btn,
  .provider-cta__btn::before {
    animation: none !important;
    transition: none !important;
  }
}

@keyframes softGlow {
  0%,
  100% {
    text-shadow: 0 0 0 rgba(62, 58, 168, 0);
  }

  50% {
    text-shadow: 0 0 1.2rem rgba(62, 58, 168, 0.14);
  }
}
</style>
