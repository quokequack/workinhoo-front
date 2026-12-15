<script setup lang="ts">
import checkBrancoIcon from '@/assets/icons/check-branco.svg'

defineProps<{
  titulo: string
  subtitulo?: string
  imagem: string
  imagemAlt: string
  btnLabel: string
  btnTo: string
  btnIcone?: string
  btnAnimate?: boolean
  headerTexto: string
  linkLabel: string
  linkTo: string
  lista?: string[]
}>()
</script>

<template>
  <aside class="sidebar">
    <span class="sidebar-brilho sidebar-brilho--um" aria-hidden="true"></span>
    <span class="sidebar-brilho sidebar-brilho--dois" aria-hidden="true"></span>
    <span class="sidebar-grade" aria-hidden="true"></span>

    <header class="sidebar-cabecalho">
      <router-link :to="btnTo" class="btn-acao" :class="{ 'btn-acao--animate': btnAnimate }">
        <img v-if="btnIcone" :src="btnIcone" :alt="`Ícone ${btnLabel}`" width="12" height="12" />
        {{ btnLabel }}
      </router-link>

      <p class="sidebar-login">
        {{ headerTexto }}
        <router-link :to="linkTo" class="link-acao">
          {{ linkLabel }}
        </router-link>
      </p>
    </header>

    <div class="sidebar-corpo">
      <div class="sidebar-texto">
        <span class="sidebar-marca">Workinhoo</span>
        <h2 class="sidebar-titulo">
          <slot name="titulo">
            {{ titulo }}
          </slot>
        </h2>
        <p v-if="subtitulo" class="sidebar-subtitulo">
          {{ subtitulo }}
        </p>
      </div>

      <div class="sidebar-imagem">
        <img :src="imagem" :alt="imagemAlt" />
      </div>

      <ul v-if="lista && lista.length" class="sidebar-lista">
        <li v-for="(item, index) in lista" :key="index">
          <span class="sidebar-lista__check">
            <img :src="checkBrancoIcon" alt="" width="12" height="12" />
          </span>
          {{ item }}
        </li>
      </ul>
    </div>
  </aside>
</template>

<style scoped>
.sidebar {
  display: none;
}

@media (min-width: 768px) {
  .sidebar {
    display: flex;
    flex-direction: column;
    width: 360px;
    min-width: 320px;
    background:
      radial-gradient(circle at 85% 10%, rgba(166, 164, 223, 0.3) 0%, transparent 40%),
      linear-gradient(160deg, rgba(30, 29, 82, 1) 0%, var(--color-primary-dark) 55%, #4d47c3 100%);
    padding: 1.75rem 2rem 2.5rem;
    isolation: isolate;
    position: sticky;
    top: 0;
    height: 100dvh;
    overflow: hidden;
    flex-shrink: 0;
  }
}

@media (min-width: 1536px) {
  .sidebar {
    width: 420px;
    padding: 2rem 2.5rem 3rem;
  }
}

.sidebar-brilho {
  position: absolute;
  z-index: -1;
  border-radius: 50%;
  filter: blur(50px);
  pointer-events: none;
}

.sidebar-brilho--um {
  top: 30%;
  left: -8rem;
  width: 18rem;
  height: 18rem;
  background: rgba(107, 104, 202, 0.5);
}

.sidebar-brilho--dois {
  right: -8rem;
  bottom: -6rem;
  width: 20rem;
  height: 20rem;
  background: rgba(93, 213, 173, 0.22);
}

.sidebar-grade {
  position: absolute;
  inset: 0;
  z-index: -1;
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px);
  background-size: 2.5rem 2.5rem;
  mask-image: radial-gradient(ellipse at 50% 55%, black 0%, transparent 70%);
  pointer-events: none;
}

.sidebar-marca {
  margin-bottom: 0.75rem;
  color: rgba(255, 255, 255, 0.55);
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.sidebar-cabecalho {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  flex-shrink: 0;
}

.btn-acao {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  border: 2px solid rgba(255, 255, 255, 0.85);
  color: white;
  padding: 0.28rem 0.9rem;
  border-radius: 8px;
  font-size: 0.78rem;
  font-weight: 600;
  text-decoration: none;
  white-space: nowrap;
  width: fit-content;
  transition:
    background 0.25s ease,
    border-color 0.25s ease;
}

.btn-acao:hover {
  background: rgba(255, 255, 255, 0.18);
  border-color: white;
}

.btn-acao--animate {
  transition:
    background 0.25s ease,
    transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1),
    border-color 0.25s ease;
}

.btn-acao--animate:hover {
  transform: translateY(-2px);
}

.btn-acao--animate:active {
  transform: translateY(0);
}

.sidebar-login {
  color: rgba(255, 255, 255, 0.8);
  font-size: 0.78rem;
  white-space: nowrap;
}

.link-acao {
  color: white;
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 2px;
  transition: opacity 0.2s;
}

.link-acao:hover {
  opacity: 0.8;
}

.sidebar-corpo {
  display: flex;
  flex-direction: column;
  flex: 1;
  justify-content: center;
  gap: 4rem;
}

.sidebar-texto {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.sidebar-titulo {
  color: white;
  font-size: 1.65rem;
  font-weight: 500;
  line-height: 1.3;
  letter-spacing: -0.02em;
}

.sidebar-titulo :deep(strong) {
  font-weight: 700;
}

.sidebar-subtitulo {
  color: rgba(255, 255, 255, 0.75);
  font-size: 0.88rem;
  font-weight: 400;
}

.sidebar-imagem {
  width: 100%;
  max-width: 260px;
  margin: 0 auto;
  padding: 1.5rem;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 1.5rem;
  background: rgba(255, 255, 255, 0.06);
  backdrop-filter: blur(6px);
  flex-shrink: 0;
}

.sidebar-imagem img {
  width: 100%;
  height: auto;
  display: block;
}

.sidebar-lista {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.sidebar-lista li {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  color: white;
  font-size: 0.85rem;
  font-weight: 500;
}

.sidebar-lista__check {
  display: flex;
  width: 1.4rem;
  height: 1.4rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: rgba(93, 213, 173, 0.25);
}
</style>
