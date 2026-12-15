<template>
  <section class="comece-agora">
    <div class="comece-agora__cartao reveal">
      <span class="comece-agora__brilho comece-agora__brilho--um" aria-hidden="true"></span>
      <span class="comece-agora__brilho comece-agora__brilho--dois" aria-hidden="true"></span>

      <h2>Comece agora no <span>Workinhoo</span></h2>
      <p>
        <b>Encontre profissionais</b> ou <b>divulgue seus serviços</b> para encontrar novos clientes
        e aumentar suas oportunidades de trabalho.
      </p>

      <div class="comece-agora__acoes">
        <RouterLink to="/cadastrar" class="comece-agora__botao comece-agora__botao--primario">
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
        <RouterLink to="/entrar" class="comece-agora__botao comece-agora__botao--secundario">
          Entrar na minha conta
        </RouterLink>
      </div>

      <p class="comece-agora__nota">
        É prestador de serviço? O cadastro é o mesmo e não tem custo.
      </p>
    </div>
  </section>
</template>

<style scoped>
.comece-agora {
  padding: 0 0 4rem;
  background: var(--color-neutral-light-lightest);
}

.comece-agora__cartao {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.25rem;
  width: min(90%, var(--largura-conteudo));
  margin: 0 auto;
  padding: 3.5rem 1.5rem;
  border-radius: 1.75rem;
  background:
    radial-gradient(circle at 50% 0%, rgba(166, 164, 223, 0.35) 0%, transparent 55%),
    linear-gradient(135deg, rgba(30, 29, 82, 1) 0%, var(--color-primary-dark) 55%, #4d47c3 100%);
  color: var(--color-neutral-light-white);
  text-align: center;
  overflow: hidden;
  isolation: isolate;
  box-shadow: 0 2rem 4rem rgba(39, 37, 106, 0.25);
}

.comece-agora__brilho {
  position: absolute;
  z-index: -1;
  border-radius: 50%;
  filter: blur(50px);
  pointer-events: none;
}

.comece-agora__brilho--um {
  top: -6rem;
  left: -4rem;
  width: 18rem;
  height: 18rem;
  background: rgba(93, 213, 173, 0.25);
}

.comece-agora__brilho--dois {
  right: -5rem;
  bottom: -7rem;
  width: 20rem;
  height: 20rem;
  background: rgba(250, 209, 137, 0.2);
}

.comece-agora h2 {
  max-width: 40rem;
  margin: 0;
  font-size: clamp(1.9rem, 4.5vw, 3rem);
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: -0.03em;
}

.comece-agora h2 span {
  background: linear-gradient(
    90deg,
    var(--color-warning-light) 0%,
    var(--color-secondary-lightest) 100%
  );
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.comece-agora p {
  max-width: 36rem;
  margin: 0;
  color: rgba(255, 255, 255, 0.8);
  font-size: clamp(1rem, 1.4vw, 1.1rem);
  line-height: 1.6;
}

.comece-agora p b {
  color: var(--color-neutral-light-white);
}

.comece-agora__acoes {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.75rem;
  margin-top: 0.75rem;
}

.comece-agora__botao {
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
    background 220ms ease,
    box-shadow 240ms ease;
}

.comece-agora__botao svg {
  width: 1.1rem;
  height: 1.1rem;
  transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
}

.comece-agora__botao--primario {
  background: var(--color-secondary-medium);
  color: var(--color-neutral-light-white);
  box-shadow: 0 1rem 2rem rgba(45, 180, 135, 0.35);
}

.comece-agora__botao--primario:hover {
  background: var(--color-secondary-dark);
  transform: translateY(-2px);
}

.comece-agora__botao--primario:hover svg {
  transform: translateX(4px);
}

.comece-agora__botao--secundario {
  border: 1px solid rgba(255, 255, 255, 0.28);
  background: rgba(255, 255, 255, 0.06);
  color: var(--color-neutral-light-white);
}

.comece-agora__botao--secundario:hover {
  background: rgba(255, 255, 255, 0.14);
  transform: translateY(-2px);
}

.comece-agora__botao:focus-visible {
  outline: 3px solid rgba(255, 255, 255, 0.6);
  outline-offset: 3px;
}

.comece-agora .comece-agora__nota {
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.85rem;
}

@media (min-width: 768px) {
  .comece-agora {
    padding-bottom: 5.5rem;
  }

  .comece-agora__cartao {
    padding: 5rem 3rem;
  }
}

@media (hover: none) {
  .comece-agora__botao:hover {
    transform: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .comece-agora__botao,
  .comece-agora__botao svg {
    transition: none !important;
  }
}
</style>
