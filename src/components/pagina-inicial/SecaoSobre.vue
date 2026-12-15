<template>
  <section class="sobre" id="sobre">
    <div class="content">
      <h2 class="reveal">O que é o Workinhoo?</h2>
      <p class="reveal reveal--delay-1">
        O <b>Workinhoo</b> é uma plataforma que conecta você a profissionais autônomos da sua
        região, facilitando a busca por serviços do dia a dia.
      </p>
      <div class="cards">
        <div class="card card-verde reveal reveal--delay-1">
          <div class="card-texto">
            <h3>Simples</h3>
            <p>Serviços em poucos passos</p>
          </div>
          <div class="card-icone">
            <img src="@/assets/icons/check-grande.svg" alt="" />
          </div>
        </div>

        <div class="card card-cinza reveal reveal--delay-2">
          <div class="card-texto">
            <h3>Local</h3>
            <p>Profissionais perto de você</p>
          </div>
          <div class="card-icone">
            <img src="@/assets/icons/mapa.svg" alt="" />
          </div>
        </div>

        <div class="card card-amarelo reveal reveal--delay-3">
          <div class="card-texto">
            <h3>Prático</h3>
            <p>Fale direto com o profissional</p>
          </div>
          <div class="card-icone">
            <img src="@/assets/icons/conversa.svg" alt="" />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.sobre {
  padding: 3rem 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--color-neutral-light-white);
}

.sobre .content {
  width: min(90%, var(--largura-conteudo));
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2rem;
}

.sobre h2 {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--color-neutral-dark);
  text-align: center;
}

.sobre p {
  font-size: 1rem;
  color: var(--color-neutral-dark);
  text-align: center;
}

.cards {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  width: 100%;
}

.card {
  border-radius: 24px;
  padding: 1.5rem;
  display: flex;
  justify-content: space-between;
  width: 100%;
  height: 10rem;
  position: relative;
  overflow: hidden;
  isolation: isolate;
  transform: translateZ(0);
  mask-image: radial-gradient(white, black);
  -webkit-mask-image: -webkit-radial-gradient(white, black);
  transition:
    transform 0.3s cubic-bezier(0.16, 1, 0.3, 1),
    box-shadow 0.3s ease;
  cursor: default;
}

.card:hover {
  transform: translateY(-6px) scale(1.01);
  box-shadow: 0 20px 48px rgba(0, 0, 0, 0.13);
}

.card:hover .card-icone img {
  transform: scale(1.06) rotate(-4deg);
}

.card-icone img {
  transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

.card-texto {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  z-index: 1;
}

.card-texto h3 {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--color-neutral-light-white);
}

.card-texto p {
  font-size: 0.95rem;
  margin-top: 0.5rem;
  font-weight: 600;
  color: var(--color-neutral-light-white);
  max-width: 160px;
  line-height: 1.4;
  text-align: left;
}

.card-verde {
  background-color: var(--color-secondary-medium);
}

.card-verde .card-icone {
  position: absolute;
  right: -70px;
  bottom: -30px;
}

.card-verde .card-icone img {
  width: clamp(160px, 50vw, 270px);
  height: clamp(160px, 50vw, 270px);
  object-fit: contain;
}

.card-cinza {
  background-color: var(--color-neutral-light-dark);
}

.card-cinza .card-icone {
  position: absolute;
  right: -70px;
  bottom: -30px;
}

.card-cinza .card-icone img {
  width: clamp(150px, 48vw, 250px);
  height: clamp(150px, 48vw, 250px);
  object-fit: contain;
}

.card-amarelo {
  background-color: var(--color-warning-medium);
}

.card-amarelo .card-icone {
  position: absolute;
  right: -40px;
  bottom: -20px;
}

.card-amarelo .card-icone img {
  width: clamp(130px, 42vw, 210px);
  height: clamp(130px, 42vw, 210px);
  object-fit: contain;
}

.card-verde .card-icone img,
.card-cinza .card-icone img,
.card-amarelo .card-icone img {
  filter: drop-shadow(0px 5px 10px #5d5d5d1a);
}

@media (prefers-reduced-motion: reduce) {
  .card {
    animation: none !important;
    transition: none !important;
  }
}

@media (min-width: 768px) {
  .sobre .content {
    width: min(90%, var(--largura-conteudo));
    gap: 3rem;
  }

  .sobre h2 {
    font-size: 2rem;
  }

  .sobre p {
    font-size: 1.1rem;
  }

  .cards {
    flex-direction: row;
    justify-content: center;
    gap: 2rem;
  }

  .card {
    height: 12rem;
    padding: 1.5rem;
  }

  .card-verde .card-icone {
    bottom: -60px;
  }

  .card-amarelo .card-icone {
    bottom: -25px;
  }

  .card-cinza .card-icone {
    bottom: -50px;
  }

  .card-texto h3 {
    font-size: 1.35rem;
  }

  .card-texto p {
    font-size: 1rem;
  }
}

@media (min-width: 1280px) {
  .sobre .content {
    gap: 3.5rem;
  }

  .sobre h2 {
    font-size: 2rem;
  }

  .sobre p {
    font-size: 1.1rem;
  }

  .cards {
    gap: 2.5rem;
  }

  .card {
    width: 18rem;
    height: 13rem;
    padding: 1.75rem;
  }

  .card-texto h3 {
    font-size: 1.35rem;
  }

  .card-texto p {
    font-size: 1rem;
  }

  .card-verde .card-icone img {
    width: 240px;
    height: 240px;
  }

  .card-verde .card-icone {
    right: -80px;
    bottom: -35px;
  }

  .card-cinza .card-icone img {
    width: 220px;
    height: 220px;
  }

  .card-cinza .card-icone {
    right: -85px;
    bottom: -35px;
  }

  .card-amarelo .card-icone img {
    width: 190px;
    height: 190px;
  }

  .card-amarelo .card-icone {
    right: -55px;
    bottom: -20px;
  }
}
</style>
