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
    <div class="como-funciona-title">
      <h2 class="como-funciona-titulo">Como funciona</h2>
    </div>

    <template v-for="(passo, i) in passos" :key="passo.numero">
      <div v-if="i > 0">
        <img src="@/assets/icons/seta-baixo-circulo.svg" alt="" class="como-funciona-seta" />
      </div>

      <div
        class="como-funciona-passo reveal"
        :class="i % 2 ? 'como-funciona-passo-invertido' : 'como-funciona-passo-normal'"
      >
        <div v-if="i % 2" class="como-funciona-imagem-wrapper">
          <img :src="passo.imagem" :alt="passo.imagemAlt" class="como-funciona-imagem" />
        </div>

        <div class="como-funciona-conteudo">
          <span class="como-funciona-numero">{{ passo.numero }}</span>
          <div class="como-funciona-cabecalho">
            <div class="como-funciona-icone-wrapper">
              <img :src="passo.icone" alt="" class="como-funciona-icone" />
            </div>
            <h3 class="como-funciona-subtitulo">{{ passo.titulo }}</h3>
          </div>
          <p class="como-funciona-descricao">{{ passo.descricao }}</p>
        </div>

        <div v-if="!(i % 2)" class="como-funciona-imagem-wrapper">
          <img :src="passo.imagem" :alt="passo.imagemAlt" class="como-funciona-imagem" />
        </div>
      </div>
    </template>

    <div class="banner reveal">
      <h2>É prestador de serviço?</h2>
      <p>
        <b>Cadastre-se</b> na plataforma e <b>divulgue seus serviços</b> para encontrar novos
        clientes e aumentar suas oportunidades de trabalho.
      </p>
      <div>
        <img src="@/assets/icons/aperto-de-mao.svg" alt="" />
      </div>
    </div>

    <img src="@/assets/icons/estrela-decorativa.svg" alt="" class="star-icon" />
  </section>
</template>

<style scoped>
.como-funciona {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2rem;
  background-color: #aebdd526;
}

.como-funciona-title {
  background-color: #a6b4ca;
  width: 100%;
  padding: 1.5rem 0;
}

.como-funciona-titulo {
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--color-neutral-light-white);
  text-align: center;
}

.como-funciona-passo {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
  width: min(90%, var(--largura-conteudo));
}

.como-funciona-passo-invertido {
  flex-direction: column-reverse;
}

.como-funciona-conteudo {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  width: 100%;
}

.como-funciona-numero {
  display: block;
  font-size: 3.5rem;
  font-weight: 800;
  color: var(--color-neutral-darkest);
  line-height: 1;
  margin: 0;
}

.como-funciona-cabecalho {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.como-funciona-icone-wrapper {
  width: 60px;
  height: 60px;
  background-color: var(--color-primary-medium);
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition:
    transform 0.3s cubic-bezier(0.16, 1, 0.3, 1),
    box-shadow 0.3s ease;
}

.como-funciona-icone-wrapper:hover {
  transform: scale(1.12) rotate(-5deg);
  box-shadow: 0 8px 24px rgba(88, 60, 196, 0.35);
}

.como-funciona-icone {
  width: 38px;
  height: 38px;
  filter: brightness(0) invert(1);
}

.como-funciona-subtitulo {
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--color-neutral-darkest);
  margin: 0;
}

.como-funciona-descricao {
  font-size: 1rem;
  color: var(--color-neutral-dark);
  line-height: 1.5;
  margin: 0;
}

.como-funciona-imagem-wrapper {
  width: 100%;
  background-color: var(--color-neutral-light-white);
  border-radius: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  box-shadow: 0px 0px 20px 2px #2db4871a;
  height: 14rem;
  padding: 1rem;
  transition:
    transform 0.35s cubic-bezier(0.16, 1, 0.3, 1),
    box-shadow 0.35s ease;
}

.como-funciona-imagem-wrapper:hover {
  transform: translateY(-5px);
  box-shadow: 0 20px 40px rgba(45, 180, 135, 0.18);
}

.como-funciona-imagem {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.como-funciona .banner {
  background-color: var(--color-primary-medium);
  width: min(90%, var(--largura-conteudo));
  border-radius: 24px;
  box-shadow: 0px 5px 20px 2px #8b8b8b1a;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2rem;
  padding: 2rem 1.5rem;
  margin: 2rem 0;
}

.como-funciona .banner h2 {
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--color-neutral-light-white);
  text-align: center;
}

.como-funciona .banner p {
  font-size: 1rem;
  font-weight: 400;
  width: 100%;
  margin: 0 auto;
  color: var(--color-neutral-light-white);
  text-align: center;
}

.como-funciona .banner div {
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: var(--color-neutral-light-white);
  border-radius: 100%;
  width: 8rem;
  height: 8rem;
  animation: pulse-suave 3s ease-in-out infinite;
}

.como-funciona .banner div img {
  width: 8rem;
  height: 8rem;
}

.star-icon {
  margin-bottom: -50px;
  animation: girar-lento 12s linear infinite;
  transform-origin: center;
}

.como-funciona-seta {
  animation: bounce-down 1.8s ease-in-out infinite;
}

@media (prefers-reduced-motion: reduce) {
  .star-icon,
  .como-funciona .banner div,
  .como-funciona > div > img {
    animation: none !important;
    transition: none !important;
  }
}

@media (min-width: 768px) {
  .como-funciona {
    gap: 3rem;
  }

  .como-funciona-title {
    padding: 1.75rem 0;
  }

  .como-funciona-titulo {
    font-size: 2rem;
  }

  .como-funciona-passo {
    flex-direction: row;
    justify-content: space-between;
    gap: 3rem;
    width: min(90%, var(--largura-conteudo));
  }

  .como-funciona-passo-invertido {
    flex-direction: row;
  }

  .como-funciona-numero {
    font-size: 4.5rem;
  }

  .como-funciona-icone-wrapper {
    width: 68px;
    height: 68px;
  }

  .como-funciona-icone {
    width: 44px;
    height: 44px;
  }

  .como-funciona-subtitulo {
    font-size: 1.25rem;
  }

  .como-funciona-descricao {
    font-size: 1.1rem;
  }

  .como-funciona-imagem-wrapper {
    height: 18rem;
    max-width: 28rem;
  }

  .como-funciona .banner {
    width: min(90%, var(--largura-conteudo));
    padding: 3rem;
    gap: 3rem;
    margin: 3rem 0;
  }

  .como-funciona .banner h2 {
    font-size: 2rem;
  }

  .como-funciona .banner p {
    font-size: 1.2rem;
    width: 85%;
  }

  .como-funciona .banner div {
    width: 9.5rem;
    height: 9.5rem;
  }

  .como-funciona .banner div img {
    width: 9.5rem;
    height: 9.5rem;
  }
}

@media (min-width: 1280px) {
  .como-funciona {
    gap: 3rem;
  }

  .como-funciona-titulo {
    font-size: 2rem;
  }

  .como-funciona-passo {
    gap: 3rem;
    max-width: 85%;
    width: auto;
  }

  .como-funciona-numero {
    font-size: 4.5rem;
  }

  .como-funciona-icone-wrapper {
    width: 70px;
    height: 70px;
    border-radius: 16px;
  }

  .como-funciona-icone {
    width: 44px;
    height: 44px;
  }

  .como-funciona-subtitulo {
    font-size: 1.25rem;
  }

  .como-funciona-descricao {
    font-size: 1.1rem;
  }

  .como-funciona-imagem-wrapper {
    height: 18rem;
    max-width: 30rem;
    padding: 1.25rem;
  }

  .como-funciona .banner {
    gap: 3rem;
    padding: 3rem;
    margin: 3rem 0;
  }

  .como-funciona .banner h2 {
    font-size: 2rem;
  }

  .como-funciona .banner p {
    font-size: 1.2rem;
    width: 80%;
  }

  .como-funciona .banner div {
    width: 9.5rem;
    height: 9.5rem;
  }

  .como-funciona .banner div img {
    width: 9.5rem;
    height: 9.5rem;
  }
}

@keyframes pulse-suave {
  0%,
  100% {
    transform: scale(1);
  }

  50% {
    transform: scale(1.06);
  }
}

@keyframes girar-lento {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}

@keyframes bounce-down {
  0%,
  100% {
    transform: translateY(0);
  }

  50% {
    transform: translateY(6px);
  }
}
</style>
