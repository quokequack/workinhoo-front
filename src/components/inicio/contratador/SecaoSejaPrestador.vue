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
  },
  {
    titulo: 'Divulgue seus serviços',
    texto: 'Mostre seus serviços de forma simples e aumente sua visibilidade.',
    icone: divulgueIcon,
  },
  {
    titulo: 'Alcance clientes da sua região',
    texto: 'Conecte-se com pessoas próximas que estão em busca de profissionais como você.',
    icone: alcanceIcon,
  },
]
</script>

<template>
  <SecaoInicio>
    <div class="provider-cta reveal">
      <span class="provider-cta__brilho provider-cta__brilho--um" aria-hidden="true"></span>
      <span class="provider-cta__brilho provider-cta__brilho--dois" aria-hidden="true"></span>
      <span class="provider-cta__grade" aria-hidden="true"></span>

      <div class="provider-cta__heading">
        <span class="provider-cta__eyebrow">Para profissionais</span>
        <h2 class="provider-cta__title">
          Transforme sua habilidade em
          <span class="provider-cta__highlight">oportunidades</span>
        </h2>
        <p class="provider-cta__subtitle">
          Cadastre seu perfil e conecte-se com clientes de forma simples e rápida. Sem mensalidade,
          sem complicação.
        </p>
        <RouterLink :to="{ name: 'tornar-se-prestador' }" class="provider-cta__btn">
          Quero ser prestador
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M5 12h14M13 6l6 6-6 6"
              stroke="currentColor"
              stroke-width="2.2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </RouterLink>
      </div>

      <ol class="provider-cta__cards">
        <li
          v-for="(beneficio, indice) in beneficios"
          :key="beneficio.titulo"
          class="provider-benefit"
          :style="{ '--atraso': `${indice * 90 + 150}ms` }"
        >
          <div class="provider-benefit__icon-wrap">
            <img :src="beneficio.icone" alt="" />
          </div>

          <div class="provider-benefit__text">
            <h3>{{ beneficio.titulo }}</h3>
            <p>{{ beneficio.texto }}</p>
          </div>

          <span class="provider-benefit__numero" aria-hidden="true">0{{ indice + 1 }}</span>
        </li>
      </ol>
    </div>
  </SecaoInicio>
</template>

<style scoped>
.provider-cta {
  position: relative;
  display: grid;
  gap: 2rem;
  padding: 2.25rem 1.5rem;
  border-radius: 1.5rem;
  background:
    radial-gradient(circle at 85% 20%, rgba(166, 164, 223, 0.28) 0%, transparent 38%),
    linear-gradient(120deg, rgba(30, 29, 82, 1) 0%, var(--color-primary-dark) 55%, #4d47c3 100%);
  color: var(--color-neutral-light-white);
  overflow: hidden;
  isolation: isolate;
  box-shadow:
    0 0.25rem 1rem rgba(22, 29, 39, 0.12),
    0 2rem 4rem rgba(39, 37, 106, 0.22);
}

.provider-cta__brilho {
  position: absolute;
  z-index: -1;
  border-radius: 50%;
  filter: blur(40px);
  pointer-events: none;
}

.provider-cta__brilho--um {
  top: -6rem;
  left: -5rem;
  width: 18rem;
  height: 18rem;
  background: rgba(107, 104, 202, 0.55);
}

.provider-cta__brilho--dois {
  right: -6rem;
  bottom: -8rem;
  width: 22rem;
  height: 22rem;
  background: rgba(93, 213, 173, 0.22);
}

.provider-cta__grade {
  position: absolute;
  inset: 0;
  z-index: -1;
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px);
  background-size: 2.5rem 2.5rem;
  mask-image: radial-gradient(ellipse at 30% 40%, black 0%, transparent 70%);
  pointer-events: none;
}

.provider-cta__heading {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1rem;
}

.provider-cta__eyebrow {
  padding: 0.35rem 0.8rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.85);
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.provider-cta__title {
  margin: 0;
  font-size: clamp(1.875rem, 4vw, 2.75rem);
  font-weight: 700;
  line-height: 1.15;
  letter-spacing: -0.02em;
}

.provider-cta__highlight {
  display: block;
  background: linear-gradient(
    90deg,
    var(--color-secondary-lightest),
    var(--color-primary-lightest)
  );
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.provider-cta__subtitle {
  max-width: 28rem;
  margin: 0;
  color: rgba(255, 255, 255, 0.75);
  font-size: 1rem;
  line-height: 1.55;
}

.provider-cta__btn {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  margin-top: 0.5rem;
  padding: 0.95rem 1.5rem;
  border-radius: var(--raio-botao);
  background: var(--color-neutral-light-white);
  color: var(--color-primary-darkest);
  font-size: 1rem;
  font-weight: 700;
  text-decoration: none;
  box-shadow: 0 1rem 2rem rgba(10, 9, 40, 0.3);
  transition:
    transform 240ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 240ms ease;
}

.provider-cta__btn svg {
  width: 1.1rem;
  height: 1.1rem;
  transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
}

.provider-cta__btn:hover {
  transform: translateY(-0.15rem);
  box-shadow: 0 1.25rem 2.5rem rgba(10, 9, 40, 0.38);
}

.provider-cta__btn:hover svg {
  transform: translateX(0.25rem);
}

.provider-cta__btn:focus-visible {
  outline: 3px solid rgba(255, 255, 255, 0.6);
  outline-offset: 3px;
}

.provider-cta__cards {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.provider-benefit {
  position: relative;
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.1rem 1.25rem;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: var(--raio-cartao);
  background: rgba(255, 255, 255, 0.07);
  backdrop-filter: blur(8px);
  overflow: hidden;
  opacity: 0;
  transform: translateX(1.5rem);
  transition:
    opacity 600ms cubic-bezier(0.22, 1, 0.36, 1) var(--atraso),
    transform 600ms cubic-bezier(0.22, 1, 0.36, 1) var(--atraso),
    background 220ms ease,
    border-color 220ms ease;
}

.reveal--visivel .provider-benefit {
  opacity: 1;
  transform: none;
}

.provider-benefit:hover {
  border-color: rgba(255, 255, 255, 0.28);
  background: rgba(255, 255, 255, 0.12);
}

.provider-benefit__icon-wrap {
  display: flex;
  width: 3rem;
  height: 3rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: 0.9rem;
  background: var(--color-neutral-light-white);
  box-shadow: 0 0.6rem 1.2rem rgba(10, 9, 40, 0.25);
  transition: transform 260ms cubic-bezier(0.22, 1, 0.36, 1);
}

.provider-benefit:hover .provider-benefit__icon-wrap {
  transform: rotate(-6deg) scale(1.05);
}

.provider-benefit__icon-wrap img {
  width: 1.35rem;
  height: 1.35rem;
}

.provider-benefit__text {
  display: flex;
  flex: 1;
  min-width: 0;
  flex-direction: column;
  gap: 0.2rem;
}

.provider-benefit__text h3 {
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
}

.provider-benefit__text p {
  margin: 0;
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.85rem;
  line-height: 1.45;
}

.provider-benefit__numero {
  position: absolute;
  right: 0.9rem;
  bottom: -0.9rem;
  color: rgba(255, 255, 255, 0.06);
  font-size: 4rem;
  font-weight: 800;
  line-height: 1;
  pointer-events: none;
}

@media (min-width: 900px) {
  .provider-cta {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
    align-items: center;
    gap: 3.5rem;
    padding: 3.5rem;
  }

  .provider-benefit__numero {
    font-size: 5rem;
  }
}

@media (hover: none) {
  .provider-cta__btn:hover {
    transform: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .provider-benefit,
  .provider-benefit__icon-wrap,
  .provider-cta__btn,
  .provider-cta__btn svg {
    opacity: 1;
    transform: none;
    transition: none !important;
  }
}
</style>
