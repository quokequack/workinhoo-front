<script setup lang="ts">
import { computed } from 'vue'
import type { Avaliacao } from '@/types/prestador'
import { estrelaCheia, iconeEstrela } from '@/utils/estrelas'
import { pluralizar } from '@/utils/formatos'

const props = defineProps<{ avaliacoes: Avaliacao[] }>()

const media = computed(() => {
  if (!props.avaliacoes.length) return 0
  return props.avaliacoes.reduce((soma, a) => soma + a.nota, 0) / props.avaliacoes.length
})

const barras = computed(() =>
  [5, 4, 3, 2, 1].map((nota) => {
    const total = props.avaliacoes.filter((a) => Math.round(a.nota) === nota).length
    return {
      nota,
      total,
      percentual: props.avaliacoes.length ? Math.round((total / props.avaliacoes.length) * 100) : 0,
    }
  }),
)

const tagsFrequentes = computed(() => {
  const contagem = new Map<string, number>()
  props.avaliacoes.forEach((a) =>
    a.tags?.forEach((t) => contagem.set(t, (contagem.get(t) ?? 0) + 1)),
  )
  return [...contagem.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5)
})
</script>

<template>
  <div class="resumo">
    <div class="resumo__nota">
      <strong>{{ media.toFixed(1) }}</strong>
      <div class="resumo__estrelas" aria-hidden="true">
        <img
          v-for="i in 5"
          :key="i"
          :src="iconeEstrela(media, i - 1)"
          alt=""
          width="22"
          height="22"
        />
      </div>
      <span>{{ pluralizar(avaliacoes.length, 'avaliação', 'avaliações') }}</span>
    </div>

    <div class="resumo__barras" aria-label="Distribuição das notas">
      <div v-for="barra in barras" :key="barra.nota" class="resumo__barra">
        <span>{{ barra.nota }}</span>
        <img :src="estrelaCheia" alt="" width="12" height="12" />
        <div class="resumo__trilho">
          <div class="resumo__preenchimento" :style="{ width: `${barra.percentual}%` }"></div>
        </div>
        <span class="resumo__total">{{ barra.total }}</span>
      </div>
    </div>

    <div v-if="tagsFrequentes.length" class="resumo__tags">
      <span class="resumo__tags-titulo">Mais citados</span>
      <div>
        <span v-for="[tag, total] in tagsFrequentes" :key="tag" class="resumo__tag">
          {{ tag }} <b>{{ total }}</b>
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.resumo {
  display: grid;
  gap: 1.5rem;
  padding: 1.5rem;
  border-radius: 1.1rem;
  background: var(--color-neutral-light-lightest);
}

.resumo__nota {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
}

.resumo__nota strong {
  font-size: 3rem;
  font-weight: 700;
  line-height: 1;
  color: var(--color-neutral-dark);
}

.resumo__nota span {
  font-size: 0.82rem;
  color: var(--color-neutral-lightest);
}

.resumo__estrelas {
  display: flex;
  gap: 0.15rem;
}

.resumo__barras {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.resumo__barra {
  display: grid;
  grid-template-columns: 0.8rem 0.9rem minmax(0, 1fr) 1.6rem;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.78rem;
  color: var(--color-neutral-medium);
}

.resumo__trilho {
  height: 0.5rem;
  border-radius: 999px;
  background: var(--color-neutral-light-light);
  overflow: hidden;
}

.resumo__preenchimento {
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, #fbbf24 0%, var(--color-warning-dark) 100%);
  transition: width 0.6s cubic-bezier(0.22, 1, 0.36, 1);
}

.resumo__total {
  text-align: right;
}

.resumo__tags {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.resumo__tags-titulo {
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--color-primary-light);
}

.resumo__tags div {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.resumo__tag {
  padding: 0.3rem 0.7rem;
  border-radius: 999px;
  background: var(--color-neutral-light-white);
  color: var(--color-neutral-dark);
  font-size: 0.78rem;
  font-weight: 500;
  box-shadow: 0 0.25rem 0.75rem rgba(22, 29, 39, 0.05);
}

.resumo__tag b {
  margin-left: 0.2rem;
  color: var(--color-primary-medium);
}

@media (min-width: 768px) {
  .resumo {
    grid-template-columns: 10rem minmax(0, 1fr) minmax(0, 1fr);
    align-items: center;
    padding: 1.75rem 2rem;
  }

  .resumo:not(:has(.resumo__tags)) {
    grid-template-columns: 10rem minmax(0, 1fr);
  }
}
</style>
