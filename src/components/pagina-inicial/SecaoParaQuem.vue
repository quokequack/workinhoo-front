<script setup lang="ts">
import usuarioIcon from '@/assets/icons/usuario.svg'
import ferramentasIcon from '@/assets/icons/ferramentas.svg'

const publicos = [
  {
    chave: 'contratante',
    icone: usuarioIcon,
    titulo: 'Para quem',
    destaque: 'precisa de serviços',
    texto: 'Encontre profissionais perto de você para te ajudar.',
    itens: [
      'Busque por serviço ou categoria',
      'Compare notas e avaliações',
      'Receba orçamentos sem custo',
    ],
    acao: 'Encontrar profissionais',
  },
  {
    chave: 'prestador',
    icone: ferramentasIcon,
    titulo: 'Para quem',
    destaque: 'oferece serviços',
    texto: 'Divulgue seu trabalho e alcance novos clientes.',
    itens: [
      'Monte um perfil com portfólio',
      'Receba pedidos da sua região',
      'Ganhe avaliações e destaque',
    ],
    acao: 'Divulgar meu trabalho',
  },
]
</script>

<template>
  <section class="para-quem">
    <div class="para-quem__conteudo">
      <header class="para-quem__cabecalho reveal">
        <span class="para-quem__eyebrow">Feito para os dois lados</span>
        <h2>Para quem é o <span>Workinhoo</span>?</h2>
      </header>

      <div class="para-quem__cards">
        <article
          v-for="(publico, indice) in publicos"
          :key="publico.chave"
          class="publico reveal"
          :class="[`publico--${publico.chave}`, `reveal--delay-${indice + 1}`]"
        >
          <div class="publico__icone">
            <img :src="publico.icone" alt="" />
          </div>

          <h3>
            {{ publico.titulo }} <strong>{{ publico.destaque }}</strong>
          </h3>
          <p>{{ publico.texto }}</p>

          <ul>
            <li v-for="item in publico.itens" :key="item">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M20 6L9 17l-5-5"
                  stroke="currentColor"
                  stroke-width="3"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
              {{ item }}
            </li>
          </ul>

          <RouterLink to="/cadastrar" class="publico__acao">
            {{ publico.acao }}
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
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.para-quem {
  padding: 4rem 0;
  background: var(--color-neutral-light-lightest);
}

.para-quem__conteudo {
  display: flex;
  flex-direction: column;
  gap: 2.5rem;
  width: min(90%, var(--largura-conteudo));
  margin: 0 auto;
}

.para-quem__cabecalho {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.9rem;
  text-align: center;
}

.para-quem__eyebrow {
  padding: 0.35rem 0.85rem;
  border-radius: 999px;
  background: color-mix(in srgb, var(--color-primary-lightest) 25%, white);
  color: var(--color-primary-medium);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.para-quem__cabecalho h2 {
  margin: 0;
  color: var(--color-neutral-dark);
  font-size: clamp(1.75rem, 3.5vw, 2.5rem);
  font-weight: 700;
  line-height: 1.15;
  letter-spacing: -0.025em;
}

.para-quem__cabecalho h2 span {
  color: var(--color-primary-medium);
}

.para-quem__cards {
  display: grid;
  gap: 1.25rem;
}

.publico {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1rem;
  padding: 2rem 1.75rem;
  border-radius: 1.5rem;
  overflow: hidden;
  isolation: isolate;
  transition:
    transform 0.35s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.35s ease;
}

.publico:hover {
  transform: translateY(-6px);
}

.publico--contratante {
  border: 1px solid var(--color-neutral-light-light);
  background: var(--color-neutral-light-white);
  color: var(--color-neutral-dark);
  box-shadow: 0 1rem 2.5rem rgba(22, 29, 39, 0.06);
}

.publico--contratante:hover {
  box-shadow: 0 1.5rem 3rem rgba(22, 29, 39, 0.1);
}

.publico--prestador {
  background:
    radial-gradient(circle at 90% 10%, rgba(166, 164, 223, 0.35) 0%, transparent 45%),
    linear-gradient(135deg, rgba(30, 29, 82, 1) 0%, var(--color-primary-dark) 60%, #4d47c3 100%);
  color: var(--color-neutral-light-white);
  box-shadow: 0 1.5rem 3rem rgba(39, 37, 106, 0.28);
}

.publico__icone {
  display: flex;
  width: 3.75rem;
  height: 3.75rem;
  align-items: center;
  justify-content: center;
  border-radius: 1.1rem;
  background: var(--color-primary-medium);
  box-shadow: 0 0.75rem 1.5rem rgba(62, 58, 168, 0.3);
}

.publico--prestador .publico__icone {
  background: var(--color-secondary-medium);
  box-shadow: 0 0.75rem 1.5rem rgba(10, 9, 40, 0.35);
}

.publico__icone img {
  width: 1.8rem;
  height: 1.8rem;
}

.publico h3 {
  margin: 0.25rem 0 0;
  font-size: 1.5rem;
  font-weight: 500;
  line-height: 1.2;
  letter-spacing: -0.015em;
}

.publico h3 strong {
  font-weight: 700;
}

.publico--contratante h3 strong {
  color: var(--color-primary-medium);
}

.publico--prestador h3 strong {
  color: var(--color-secondary-lightest);
}

.publico p {
  margin: 0;
  color: var(--color-neutral-light);
  font-size: 1rem;
  line-height: 1.5;
}

.publico--prestador p {
  color: rgba(255, 255, 255, 0.75);
}

.publico ul {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  margin: 0.25rem 0 0.5rem;
  padding: 0;
  list-style: none;
}

.publico li {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  font-size: 0.92rem;
  font-weight: 500;
}

.publico li svg {
  width: 0.8rem;
  height: 0.8rem;
  flex-shrink: 0;
  padding: 0.25rem;
  border-radius: 50%;
  box-sizing: content-box;
}

.publico--contratante li svg {
  background: color-mix(in srgb, var(--color-primary-lightest) 30%, white);
  color: var(--color-primary-medium);
}

.publico--prestador li svg {
  background: rgba(93, 213, 173, 0.2);
  color: var(--color-secondary-light);
}

.publico__acao {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  margin-top: auto;
  padding: 0.85rem 1.35rem;
  border-radius: var(--raio-botao);
  font-size: 0.95rem;
  font-weight: 700;
  text-decoration: none;
  transition:
    transform 240ms cubic-bezier(0.22, 1, 0.36, 1),
    background 220ms ease;
}

.publico__acao svg {
  width: 1rem;
  height: 1rem;
  transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
}

.publico__acao:hover svg {
  transform: translateX(4px);
}

.publico--contratante .publico__acao {
  background: var(--color-primary-medium);
  color: var(--color-neutral-light-white);
  box-shadow: 0 0.75rem 1.5rem rgba(62, 58, 168, 0.25);
}

.publico--contratante .publico__acao:hover {
  background: var(--color-primary-dark);
}

.publico--prestador .publico__acao {
  background: var(--color-neutral-light-white);
  color: var(--color-primary-darkest);
  box-shadow: 0 0.75rem 1.5rem rgba(10, 9, 40, 0.3);
}

.publico__acao:focus-visible {
  outline: none;
  box-shadow: var(--anel-foco);
}

@media (min-width: 768px) {
  .para-quem {
    padding: 5.5rem 0;
  }

  .para-quem__conteudo {
    gap: 3rem;
  }

  .para-quem__cards {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.5rem;
  }

  .publico {
    padding: 2.5rem;
  }

  .publico h3 {
    font-size: 1.75rem;
  }
}

@media (hover: none) {
  .publico:hover {
    transform: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .publico,
  .publico__acao,
  .publico__acao svg {
    transition: none !important;
  }
}
</style>
