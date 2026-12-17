<script setup lang="ts">
import { RouterLink } from 'vue-router'
import type { ColunaRodape } from '@/types/navegacao'

defineProps<{
  colunas: ColunaRodape[]
}>()

function voltarAoTopo() {
  const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: 0, behavior: reduzir ? 'auto' : 'smooth' })
}
</script>

<template>
  <footer class="rodape" :style="{ '--rodape-colunas': colunas.length + 1 }">
    <div class="rodape__content">
      <section class="rodape__brand">
        <h2>Workinhoo</h2>
        <p>
          Conectando você a profissionais locais de confiança, com orçamento rápido e avaliações
          reais.
        </p>
      </section>

      <section v-for="coluna in colunas" :key="coluna.titulo" class="rodape__column">
        <h3>{{ coluna.titulo }}</h3>
        <ul>
          <li v-for="link in coluna.links" :key="link.rotulo">
            <RouterLink v-if="link.para" :to="link.para">{{ link.rotulo }}</RouterLink>
            <a v-else :href="link.href ?? '#'">{{ link.rotulo }}</a>
          </li>
        </ul>
      </section>

      <section class="rodape__column">
        <h3>Contato</h3>
        <ul>
          <li><a href="mailto:workinhoo@gmail.com">workinhoo@gmail.com</a></li>
        </ul>
      </section>
    </div>

    <div class="rodape__bottom">
      <p>© 2026 Workinhoo. Todos os direitos reservados.</p>
      <button type="button" class="rodape__topo" @click="voltarAoTopo">
        Voltar ao topo
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 19V5M6 11l6-6 6 6"
            stroke="currentColor"
            stroke-width="2.2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </button>
    </div>

    <p class="rodape__marca-d-agua" aria-hidden="true">Workinhoo</p>
  </footer>
</template>

<style scoped>
.rodape {
  width: 100%;
  padding: 4rem 0 0;
  background:
    radial-gradient(circle at top left, rgba(87, 81, 198, 0.12) 0%, transparent 28%),
    radial-gradient(circle at bottom right, rgba(121, 112, 255, 0.08) 0%, transparent 22%),
    linear-gradient(180deg, #18202c 0%, var(--color-neutral-darkest) 100%);
  color: var(--color-neutral-light-white);
  position: relative;
  overflow: hidden;
}

.rodape::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    rgba(255, 255, 255, 0.025) 0%,
    transparent 18%,
    transparent 82%,
    rgba(255, 255, 255, 0.025) 100%
  );
  pointer-events: none;
}

.rodape__content {
  position: relative;
  z-index: 1;
  width: min(90%, var(--largura-conteudo));
  margin: 0 auto;
  display: grid;
  grid-template-columns: minmax(14rem, 1.4fr) repeat(var(--rodape-colunas), auto);
  justify-content: space-between;
  align-items: start;
  column-gap: 3rem;
}

.rodape__brand,
.rodape__column {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.rodape__brand {
  gap: 0.75rem;
  max-width: 19rem;
}

.rodape__column {
  gap: 0.9rem;
}

.rodape__brand h2,
.rodape__column h3,
.rodape__brand p,
.rodape__column ul,
.rodape__column li,
.rodape__column a,
.rodape__bottom p {
  margin: 0;
}

.rodape__column h3 {
  white-space: nowrap;
}

.rodape .rodape__brand h2 {
  font-size: 1.6rem;
  font-weight: 700;
  letter-spacing: -0.03em;
}

.rodape__brand h2,
.rodape__column h3 {
  position: relative;
  font-size: 1.125rem;
  font-weight: 600;
  line-height: normal;
  letter-spacing: -0.01em;
}

.rodape__brand h2::after,
.rodape__column h3::after {
  content: '';
  display: block;
  width: 2.25rem;
  height: 0.16rem;
  margin-top: 0.65rem;
  border-radius: 999px;
  background: linear-gradient(90deg, #8c84ff 0%, #b2adff 100%);
  box-shadow: 0 0 18px rgba(140, 132, 255, 0.28);
}

.rodape__brand p {
  color: rgba(255, 255, 255, 0.76);
  font-size: 0.9375rem;
  font-weight: 400;
  line-height: 1.5rem;
  transition:
    color 0.25s ease,
    transform 0.25s ease;
}

.rodape__brand:hover p {
  color: rgba(255, 255, 255, 0.9);
}

.rodape__column ul {
  list-style: none;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.875rem;
}

.rodape__column li {
  width: fit-content;
}

.rodape__column a {
  position: relative;
  display: inline-flex;
  align-items: center;
  color: rgba(255, 255, 255, 0.88);
  text-decoration: none;
  font-size: 0.9375rem;
  font-weight: 500;
  line-height: normal;
  transition:
    color 0.24s ease,
    transform 0.24s cubic-bezier(0.16, 1, 0.3, 1),
    opacity 0.24s ease;
}

.rodape__column a::after {
  content: '';
  position: absolute;
  left: 0;
  bottom: -0.22rem;
  width: 100%;
  height: 0.1rem;
  border-radius: 999px;
  background: linear-gradient(90deg, #8c84ff 0%, #c6c2ff 100%);
  transform: scaleX(0);
  transform-origin: left center;
  transition: transform 0.28s cubic-bezier(0.16, 1, 0.3, 1);
}

.rodape__column a:hover {
  color: var(--color-neutral-light-white);
  transform: translateX(4px);
}

.rodape__column a:hover::after {
  transform: scaleX(1);
}

.rodape__column a:active {
  transform: translateX(2px) scale(0.98);
}

.rodape__bottom {
  position: relative;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  width: min(90%, var(--largura-conteudo));
  margin: 3.5rem auto 0;
  padding: 1.5rem 0 0;
  border-top: 1px solid rgba(255, 255, 255, 0.14);
}

.rodape__topo {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.55rem 0.95rem;
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.05);
  color: rgba(255, 255, 255, 0.85);
  font: inherit;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition:
    background 220ms ease,
    border-color 220ms ease,
    transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
}

.rodape__topo svg {
  width: 0.95rem;
  height: 0.95rem;
  transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
}

.rodape__topo:hover {
  border-color: rgba(255, 255, 255, 0.35);
  background: rgba(255, 255, 255, 0.1);
}

.rodape__topo:hover svg {
  transform: translateY(-0.15rem);
}

.rodape__topo:focus-visible {
  outline: 2px solid #b2adff;
  outline-offset: 3px;
}

.rodape__marca-d-agua {
  position: relative;
  z-index: 0;
  margin: 2rem 0 -0.18em;
  background: linear-gradient(180deg, rgba(178, 173, 255, 0.16) 0%, rgba(178, 173, 255, 0) 85%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  font-size: clamp(4rem, 17vw, 16rem);
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.05em;
  text-align: center;
  white-space: nowrap;
  user-select: none;
  pointer-events: none;
}

.rodape__bottom p {
  color: rgba(255, 255, 255, 0.72);
  font-size: 0.9375rem;
  font-weight: 400;
  line-height: 2rem;
  text-align: left;
  transition: color 0.25s ease;
}

.rodape__bottom:hover p {
  color: rgba(255, 255, 255, 0.88);
}

@media (max-width: 1024px) {
  .rodape {
    padding: 3rem 0 0;
  }

  .rodape__content {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    row-gap: 2.5rem;
    column-gap: 3rem;
  }

  .rodape__brand {
    max-width: 18.4375rem;
  }

  .rodape__bottom {
    margin-top: 3rem;
    padding: 1.5rem 0 0;
  }
}

@media (max-width: 768px) {
  .rodape {
    padding: 2.5rem 0 0;
  }

  .rodape__content {
    grid-template-columns: 1fr;
    gap: 2rem;
  }

  .rodape__bottom {
    margin-top: 2.5rem;
  }

  .rodape__bottom p {
    line-height: 1.8rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .rodape__column a,
  .rodape__column a::after,
  .rodape__brand p,
  .rodape__bottom p,
  .rodape__topo,
  .rodape__topo svg {
    transition: none;
  }
}
</style>
