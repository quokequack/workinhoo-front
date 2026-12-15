<script setup lang="ts">
import EsteiraInfinita from '@/components/comum/EsteiraInfinita.vue'
import pintorImg from '@/assets/images/servicos/pintor.webp'
import eletricistaImg from '@/assets/images/servicos/eletricista.webp'
import diaristaImg from '@/assets/images/servicos/diarista.webp'
import mecanicoImg from '@/assets/images/servicos/mecanico.webp'
import tatuadorImg from '@/assets/images/servicos/tatuador.webp'
import encanadorImg from '@/assets/images/servicos/encanador.webp'
import pedreiroImg from '@/assets/images/servicos/pedreiro.webp'

const areas = {
  pintor: { nome: 'Pintor', imagem: pintorImg },
  eletricista: { nome: 'Eletricista', imagem: eletricistaImg },
  diarista: { nome: 'Diarista', imagem: diaristaImg },
  mecanico: { nome: 'Mecânico', imagem: mecanicoImg },
  tatuador: { nome: 'Tatuador', imagem: tatuadorImg },
  encanador: { nome: 'Encanador', imagem: encanadorImg },
  pedreiro: { nome: 'Pedreiro', imagem: pedreiroImg },
}

const REPETICOES = 3

const linhasBase = [
  [
    { ...areas.pintor, peso: 209 },
    { ...areas.eletricista, peso: 406 },
    { ...areas.diarista, peso: 271 },
    { ...areas.mecanico, peso: 214 },
  ],
  [
    { ...areas.tatuador, peso: 342 },
    { ...areas.encanador, peso: 273 },
    { ...areas.pedreiro, peso: 511 },
  ],
]

const linhas = linhasBase.map((linha) =>
  Array.from({ length: REPETICOES }, (_, volta) =>
    linha.map((area) => ({ ...area, chave: `${area.nome}-${volta}` })),
  ).flat(),
)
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
          :key="area.chave"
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
  bottom: 0.9rem;
  color: var(--color-neutral-light-white);
  font-size: 0.95rem;
  font-weight: 700;
  letter-spacing: -0.01em;
  white-space: nowrap;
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
