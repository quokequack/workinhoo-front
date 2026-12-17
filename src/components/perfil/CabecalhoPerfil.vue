<script setup lang="ts">
defineProps<{
  foto: string
  nome: string
  subtitulo: string
  estatisticas: { rotulo: string; valor: string; destaque?: boolean }[]
}>()
</script>

<template>
  <section class="cabecalho-perfil reveal">
    <div class="cabecalho-perfil__faixa">
      <div class="cabecalho-perfil__brilho cabecalho-perfil__brilho--um"></div>
      <div class="cabecalho-perfil__brilho cabecalho-perfil__brilho--dois"></div>
    </div>

    <div class="cabecalho-perfil__conteudo">
      <div class="cabecalho-perfil__identidade">
        <div class="cabecalho-perfil__foto">
          <img :src="foto" :alt="`Foto de ${nome}`" />
        </div>
        <div class="cabecalho-perfil__textos">
          <h1>{{ nome }}</h1>
          <p>{{ subtitulo }}</p>
          <div v-if="$slots.chips" class="cabecalho-perfil__chips">
            <slot name="chips" />
          </div>
        </div>
      </div>

      <div v-if="$slots.acoes" class="cabecalho-perfil__acoes">
        <slot name="acoes" />
      </div>
    </div>

    <dl v-if="estatisticas.length" class="cabecalho-perfil__numeros">
      <div
        v-for="estatistica in estatisticas"
        :key="estatistica.rotulo"
        :class="{ 'cabecalho-perfil__numero--destaque': estatistica.destaque }"
      >
        <dd>{{ estatistica.valor }}</dd>
        <dt>{{ estatistica.rotulo }}</dt>
      </div>
    </dl>
  </section>
</template>

<style scoped>
.cabecalho-perfil {
  position: relative;
  border: 1px solid rgba(201, 211, 227, 0.6);
  border-radius: 1.25rem;
  background: var(--color-neutral-light-white);
  overflow: hidden;
  box-shadow:
    0 0.25rem 1rem rgba(22, 29, 39, 0.05),
    0 1.5rem 3rem rgba(22, 29, 39, 0.06);
}

.cabecalho-perfil__faixa {
  position: relative;
  height: 7rem;
  background:
    radial-gradient(circle at 85% 20%, rgba(166, 164, 223, 0.32) 0%, transparent 40%),
    linear-gradient(120deg, rgba(30, 29, 82, 1) 0%, var(--color-primary-dark) 55%, #4d47c3 100%);
  overflow: hidden;
}

.cabecalho-perfil__brilho {
  position: absolute;
  border-radius: 999px;
  filter: blur(12px);
  opacity: 0.45;
  animation: flutuar-perfil 8s ease-in-out infinite;
}

.cabecalho-perfil__brilho--um {
  top: -2rem;
  left: 10%;
  width: 8rem;
  height: 8rem;
  background: rgba(255, 255, 255, 0.14);
}

.cabecalho-perfil__brilho--dois {
  right: -2rem;
  bottom: -4rem;
  width: 11rem;
  height: 11rem;
  background: rgba(166, 164, 223, 0.3);
  animation-delay: -2.4s;
}

.cabecalho-perfil__conteudo {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  padding: 0 1.25rem 1.5rem;
}

.cabecalho-perfil__identidade {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  margin-top: -3.25rem;
  text-align: center;
}

.cabecalho-perfil__foto {
  position: relative;
  z-index: 1;
  flex-shrink: 0;
  width: 6.5rem;
  height: 6.5rem;
  padding: 4px;
  border-radius: 50%;
  background: var(--color-neutral-light-white);
  box-shadow: 0 0.75rem 1.75rem rgba(22, 29, 39, 0.15);
}

.cabecalho-perfil__foto img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
}

.cabecalho-perfil__textos {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.2rem;
  min-width: 0;
}

.cabecalho-perfil__textos h1 {
  font-size: 1.45rem;
  font-weight: 600;
  line-height: 1.25;
  color: var(--color-neutral-dark);
}

.cabecalho-perfil__textos p {
  font-size: 0.88rem;
  color: var(--color-neutral-lightest);
}

.cabecalho-perfil__chips {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.4rem;
  margin-top: 0.45rem;
}

.cabecalho-perfil__acoes {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.6rem;
}

.cabecalho-perfil__acoes :slotted(.btn-primario),
.cabecalho-perfil__acoes :slotted(.btn-secundario) {
  flex: 1 1 11rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  white-space: nowrap;
  text-decoration: none;
}

.cabecalho-perfil__numeros {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  border-top: 1px solid var(--color-neutral-light-light);
  background: var(--color-neutral-light-lightest);
}

.cabecalho-perfil__numeros div {
  display: flex;
  flex-direction: column-reverse;
  align-items: center;
  gap: 0.1rem;
  padding: 1rem 0.5rem;
  text-align: center;
}

.cabecalho-perfil__numeros div + div {
  border-left: 1px solid var(--color-neutral-light-light);
}

.cabecalho-perfil__numeros div:nth-child(3) {
  border-left: none;
}

.cabecalho-perfil__numeros div:nth-child(n + 3) {
  border-top: 1px solid var(--color-neutral-light-light);
}

.cabecalho-perfil__numeros dd {
  font-size: 1.35rem;
  font-weight: 700;
  color: var(--color-neutral-dark);
}

.cabecalho-perfil__numero--destaque dd {
  color: var(--color-primary-medium);
}

.cabecalho-perfil__numeros dt {
  font-size: 0.74rem;
  color: var(--color-neutral-lightest);
}

@keyframes flutuar-perfil {
  0%,
  100% {
    transform: translate3d(0, 0, 0) scale(1);
  }

  50% {
    transform: translate3d(0, -0.5rem, 0) scale(1.03);
  }
}

@media (min-width: 768px) {
  .cabecalho-perfil__faixa {
    height: 8.5rem;
  }

  .cabecalho-perfil__conteudo {
    flex-direction: row;
    align-items: flex-end;
    justify-content: space-between;
    padding: 0 2rem 1.75rem;
  }

  .cabecalho-perfil__identidade {
    flex-direction: row;
    align-items: flex-start;
    gap: 1.25rem;
    margin-top: -3.75rem;
    text-align: left;
  }

  .cabecalho-perfil__foto {
    width: 8rem;
    height: 8rem;
  }

  .cabecalho-perfil__textos {
    align-items: flex-start;
    padding-top: 4.6rem;
  }

  .cabecalho-perfil__textos h1 {
    font-size: 1.75rem;
  }

  .cabecalho-perfil__chips {
    justify-content: flex-start;
  }

  .cabecalho-perfil__acoes {
    flex-shrink: 0;
    flex-wrap: nowrap;
    padding-bottom: 0.25rem;
  }

  .cabecalho-perfil__acoes :slotted(.btn-primario),
  .cabecalho-perfil__acoes :slotted(.btn-secundario) {
    flex: 0 0 auto;
    padding-inline: 1.25rem;
  }

  .cabecalho-perfil__numeros {
    grid-template-columns: none;
    grid-auto-columns: minmax(0, 1fr);
    grid-auto-flow: column;
  }

  .cabecalho-perfil__numeros div:nth-child(3) {
    border-left: 1px solid var(--color-neutral-light-light);
  }

  .cabecalho-perfil__numeros div:nth-child(n + 3) {
    border-top: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .cabecalho-perfil__brilho {
    animation: none;
  }
}
</style>
