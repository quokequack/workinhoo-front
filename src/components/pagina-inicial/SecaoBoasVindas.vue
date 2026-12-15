<template>
  <section class="criar-conta">
    <div class="left-content reveal">
      <h1>
        Encontre <span class="texto-highlight">profissionais perto de você</span>, sem complicação
      </h1>
      <p>Conectamos você a profissionais locais de forma simples e rápida.</p>
      <router-link to="/cadastrar" class="btn-criar-conta"
        >Criar conta <img src="@/assets/icons/seta-criar-conta.svg" alt=""
      /></router-link>
    </div>
    <div class="right-content reveal reveal--delay-2">
      <img src="@/assets/images/ilustracoes/saudacao.svg" alt="Duas pessoas se cumprimentando" />
    </div>
  </section>
</template>

<style scoped>
.criar-conta {
  background-color: var(--color-primary-medium);
  border-radius: 0 0 0px 0px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2.5rem 1.5rem;
  width: 100%;
  gap: 2rem;
  box-shadow: 0px 0px 10px 2px #0000001a;
}

.criar-conta .left-content {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.criar-conta .left-content h1 {
  color: var(--color-neutral-light-lightest);
  font-size: 1.75rem;
  width: 100%;
  line-height: 1.3;
}

.criar-conta .left-content .texto-highlight {
  color: var(--color-warning-light);
}

.criar-conta .left-content p {
  color: var(--color-neutral-light-lightest);
  font-size: 1rem;
  width: 100%;
}

.criar-conta .left-content .btn-criar-conta {
  background-color: var(--color-secondary-medium);
  color: var(--color-neutral-light-lightest);
  width: fit-content;
  border-radius: 12px;
  font-size: 1rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1.5rem;
}

.criar-conta .left-content .btn-criar-conta img {
  width: 1rem;
}

.criar-conta .right-content {
  width: 80%;
  max-width: 260px;
}

.criar-conta .right-content img {
  width: 100%;
}

@media (min-width: 768px) {
  .criar-conta {
    border-radius: 24px;
    flex-direction: row;
    justify-content: space-between;
    margin: 1.5rem auto;
    padding: 3rem 3rem;
    width: min(90%, var(--largura-conteudo));
  }

  .criar-conta .left-content {
    width: 60%;
    gap: 2rem;
  }

  .criar-conta .left-content h1 {
    font-size: 2rem;
    width: 90%;
  }

  .criar-conta .left-content p {
    font-size: 1.1rem;
    width: 85%;
  }

  .criar-conta .left-content .btn-criar-conta {
    font-size: 1.1rem;
    padding: 0.85rem 1.75rem;
    border-radius: 24px;
  }

  .criar-conta .left-content .btn-criar-conta img {
    width: 1.1rem;
  }

  .criar-conta .right-content {
    width: 38%;
    max-width: none;
  }
}

@media (min-width: 1280px) {
  .criar-conta {
    margin: 1.5rem auto;
    padding: 4rem;
  }

  .criar-conta .left-content {
    gap: 2rem;
  }

  .criar-conta .left-content h1 {
    font-size: 2.5rem;
    width: 80%;
  }

  .criar-conta .left-content p {
    font-size: 1.4rem;
    width: 80%;
  }

  .criar-conta .left-content .btn-criar-conta {
    font-size: 1.35rem;
    padding: 0.85rem 1.75rem;
    border-radius: 24px;
  }

  .criar-conta .left-content .btn-criar-conta img {
    width: 1.2rem;
  }
}

.btn-criar-conta {
  transition:
    transform 0.25s cubic-bezier(0.16, 1, 0.3, 1),
    box-shadow 0.25s ease;
  text-decoration: none;
}

.btn-criar-conta:hover {
  transform: translateY(-3px) scale(1.02);
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.2);
}

.btn-criar-conta img {
  transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}

.btn-criar-conta:hover img {
  transform: translateX(4px);
}

@media (prefers-reduced-motion: reduce) {
  .btn-criar-conta {
    animation: none !important;
    transition: none !important;
  }
}
</style>
