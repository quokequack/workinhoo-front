<template>
  <section class="comece-agora reveal">
    <h2>Comece agora no <b>Workinhoo</b></h2>
    <p><b>Encontre profissionais</b> ou <b>divulgue seus serviços</b> de forma simples.</p>
    <router-link to="/cadastrar" class="btn-criar-conta"
      >Criar conta <img src="@/assets/icons/seta-criar-conta.svg" alt=""
    /></router-link>
  </section>
</template>

<style scoped>
.comece-agora {
  background-color: var(--color-primary-medium);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2rem;
  padding: 3rem 1.5rem;
}

.comece-agora h2 {
  font-size: 1.5rem;
  font-weight: 500;
  color: var(--color-neutral-light-white);
  text-align: center;
}

.comece-agora p {
  font-size: 1rem;
  font-weight: 400;
  color: var(--color-neutral-light-white);
  text-align: center;
}

.comece-agora .btn-criar-conta {
  background-color: var(--color-secondary-medium);
  color: var(--color-neutral-light-lightest);
  width: fit-content;
  border-radius: 24px;
  font-size: 1.1rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1.5rem;
}

.comece-agora .btn-criar-conta img {
  width: 1rem;
}

@media (min-width: 768px) {
  .comece-agora {
    gap: 3rem;
    padding: 4rem 3rem;
  }

  .comece-agora h2 {
    font-size: 2rem;
  }

  .comece-agora p {
    font-size: 1.2rem;
  }

  .comece-agora .btn-criar-conta {
    font-size: 1.35rem;
    padding: 0.9rem 1.75rem;
  }

  .comece-agora .btn-criar-conta img {
    width: 1.2rem;
  }
}

@media (min-width: 1280px) {
  .comece-agora {
    gap: 3rem;
    padding: 4rem;
  }

  .comece-agora h2 {
    font-size: 2rem;
  }

  .comece-agora p {
    font-size: 1.2rem;
  }

  .comece-agora .btn-criar-conta {
    font-size: 1.5rem;
    padding: 0.9rem 1.75rem;
  }

  .comece-agora .btn-criar-conta img {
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
