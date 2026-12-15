<script setup lang="ts">
import saudacaoImg from '@/assets/images/ilustracoes/saudacao.svg'

const garantias = ['Orçamento sem custo', 'Profissionais avaliados', 'Contato direto no WhatsApp']
</script>

<template>
  <section class="hero">
    <span class="hero__brilho hero__brilho--um" aria-hidden="true"></span>
    <span class="hero__brilho hero__brilho--dois" aria-hidden="true"></span>
    <span class="hero__grade" aria-hidden="true"></span>

    <div class="hero__texto">
      <span class="hero__selo hero__entrada">
        <span class="hero__selo-ponto" aria-hidden="true"></span>
        Profissionais da sua região
      </span>

      <h1 class="hero__entrada hero__entrada--2">
        Encontre <span class="hero__destaque">profissionais perto de você</span>, sem complicação
      </h1>

      <p class="hero__entrada hero__entrada--3">
        Conectamos você a profissionais locais de forma simples e rápida. Peça orçamentos, compare
        avaliações e combine tudo direto com quem vai fazer o serviço.
      </p>

      <div class="hero__acoes hero__entrada hero__entrada--4">
        <RouterLink to="/cadastrar" class="hero__botao hero__botao--primario">
          Criar conta grátis
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M5 12h14M13 6l6 6-6 6"
              stroke="currentColor"
              stroke-width="2.4"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </RouterLink>
        <RouterLink to="/entrar" class="hero__botao hero__botao--secundario">
          Já tenho conta
        </RouterLink>
      </div>

      <ul class="hero__garantias hero__entrada hero__entrada--5">
        <li v-for="garantia in garantias" :key="garantia">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M20 6L9 17l-5-5"
              stroke="currentColor"
              stroke-width="3"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          {{ garantia }}
        </li>
      </ul>
    </div>

    <div class="hero__visual" aria-hidden="true">
      <div class="hero__palco">
        <span class="hero__anel"></span>
        <img :src="saudacaoImg" alt="" class="hero__ilustracao" />

        <div class="hero__flutuante hero__flutuante--avaliacao">
          <span class="hero__flutuante-icone hero__flutuante-icone--estrela">
            <svg viewBox="0 0 24 24">
              <path
                d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z"
                fill="currentColor"
              />
            </svg>
          </span>
          <div>
            <strong>4,9 de 5</strong>
            <span>Média das avaliações</span>
          </div>
        </div>

        <div class="hero__flutuante hero__flutuante--orcamento">
          <span class="hero__flutuante-icone hero__flutuante-icone--check">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M20 6L9 17l-5-5"
                stroke="currentColor"
                stroke-width="3"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </span>
          <div>
            <strong>Orçamento recebido</strong>
            <span>Eletricista · R$ 180,00</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  display: grid;
  gap: 2.5rem;
  width: 100%;
  padding: 3rem 1.5rem 3.5rem;
  background:
    radial-gradient(circle at 85% 15%, rgba(166, 164, 223, 0.3) 0%, transparent 40%),
    linear-gradient(125deg, rgba(30, 29, 82, 1) 0%, var(--color-primary-dark) 50%, #4d47c3 100%);
  color: var(--color-neutral-light-white);
  overflow: hidden;
  isolation: isolate;
}

.hero__brilho {
  position: absolute;
  z-index: -1;
  border-radius: 50%;
  filter: blur(60px);
  pointer-events: none;
}

.hero__brilho--um {
  top: -8rem;
  left: -6rem;
  width: 24rem;
  height: 24rem;
  background: rgba(107, 104, 202, 0.55);
}

.hero__brilho--dois {
  right: -4rem;
  bottom: -10rem;
  width: 26rem;
  height: 26rem;
  background: rgba(93, 213, 173, 0.25);
}

.hero__grade {
  position: absolute;
  inset: 0;
  z-index: -1;
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px);
  background-size: 3rem 3rem;
  mask-image: radial-gradient(ellipse at 25% 45%, black 0%, transparent 70%);
  pointer-events: none;
}

.hero__texto {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1.4rem;
}

.hero__selo {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.4rem 0.9rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.9);
  font-size: 0.8rem;
  font-weight: 600;
  backdrop-filter: blur(6px);
}

.hero__selo-ponto {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  background: var(--color-secondary-light);
  box-shadow: 0 0 0 4px rgba(93, 213, 173, 0.25);
}

.hero h1 {
  margin: 0;
  font-size: clamp(2.1rem, 4.4vw, 3.15rem);
  font-weight: 700;
  line-height: 1.08;
  letter-spacing: -0.035em;
}

.hero__destaque {
  background: linear-gradient(
    90deg,
    var(--color-warning-light) 0%,
    var(--color-secondary-lightest) 100%
  );
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.hero p {
  max-width: 34rem;
  margin: 0;
  color: rgba(255, 255, 255, 0.78);
  font-size: clamp(1rem, 1.4vw, 1.15rem);
  line-height: 1.6;
}

.hero__acoes {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.hero__botao {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  min-height: 3.25rem;
  padding: 0 1.6rem;
  border-radius: var(--raio-botao);
  font-size: 1rem;
  font-weight: 700;
  text-decoration: none;
  transition:
    transform 240ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 240ms ease,
    background 220ms ease;
}

.hero__botao svg {
  width: 1.1rem;
  height: 1.1rem;
  transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
}

.hero__botao--primario {
  background: var(--color-secondary-medium);
  color: var(--color-neutral-light-white);
  box-shadow: 0 1rem 2rem rgba(45, 180, 135, 0.35);
}

.hero__botao--primario:hover {
  background: var(--color-secondary-dark);
  transform: translateY(-2px);
  box-shadow: 0 1.25rem 2.5rem rgba(45, 180, 135, 0.42);
}

.hero__botao--primario:hover svg {
  transform: translateX(4px);
}

.hero__botao--secundario {
  border: 1px solid rgba(255, 255, 255, 0.28);
  background: rgba(255, 255, 255, 0.06);
  color: var(--color-neutral-light-white);
}

.hero__botao--secundario:hover {
  background: rgba(255, 255, 255, 0.14);
  transform: translateY(-2px);
}

.hero__botao:focus-visible {
  outline: 3px solid rgba(255, 255, 255, 0.6);
  outline-offset: 3px;
}

.hero__garantias {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem 1.25rem;
  margin: 0.25rem 0 0;
  padding: 0;
  list-style: none;
}

.hero__garantias li {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  color: rgba(255, 255, 255, 0.8);
  font-size: 0.85rem;
  font-weight: 500;
}

.hero__garantias svg {
  width: 0.95rem;
  height: 0.95rem;
  padding: 0.15rem;
  border-radius: 50%;
  background: rgba(93, 213, 173, 0.2);
  color: var(--color-secondary-light);
  box-sizing: content-box;
}

.hero__visual {
  display: flex;
  justify-content: center;
}

.hero__palco {
  position: relative;
  width: min(100%, 22rem);
  aspect-ratio: 1;
}

.hero__anel {
  position: absolute;
  inset: 6%;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.12) 0%, rgba(255, 255, 255, 0.03) 65%);
  border: 1px solid rgba(255, 255, 255, 0.12);
}

.hero__ilustracao {
  position: absolute;
  inset: 12% 14% 8%;
  width: 72%;
  height: 80%;
  object-fit: contain;
  animation: hero-surgir 0.8s cubic-bezier(0.22, 1, 0.36, 1) 0.2s both;
}

.hero__flutuante {
  position: absolute;
  display: flex;
  align-items: center;
  gap: 0.65rem;
  padding: 0.65rem 0.9rem 0.65rem 0.65rem;
  border-radius: 0.9rem;
  background: var(--color-neutral-light-white);
  color: var(--color-neutral-dark);
  box-shadow: 0 1.25rem 2.5rem rgba(10, 9, 40, 0.35);
  white-space: nowrap;
}

.hero__flutuante div {
  display: flex;
  flex-direction: column;
  gap: 0.05rem;
}

.hero__flutuante strong {
  font-size: 0.82rem;
  font-weight: 700;
}

.hero__flutuante div span {
  color: var(--color-neutral-lightest);
  font-size: 0.7rem;
}

.hero__flutuante--avaliacao {
  top: 10%;
  left: -6%;
  animation: hero-flutuante 0.7s cubic-bezier(0.22, 1, 0.36, 1) 0.55s both;
}

.hero__flutuante--orcamento {
  right: -6%;
  bottom: 12%;
  animation: hero-flutuante 0.7s cubic-bezier(0.22, 1, 0.36, 1) 0.75s both;
}

.hero__flutuante-icone {
  display: flex;
  width: 2.1rem;
  height: 2.1rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: 0.6rem;
}

.hero__flutuante-icone svg {
  width: 1.05rem;
  height: 1.05rem;
}

.hero__flutuante-icone--estrela {
  background: color-mix(in srgb, var(--color-warning-light) 45%, white);
  color: var(--color-warning-dark);
}

.hero__flutuante-icone--check {
  background: var(--color-success-light);
  color: var(--color-success-dark);
}

.hero__entrada {
  animation: hero-surgir 0.7s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.hero__entrada--2 {
  animation-delay: 0.08s;
}

.hero__entrada--3 {
  animation-delay: 0.16s;
}

.hero__entrada--4 {
  animation-delay: 0.24s;
}

.hero__entrada--5 {
  animation-delay: 0.32s;
}

@keyframes hero-surgir {
  from {
    opacity: 0;
    transform: translateY(1.25rem);
  }

  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes hero-flutuante {
  from {
    opacity: 0;
    transform: translateY(1rem) scale(0.92);
  }

  to {
    opacity: 1;
    transform: none;
  }
}

@media (min-width: 768px) {
  .hero {
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
    align-items: center;
    gap: 2rem;
    width: min(90%, var(--largura-conteudo));
    margin: 1.5rem auto;
    padding: 4rem 3.5rem;
    border-radius: 1.75rem;
    box-shadow:
      0 0.5rem 1.5rem rgba(22, 29, 39, 0.1),
      0 2.5rem 5rem rgba(39, 37, 106, 0.25);
  }

  .hero__palco {
    width: min(100%, 28rem);
  }
}

@media (min-width: 1280px) {
  .hero {
    padding: 5rem 4.5rem;
  }
}

@media (max-width: 480px) {
  .hero__flutuante--avaliacao {
    left: 0;
  }

  .hero__flutuante--orcamento {
    right: 0;
  }
}

@media (hover: none) {
  .hero__botao:hover {
    transform: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero__entrada,
  .hero__ilustracao,
  .hero__flutuante {
    animation: none !important;
  }

  .hero__botao,
  .hero__botao svg {
    transition: none !important;
  }
}
</style>
