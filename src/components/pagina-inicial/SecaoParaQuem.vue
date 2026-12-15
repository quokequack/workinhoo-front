<template>
  <section class="para-quem">
    <h2 class="reveal">Para quem é o Workinhoo?</h2>
    <div class="reveal reveal--delay-1">
      <div class="icon">
        <img src="@/assets/icons/usuario.svg" alt="" />
      </div>
      <p class="title">Para quem <b>precisa de serviços</b></p>
      <p class="text">Encontre profissionais perto de você para te ajudar</p>
    </div>
    <div class="reveal reveal--delay-2">
      <div class="icon">
        <img src="@/assets/icons/ferramentas.svg" alt="" />
      </div>
      <p class="title">Para quem <b>oferece serviços</b></p>
      <p class="text">Divulgue seu trabalho e alcance novos clientes</p>
    </div>
  </section>
</template>

<style scoped>
.para-quem {
  width: min(90%, var(--largura-conteudo));
  margin: 0 auto;
  padding: 3rem 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2rem;
}

.para-quem h2 {
  font-size: 1.5rem;
  max-width: 100%;
  text-align: center;
  font-weight: 600;
  color: var(--color-neutral-dark);
}

.para-quem > div {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  width: 100%;
  transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

.para-quem > div:hover {
  transform: translateY(-4px);
}

.para-quem div div.icon,
.para-quem > div > div:first-child {
  background-color: var(--color-primary-medium);
  border-radius: 24px;
  box-shadow: 0px 0px 20px 2px #5656561a;
  width: 90px;
  height: 90px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition:
    transform 0.3s cubic-bezier(0.16, 1, 0.3, 1),
    box-shadow 0.3s ease;
}

.para-quem > div:hover div.icon {
  transform: scale(1.08) rotate(-6deg);
  box-shadow: 0 12px 30px rgba(88, 60, 196, 0.3);
}

.para-quem .icon img {
  width: 55px;
  height: 55px;
}

.para-quem .title {
  font-size: 1.1rem;
  font-weight: 500;
  color: var(--color-neutral-dark);
  text-align: center;
}

.para-quem .text {
  font-size: 0.9rem;
  font-weight: 400;
  color: var(--color-neutral-dark);
  text-align: center;
  max-width: 80%;
}

@media (min-width: 768px) {
  .para-quem {
    width: min(90%, var(--largura-conteudo));
    padding: 5rem 0;
    flex-direction: row;
    justify-content: space-between;
    gap: 1.5rem;
  }

  .para-quem h2 {
    font-size: 2rem;
    max-width: 220px;
  }

  .para-quem > div {
    width: auto;
  }

  .para-quem div div.icon,
  .para-quem > div > div:first-child {
    width: 100px;
    height: 100px;
  }

  .para-quem .icon img {
    width: 60px;
    height: 60px;
  }

  .para-quem .title {
    font-size: 1.2rem;
  }

  .para-quem .text {
    font-size: 0.95rem;
    max-width: 200px;
  }
}

@media (min-width: 1280px) {
  .para-quem {
    padding: 5rem 0;
  }

  .para-quem h2 {
    font-size: 2rem;
    max-width: 250px;
  }

  .para-quem div div.icon,
  .para-quem > div > div:first-child {
    width: 110px;
    height: 110px;
  }

  .para-quem .icon img {
    width: 62px;
    height: 62px;
  }

  .para-quem .title {
    font-size: 1.25rem;
  }

  .para-quem .text {
    font-size: 1rem;
    max-width: 70%;
  }
}
</style>
