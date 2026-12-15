<script setup lang="ts">
export interface SecaoDocumento {
  id: string
  titulo: string
  paragrafos: string[]
  itens?: string[]
}

defineProps<{ secoes: SecaoDocumento[]; atualizadoEm: string }>()
</script>

<template>
  <div class="documento">
    <nav class="documento__indice" aria-label="Índice">
      <span>Nesta página</span>
      <a v-for="(secao, i) in secoes" :key="secao.id" :href="`#${secao.id}`">
        {{ i + 1 }}. {{ secao.titulo }}
      </a>
    </nav>

    <article class="documento__texto">
      <p class="documento__data">Última atualização: {{ atualizadoEm }}</p>
      <section v-for="(secao, i) in secoes" :id="secao.id" :key="secao.id" class="documento__secao">
        <h2>{{ i + 1 }}. {{ secao.titulo }}</h2>
        <p v-for="(paragrafo, j) in secao.paragrafos" :key="j">{{ paragrafo }}</p>
        <ul v-if="secao.itens?.length">
          <li v-for="item in secao.itens" :key="item">{{ item }}</li>
        </ul>
      </section>
      <slot />
    </article>
  </div>
</template>

<style scoped>
.documento {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.documento__indice {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  padding: 1.25rem;
  border-radius: var(--raio-cartao);
  background: var(--color-neutral-light-lightest);
}

.documento__indice span {
  margin-bottom: 0.25rem;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-primary-light);
}

.documento__indice a {
  font-size: 0.85rem;
  color: var(--color-neutral-medium);
  text-decoration: none;
  transition:
    color 0.2s ease,
    transform 0.2s ease;
}

.documento__indice a:hover {
  color: var(--color-primary-medium);
  transform: translateX(3px);
}

.documento__texto {
  display: flex;
  flex-direction: column;
  gap: 2rem;
  padding: 1.75rem 1.25rem;
  border: 1px solid rgba(201, 211, 227, 0.6);
  border-radius: 1.25rem;
  background: var(--color-neutral-light-white);
}

.documento__data {
  font-size: 0.8rem;
  color: var(--color-neutral-lightest);
}

.documento__secao {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  scroll-margin-top: 10rem;
}

.documento__secao h2 {
  font-size: 1.15rem;
  font-weight: 600;
  color: var(--color-neutral-dark);
}

.documento__secao p,
.documento__secao li {
  font-size: 0.92rem;
  line-height: 1.75;
  color: var(--color-neutral-medium);
}

.documento__secao ul {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  padding-left: 1.25rem;
}

.documento__secao li::marker {
  color: var(--color-primary-medium);
}

@media (min-width: 1024px) {
  .documento {
    display: grid;
    grid-template-columns: 16rem minmax(0, 1fr);
    align-items: start;
    gap: 2rem;
  }

  .documento__indice {
    position: sticky;
    top: 1.5rem;
  }

  .documento__texto {
    padding: 2.5rem 3rem;
  }

  .documento__secao {
    scroll-margin-top: 1.5rem;
  }
}
</style>
