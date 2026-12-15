<script setup lang="ts">
import buscaIcon from '@/assets/icons/busca.svg'
import usuarioIcon from '@/assets/icons/usuario.svg'
import mensagemIcon from '@/assets/icons/mensagem.svg'
import buscaImg from '@/assets/images/ilustracoes/busca.svg'
import perfisImg from '@/assets/images/ilustracoes/perfis.svg'
import conversaImg from '@/assets/images/ilustracoes/conversa.svg'

const passos = [
  {
    numero: '01',
    titulo: 'Busque o serviço',
    descricao: 'Encontre profissionais próximos informando o que você precisa.',
    icone: buscaIcon,
    imagem: buscaImg,
    imagemAlt: 'Pessoa procurando um serviço',
  },
  {
    numero: '02',
    titulo: 'Escolha o profissional',
    descricao: 'Veja as opções disponíveis, analise os perfis e escolha o profissional ideal.',
    icone: usuarioIcon,
    imagem: perfisImg,
    imagemAlt: 'Perfis de profissionais',
  },
  {
    numero: '03',
    titulo: 'Entre em contato',
    descricao: 'Fale diretamente pelo WhatsApp para combinar os detalhes do serviço.',
    icone: mensagemIcon,
    imagem: conversaImg,
    imagemAlt: 'Conversa pela internet',
  },
]
</script>

<template>
  <section id="como-funciona" class="como-funciona">
    <div class="como-funciona__conteudo">
      <header class="como-funciona__cabecalho reveal">
        <span class="como-funciona__eyebrow">Passo a passo</span>
        <h2>Como <span>funciona</span></h2>
        <p>Do primeiro clique ao serviço feito, em três passos.</p>
      </header>

      <ol class="passos">
        <li
          v-for="(passo, i) in passos"
          :key="passo.numero"
          class="passo reveal"
          :class="{ 'passo--invertido': i % 2 }"
        >
          <div class="passo__texto">
            <span class="passo__numero">{{ passo.numero }}</span>
            <div class="passo__titulo">
              <span class="passo__icone">
                <img :src="passo.icone" alt="" />
              </span>
              <h3>{{ passo.titulo }}</h3>
            </div>
            <p>{{ passo.descricao }}</p>
          </div>

          <span class="passo__marcador" aria-hidden="true"></span>

          <div class="passo__imagem">
            <img :src="passo.imagem" :alt="passo.imagemAlt" />
          </div>
        </li>
      </ol>
    </div>
  </section>
</template>

<style scoped>
.como-funciona {
  padding: 4rem 0;
  background: var(--color-neutral-light-white);
}

.como-funciona__conteudo {
  display: flex;
  flex-direction: column;
  gap: 3rem;
  width: min(90%, 64rem);
  margin: 0 auto;
}

.como-funciona__cabecalho {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.9rem;
  text-align: center;
}

.como-funciona__eyebrow {
  padding: 0.35rem 0.85rem;
  border-radius: 999px;
  background: color-mix(in srgb, var(--color-primary-lightest) 25%, white);
  color: var(--color-primary-medium);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.como-funciona__cabecalho h2 {
  margin: 0;
  color: var(--color-neutral-dark);
  font-size: clamp(1.75rem, 3.5vw, 2.5rem);
  font-weight: 700;
  line-height: 1.15;
  letter-spacing: -0.025em;
}

.como-funciona__cabecalho h2 span {
  color: var(--color-primary-medium);
}

.como-funciona__cabecalho p {
  margin: 0;
  color: var(--color-neutral-light);
  font-size: clamp(1rem, 1.4vw, 1.1rem);
}

.passos {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 2.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.passo {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.passo__texto {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.passo__numero {
  background: linear-gradient(
    135deg,
    var(--color-primary-medium) 0%,
    var(--color-secondary-medium) 100%
  );
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  font-size: 3.5rem;
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.04em;
}

.passo__titulo {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.passo__icone {
  display: flex;
  width: 2.75rem;
  height: 2.75rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: 0.8rem;
  background: var(--color-primary-medium);
  box-shadow: 0 0.6rem 1.2rem rgba(62, 58, 168, 0.28);
}

.passo__icone img {
  width: 1.3rem;
  height: 1.3rem;
}

.passo__titulo h3 {
  margin: 0;
  color: var(--color-neutral-dark);
  font-size: 1.35rem;
  font-weight: 700;
  letter-spacing: -0.015em;
}

.passo__texto p {
  max-width: 26rem;
  margin: 0;
  color: var(--color-neutral-light);
  font-size: 1rem;
  line-height: 1.6;
}

.passo__marcador {
  display: none;
}

.passo__imagem {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
  border: 1px solid var(--color-neutral-light-light);
  border-radius: 1.5rem;
  background:
    radial-gradient(circle at 80% 20%, rgba(93, 213, 173, 0.14) 0%, transparent 45%),
    var(--color-neutral-light-lightest);
  transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1);
}

.passo__imagem img {
  width: 100%;
  max-width: 18rem;
  height: 11rem;
  object-fit: contain;
}

.passo:hover .passo__imagem {
  transform: translateY(-4px);
}

@media (min-width: 768px) {
  .como-funciona {
    padding: 5.5rem 0;
  }

  .como-funciona__conteudo {
    gap: 4rem;
  }

  .passos {
    gap: 4rem;
  }

  .passos::before {
    content: '';
    position: absolute;
    top: 2rem;
    bottom: 2rem;
    left: 50%;
    width: 2px;
    background: linear-gradient(
      180deg,
      transparent 0%,
      var(--color-neutral-light-medium) 12%,
      var(--color-neutral-light-medium) 88%,
      transparent 100%
    );
    transform: translateX(-50%);
  }

  .passo {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 4rem minmax(0, 1fr);
    align-items: center;
    gap: 0;
  }

  .passo__marcador {
    position: relative;
    z-index: 1;
    display: block;
    justify-self: center;
    width: 1.1rem;
    height: 1.1rem;
    border: 3px solid var(--color-neutral-light-white);
    border-radius: 50%;
    background: var(--color-primary-medium);
    box-shadow: 0 0 0 4px color-mix(in srgb, var(--color-primary-lightest) 35%, white);
  }

  .passo--invertido .passo__texto {
    order: 3;
  }

  .passo--invertido .passo__marcador {
    order: 2;
  }

  .passo--invertido .passo__imagem {
    order: 1;
  }

  .passo__numero {
    font-size: 4.5rem;
  }

  .passo__imagem img {
    height: 13rem;
  }
}

@media (hover: none) {
  .passo:hover .passo__imagem {
    transform: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .passo__imagem {
    transition: none !important;
  }
}
</style>
