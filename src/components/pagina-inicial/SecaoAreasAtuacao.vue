<script setup lang="ts">
import EsteiraInfinita from '@/components/comum/EsteiraInfinita.vue'
import pintorImg from '@/assets/images/servicos/pintor.webp'
import eletricistaImg from '@/assets/images/servicos/eletricista.webp'
import diaristaImg from '@/assets/images/servicos/diarista.webp'
import mecanicoImg from '@/assets/images/servicos/mecanico.webp'
import tatuadorImg from '@/assets/images/servicos/tatuador.webp'
import encanadorImg from '@/assets/images/servicos/encanador.webp'
import pedreiroImg from '@/assets/images/servicos/pedreiro.webp'
import cabeleireiraImg from '@/assets/images/servicos/cabeleireira.webp'
import costureiraImg from '@/assets/images/servicos/costureira.webp'
import cozinheiroImg from '@/assets/images/servicos/cozinheiro.webp'
import fotografoImg from '@/assets/images/servicos/fotografo.webp'
import jardineiroImg from '@/assets/images/servicos/jardineiro.webp'
import montadorImg from '@/assets/images/servicos/montador.webp'
import personalTrainerImg from '@/assets/images/servicos/personal-trainer.webp'
import professoraImg from '@/assets/images/servicos/professora.webp'
import tecnicoInformaticaImg from '@/assets/images/servicos/tecnico-informatica.webp'

const linhas = [
  [
    { nome: 'Pintor', imagem: pintorImg, peso: 209 },
    { nome: 'Cozinheiro', imagem: cozinheiroImg, peso: 400 },
    { nome: 'Cabeleireira', imagem: cabeleireiraImg, peso: 220 },
    { nome: 'Eletricista', imagem: eletricistaImg, peso: 406 },
    { nome: 'Fotógrafo', imagem: fotografoImg, peso: 230 },
    { nome: 'Diarista', imagem: diaristaImg, peso: 300 },
    { nome: 'Professora particular', imagem: professoraImg, peso: 400 },
    { nome: 'Jardineiro', imagem: jardineiroImg, peso: 215 },
  ],
  [
    { nome: 'Tatuador', imagem: tatuadorImg, peso: 342 },
    { nome: 'Costureira', imagem: costureiraImg, peso: 220 },
    { nome: 'Encanador', imagem: encanadorImg, peso: 300 },
    { nome: 'Técnico de informática', imagem: tecnicoInformaticaImg, peso: 250 },
    { nome: 'Pedreiro', imagem: pedreiroImg, peso: 460 },
    { nome: 'Personal trainer', imagem: personalTrainerImg, peso: 400 },
    { nome: 'Mecânico', imagem: mecanicoImg, peso: 214 },
    { nome: 'Montador de móveis', imagem: montadorImg, peso: 400 },
  ],
]
</script>

<template>
  <section id="servicos" class="servicos">
    <header class="servicos-header reveal">
      <span class="servicos-eyebrow">Áreas de atuação</span>
      <h2>Profissionais de <span>inúmeras áreas</span></h2>
      <p>Serviços para diversas necessidades do seu dia a dia, todos no mesmo lugar.</p>
    </header>

    <div class="servicos-faixas reveal reveal--delay-1">
      <EsteiraInfinita
        v-for="(linha, i) in linhas"
        :key="i"
        class="servicos-faixa"
        :rotulo="`Áreas de atuação, linha ${i + 1}`"
        :velocidade="22"
        :reverso="i % 2 === 1"
        larga
      >
        <div
          v-for="area in linha"
          :key="area.nome"
          class="servico-card"
          :style="{ '--peso': area.peso, backgroundImage: `url(${area.imagem})` }"
        >
          <span class="servico-card__nome">{{ area.nome }}</span>
        </div>
      </EsteiraInfinita>
    </div>
  </section>
</template>

<style scoped>
.servicos {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2.5rem;
  padding: 4rem 0;
  background: var(--color-neutral-light-lightest);
  overflow-x: clip;
}

.servicos-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.9rem;
  padding: 0 1.25rem;
  text-align: center;
}

.servicos-eyebrow {
  padding: 0.35rem 0.85rem;
  border-radius: 999px;
  background: color-mix(in srgb, var(--color-primary-lightest) 25%, white);
  color: var(--color-primary-medium);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.servicos-header h2 {
  margin: 0;
  color: var(--color-neutral-dark);
  font-size: clamp(1.75rem, 3.5vw, 2.5rem);
  font-weight: 700;
  line-height: 1.15;
  letter-spacing: -0.025em;
}

.servicos-header h2 span {
  color: var(--color-primary-medium);
}

.servicos-header p {
  margin: 0;
  color: var(--color-neutral-light);
  font-size: clamp(1rem, 1.4vw, 1.1rem);
}

.servicos-faixas {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  width: min(90%, var(--largura-conteudo));
}

.servicos-faixa {
  margin-block: -1rem -2rem;
  padding-block: 1rem 2rem;
}

.servico-card {
  position: relative;
  flex-shrink: 0;
  width: calc(var(--peso) * 0.036rem);
  height: 9.5rem;
  border-radius: 1.25rem;
  background-position: center;
  background-repeat: no-repeat;
  background-size: cover;
  box-shadow: 0 0.75rem 1.75rem rgba(22, 29, 39, 0.12);
  overflow: hidden;
  transition:
    transform 0.4s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.4s ease;
}

.servico-card::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    rgba(22, 29, 39, 0) 35%,
    rgba(22, 29, 39, 0.35) 65%,
    rgba(30, 29, 82, 0.85) 100%
  );
  transition: opacity 0.4s ease;
}

.servico-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 1.5rem 3rem rgba(30, 29, 82, 0.28);
}

.servico-card__nome {
  position: absolute;
  z-index: 1;
  left: 1rem;
  right: 1rem;
  bottom: 0.9rem;
  color: var(--color-neutral-light-white);
  font-size: 0.95rem;
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.01em;
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);
}

@media (min-width: 768px) {
  .servicos {
    gap: 3rem;
    padding: 5.5rem 0;
  }

  .servicos-faixas {
    gap: 1.25rem;
  }

  .servico-card {
    width: calc(var(--peso) * 0.05rem);
    height: 14rem;
  }

  .servico-card__nome {
    left: 1.25rem;
    right: 1.25rem;
    bottom: 1.1rem;
    font-size: 1.1rem;
  }
}

@media (hover: none) {
  .servico-card:hover {
    transform: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .servico-card {
    transition: none !important;
  }
}
</style>
