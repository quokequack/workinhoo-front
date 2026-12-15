<script setup lang="ts">
import checkImg from '@/assets/icons/check-grande.svg'
import mapaImg from '@/assets/icons/mapa.svg'
import conversaImg from '@/assets/icons/conversa.svg'

const pilares = [
  {
    titulo: 'Simples',
    texto: 'Peça um orçamento em poucos passos, sem cadastro complicado.',
    imagem: checkImg,
    tom: 'verde',
  },
  {
    titulo: 'Local',
    texto: 'Profissionais que atendem no seu bairro e na sua cidade.',
    imagem: mapaImg,
    tom: 'roxo',
  },
  {
    titulo: 'Prático',
    texto: 'Depois do aceite, fale direto com o profissional pelo WhatsApp.',
    imagem: conversaImg,
    tom: 'amarelo',
  },
]
</script>

<template>
  <section id="sobre" class="sobre">
    <div class="sobre__conteudo">
      <header class="sobre__cabecalho reveal">
        <span class="sobre__eyebrow">Sobre a plataforma</span>
        <h2>O que é o <span>Workinhoo</span>?</h2>
        <p>
          Uma plataforma que conecta você a profissionais autônomos da sua região, facilitando a
          busca por serviços do dia a dia.
        </p>
      </header>

      <div class="sobre__cards">
        <article
          v-for="(pilar, indice) in pilares"
          :key="pilar.titulo"
          class="pilar reveal"
          :class="[`pilar--${pilar.tom}`, `reveal--delay-${indice + 1}`]"
        >
          <span class="pilar__numero">0{{ indice + 1 }}</span>
          <h3>{{ pilar.titulo }}</h3>
          <p>{{ pilar.texto }}</p>
          <img :src="pilar.imagem" alt="" class="pilar__imagem" />
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.sobre {
  padding: 4rem 0;
  background: var(--color-neutral-light-white);
}

.sobre__conteudo {
  display: flex;
  flex-direction: column;
  gap: 2.5rem;
  width: min(90%, var(--largura-conteudo));
  margin: 0 auto;
}

.sobre__cabecalho {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.9rem;
  max-width: 42rem;
  margin: 0 auto;
  text-align: center;
}

.sobre__eyebrow {
  padding: 0.35rem 0.85rem;
  border-radius: 999px;
  background: color-mix(in srgb, var(--color-primary-lightest) 25%, white);
  color: var(--color-primary-medium);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.sobre__cabecalho h2 {
  margin: 0;
  color: var(--color-neutral-dark);
  font-size: clamp(1.75rem, 3.5vw, 2.5rem);
  font-weight: 700;
  line-height: 1.15;
  letter-spacing: -0.025em;
}

.sobre__cabecalho h2 span {
  color: var(--color-primary-medium);
}

.sobre__cabecalho p {
  margin: 0;
  color: var(--color-neutral-light);
  font-size: clamp(1rem, 1.4vw, 1.1rem);
  line-height: 1.6;
}

.sobre__cards {
  display: grid;
  gap: 1.25rem;
}

.pilar {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  min-height: 14rem;
  padding: 1.75rem;
  border-radius: 1.5rem;
  color: var(--color-neutral-light-white);
  overflow: hidden;
  isolation: isolate;
  transition:
    transform 0.35s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.35s ease;
}

.pilar:hover {
  transform: translateY(-6px);
}

.pilar--verde {
  background: linear-gradient(
    145deg,
    var(--color-secondary-light) 0%,
    var(--color-secondary-dark) 100%
  );
  box-shadow: 0 1.25rem 2.5rem rgba(37, 147, 110, 0.22);
}

.pilar--roxo {
  background: linear-gradient(
    145deg,
    var(--color-primary-light) 0%,
    var(--color-primary-dark) 100%
  );
  box-shadow: 0 1.25rem 2.5rem rgba(51, 48, 136, 0.25);
}

.pilar--amarelo {
  background: linear-gradient(
    145deg,
    var(--color-warning-light) 0%,
    var(--color-warning-dark) 100%
  );
  box-shadow: 0 1.25rem 2.5rem rgba(245, 158, 11, 0.25);
}

.pilar__numero {
  width: fit-content;
  padding: 0.25rem 0.6rem;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.2);
  font-size: 0.75rem;
  font-weight: 700;
}

.pilar h3 {
  margin: 0.5rem 0 0;
  font-size: 1.6rem;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.pilar p {
  max-width: 14rem;
  margin: 0;
  color: rgba(255, 255, 255, 0.92);
  font-size: 0.95rem;
  font-weight: 500;
  line-height: 1.45;
}

.pilar__imagem {
  position: absolute;
  z-index: -1;
  right: -2.5rem;
  bottom: -2.5rem;
  width: 10rem;
  height: 10rem;
  object-fit: contain;
  opacity: 0.4;
  mix-blend-mode: soft-light;
  filter: brightness(0) invert(1);
  transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
}

.pilar:hover .pilar__imagem {
  transform: scale(1.08) rotate(-6deg);
}

@media (min-width: 768px) {
  .sobre {
    padding: 5.5rem 0;
  }

  .sobre__conteudo {
    gap: 3.5rem;
  }

  .sobre__cards {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 1.5rem;
  }

  .pilar {
    min-height: 16rem;
    padding: 2rem;
  }

  .pilar__imagem {
    width: 12rem;
    height: 12rem;
  }
}

@media (hover: none) {
  .pilar:hover {
    transform: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .pilar,
  .pilar__imagem {
    transition: none !important;
  }
}
</style>
