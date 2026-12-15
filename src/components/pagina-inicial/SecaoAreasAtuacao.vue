<script setup lang="ts">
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

const linhasDesktop = [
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

const linhasMobile = [
  [
    { ...areas.pintor, peso: 209 },
    { ...areas.eletricista, peso: 406 },
  ],
  [
    { ...areas.diarista, peso: 271 },
    { ...areas.mecanico, peso: 214 },
  ],
  [
    { ...areas.tatuador, peso: 342 },
    { ...areas.encanador, peso: 273 },
  ],
  [{ ...areas.pedreiro, peso: 1 }],
]
</script>

<template>
  <section id="servicos" class="servicos">
    <div class="servicos-header reveal">
      <h2>O <b>Workinhoo</b> reúne profissionais de inúmeras áreas</h2>
      <p>Serviços para diversas necessidades do seu dia a dia</p>
    </div>

    <div class="servicos-grid reveal">
      <div
        v-for="(linha, i) in linhasDesktop"
        :key="`desktop-${i}`"
        class="servicos-linha servicos-linha--desktop"
      >
        <div
          v-for="area in linha"
          :key="area.nome"
          class="servico-card"
          :style="{ flex: area.peso, backgroundImage: `url(${area.imagem})` }"
        >
          <span>{{ area.nome }}</span>
        </div>
      </div>

      <div
        v-for="(linha, i) in linhasMobile"
        :key="`mobile-${i}`"
        class="servicos-linha servicos-linha--mobile"
      >
        <div
          v-for="area in linha"
          :key="area.nome"
          class="servico-card"
          :style="{ flex: area.peso, backgroundImage: `url(${area.imagem})` }"
        >
          <span>{{ area.nome }}</span>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.servicos {
  padding: 4rem 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2rem;
  background-color: var(--color-neutral-light-white);
  margin-bottom: 2rem;
}

.servicos-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  text-align: center;
  padding: 0 1.25rem;
}

.servicos-header h2 {
  font-size: 1.25rem;
  font-weight: 500;
  color: var(--color-neutral-dark);
}

.servicos-header p {
  font-size: 1rem;
  color: var(--color-neutral-dark);
}

.servicos-linha--desktop {
  display: none;
}

.servicos-linha--mobile {
  display: flex;
  gap: 1rem;
  height: 40vw;
  min-height: 100px;
}

.servicos-grid {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  width: min(90%, var(--largura-conteudo));
}

.servico-card {
  position: relative;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0px 0px 19.05px 1.9px #5656561a;
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  min-width: 0;
  transition:
    transform 0.35s cubic-bezier(0.16, 1, 0.3, 1),
    box-shadow 0.35s ease;
}

.servico-card:hover {
  transform: scale(1.03);
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.22);
  z-index: 2;
}

.servico-card::after {
  content: '';
  position: absolute;
  inset: 0;
  background: #1f29374d;
}

.servico-card img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}

.servico-card:hover img {
  transform: scale(1.08);
}

.servico-card span {
  position: absolute;
  bottom: 50%;
  left: 50%;
  transform: translate(-50%, 50%);
  color: var(--color-neutral-light-white);
  font-size: 0.85rem;
  font-weight: 700;
  white-space: nowrap;
  z-index: 1;
  transition: letter-spacing 0.3s ease;
}

.servico-card:hover span {
  letter-spacing: 0.05em;
}

@media (prefers-reduced-motion: reduce) {
  .servico-card {
    animation: none !important;
    transition: none !important;
  }
}

@media (min-width: 768px) {
  .servicos {
    padding: 5rem 0;
    gap: 2.5rem;
    margin-bottom: 3rem;
  }

  .servicos-header h2 {
    font-size: 1.6rem;
  }

  .servicos-header p {
    font-size: 1.1rem;
  }

  .servicos-grid {
    gap: 1.25rem;
    width: min(90%, var(--largura-conteudo));
  }

  .servicos-linha {
    gap: 1.25rem;
    height: 22vw;
    min-height: 130px;
  }

  .servicos-linha--desktop {
    display: flex;
    gap: 1.25rem;
    height: 22vw;
    min-height: 130px;
  }

  .servicos-linha--mobile {
    display: none;
  }

  .servico-card {
    border-radius: 18px;
  }

  .servico-card span {
    font-size: 1rem;
  }
}

@media (min-width: 1280px) {
  .servicos {
    padding: 5rem 0;
    gap: 2.5rem;
    margin-bottom: 3rem;
  }

  .servicos-header h2 {
    font-size: 1.75rem;
  }

  .servicos-header p {
    font-size: 1.15rem;
  }

  .servicos-grid {
    gap: 1.5rem;
  }

  .servicos-linha {
    gap: 1.5rem;
    height: 18vw;
    min-height: 140px;
  }

  .servico-card {
    border-radius: 20px;
  }

  .servico-card span {
    font-size: 1.1rem;
  }
}
</style>
