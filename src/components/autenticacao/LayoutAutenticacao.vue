<script setup lang="ts">
import PainelLateral from '@/components/autenticacao/PainelLateral.vue'
import voltarIcon from '@/assets/icons/voltar.svg'

const props = defineProps<{
  titulo: string
  subtitulo?: string
  imagem: string
  imagemAlt: string
  lista?: string[]
  botaoRotulo: string
  botaoPara: string
  botaoVoltar?: boolean
  convite: string
  linkRotulo: string
  linkPara: string
  slogan: string
}>()
</script>

<template>
  <div class="autenticacao">
    <PainelLateral
      :titulo="props.titulo"
      :subtitulo="props.subtitulo"
      :imagem="props.imagem"
      :imagem-alt="props.imagemAlt"
      :lista="props.lista"
      :btn-label="props.botaoRotulo"
      :btn-to="props.botaoPara"
      :btn-icone="props.botaoVoltar ? voltarIcon : undefined"
      :btn-animate="props.botaoVoltar"
      :header-texto="props.convite"
      :link-label="props.linkRotulo"
      :link-to="props.linkPara"
    >
      <template v-if="$slots.titulo" #titulo>
        <slot name="titulo" />
      </template>
    </PainelLateral>

    <main class="autenticacao__principal">
      <div class="banner-mobile">
        <div class="banner-mobile__topo">
          <RouterLink :to="props.botaoPara" class="banner-mobile__botao">
            <svg v-if="props.botaoVoltar" width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path
                d="M19 12H5M5 12l7 7M5 12l7-7"
                stroke="currentColor"
                stroke-width="2.2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
            {{ props.botaoRotulo }}
          </RouterLink>
          <p class="banner-mobile__convite">
            {{ props.convite }}
            <RouterLink :to="props.linkPara" class="banner-mobile__link">
              {{ props.linkRotulo }}
            </RouterLink>
          </p>
        </div>

        <div class="banner-mobile__conteudo">
          <span class="banner-mobile__logo">Workinhoo</span>
          <p class="banner-mobile__slogan">{{ props.slogan }}</p>
        </div>

        <div class="banner-mobile__onda" />
      </div>

      <div class="autenticacao__conteudo">
        <slot />
      </div>
    </main>
  </div>
</template>

<style scoped>
.autenticacao {
  display: flex;
  min-height: 100dvh;
  background-color: var(--color-primary-medium);
}

.autenticacao__principal {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 100dvh;
  overflow-y: auto;
  background: var(--color-neutral-light-white);
}

.autenticacao__conteudo {
  position: relative;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.banner-mobile {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 1.25rem 1.25rem 2.75rem;
  overflow: hidden;
  background: var(--color-primary-medium);
}

.banner-mobile::before,
.banner-mobile::after {
  content: '';
  position: absolute;
  border-radius: 50%;
  pointer-events: none;
}

.banner-mobile::before {
  top: -50px;
  right: -40px;
  width: 170px;
  height: 170px;
  background: rgba(255, 255, 255, 0.06);
}

.banner-mobile::after {
  bottom: 10px;
  left: -35px;
  width: 130px;
  height: 130px;
  background: rgba(255, 255, 255, 0.05);
}

.banner-mobile__topo {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.35rem;
}

.banner-mobile__botao {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.28rem 0.8rem;
  border: 1.5px solid rgba(255, 255, 255, 0.5);
  border-radius: var(--raio-sm);
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--color-neutral-light-white);
  transition: background 0.2s ease;
}

.banner-mobile__botao:hover {
  background: rgba(255, 255, 255, 0.15);
}

.banner-mobile__convite {
  font-size: 0.76rem;
  color: rgba(255, 255, 255, 0.72);
}

.banner-mobile__link {
  font-weight: 700;
  color: var(--color-neutral-light-white);
  text-decoration: underline;
  text-underline-offset: 2px;
}

.banner-mobile__conteudo {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}

.banner-mobile__logo {
  font-size: 1.55rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: var(--color-neutral-light-white);
}

.banner-mobile__slogan {
  font-size: 0.82rem;
  font-weight: 500;
  line-height: 1.4;
  color: rgba(255, 255, 255, 0.75);
}

.banner-mobile__onda {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: 32px;
  background: var(--color-neutral-light-white);
  clip-path: ellipse(55% 100% at 50% 100%);
}

@media (min-width: 768px) {
  .banner-mobile {
    display: none;
  }

  .autenticacao__principal {
    position: relative;
    z-index: 1;
    margin-left: -24px;
    border-top-left-radius: 24px;
    border-bottom-left-radius: 24px;
  }
}
</style>
