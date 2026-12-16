<script setup lang="ts">
import ErroCarregamento from '@/components/comum/ErroCarregamento.vue'

import { onMounted, ref } from 'vue'
import SecaoInicio from '@/components/inicio/SecaoInicio.vue'
import CabecalhoSecao from '@/components/inicio/CabecalhoSecao.vue'
import CarrosselHorizontal from '@/components/comum/CarrosselHorizontal.vue'
import CartaoPrestador from '@/components/prestador/CartaoPrestador.vue'
import { listarDestaques } from '@/services/prestadores'
import { useAoAlterarDados } from '@/composables/useAoAlterarDados'
import type { PrestadorResumo } from '@/types/prestador'
import prestadoresVazioImg from '@/assets/images/ilustracoes/prestadores-vazio.webp'

const prestadores = ref<PrestadorResumo[]>([])
const erro = ref('')
const carregado = ref(false)

async function carregar() {
  erro.value = ''
  carregado.value = false
  try {
    prestadores.value = await listarDestaques()
  } catch {
    erro.value = 'Não foi possível carregar os destaques.'
  } finally {
    carregado.value = true
  }
}

onMounted(carregar)
useAoAlterarDados(carregar)
</script>

<template>
  <SecaoInicio>
    <CabecalhoSecao class="reveal" subtitulo="Baseado em avaliações e serviços concluídos">
      <template #titulo>Prestadores <em>em destaque</em></template>
    </CabecalhoSecao>

    <ErroCarregamento v-if="erro" :mensagem="erro" @tentar="carregar" />
    <div v-else-if="!carregado" class="destaques-esqueleto" aria-hidden="true">
      <span v-for="n in 4" :key="n"></span>
    </div>

    <template v-else-if="prestadores.length > 0">
      <CarrosselHorizontal
        class="reveal reveal--delay-1"
        rotulo="Prestadores em destaque"
        largura-item="17.5rem"
      >
        <CartaoPrestador
          v-for="prestador in prestadores"
          :key="prestador.id"
          :prestador="prestador"
        />
      </CarrosselHorizontal>

      <RouterLink
        :to="{ name: 'buscar', query: { ordem: 'nota' } }"
        class="ver-todos reveal reveal--delay-2"
      >
        Ver todos os profissionais
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M5 12h14M13 6l6 6-6 6"
            stroke="currentColor"
            stroke-width="2.2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </RouterLink>
    </template>

    <div v-else class="destaques-vazio reveal reveal--delay-1">
      <img :src="prestadoresVazioImg" alt="" class="destaques-vazio__img" />
      <h3>Ainda não temos prestadores em destaque</h3>
      <p>
        Estamos cadastrando novos profissionais na plataforma. Em breve você encontrará os melhores
        prestadores da sua região aqui.
      </p>
      <RouterLink :to="{ name: 'tornar-se-prestador' }" class="btn-primario">
        Quero ser prestador
      </RouterLink>
    </div>
  </SecaoInicio>
</template>

<style scoped>
.destaques-esqueleto {
  display: flex;
  gap: 1rem;
  overflow: hidden;
}

.destaques-esqueleto span {
  flex: 0 0 17.5rem;
  height: 22rem;
  border-radius: 0.9rem;
  background: linear-gradient(
    100deg,
    rgba(228, 233, 241, 0.6) 30%,
    rgba(245, 247, 250, 0.95) 50%,
    rgba(228, 233, 241, 0.6) 70%
  );
  background-size: 200% 100%;
  animation: carregando-destaques 1.4s ease-in-out infinite;
}

.ver-todos {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  align-self: center;
  gap: 0.5rem;
  padding: 0.65rem 1.25rem;
  border: 1px solid var(--color-primary-darkest);
  border-radius: var(--raio-botao, 0.75rem);
  color: var(--color-primary-darkest);
  font-size: 0.875rem;
  font-weight: 600;
  text-decoration: none;
  transition:
    transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
    background 220ms ease,
    color 220ms ease;
}

.ver-todos svg {
  transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
}

.ver-todos:hover {
  transform: translateY(-0.1rem);
  background: var(--color-primary-darkest);
  color: var(--color-neutral-light-white);
}

.ver-todos:hover svg {
  transform: translateX(0.2rem);
}

.destaques-vazio {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.9rem;
  padding: 1.5rem 1rem;
  text-align: center;
}

.destaques-vazio__img {
  width: min(14rem, 60%);
  height: auto;
}

.destaques-vazio h3 {
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--color-neutral-dark);
}

.destaques-vazio p {
  max-width: 30rem;
  font-size: 0.9rem;
  color: var(--color-neutral-medium);
}

.destaques-vazio .btn-primario {
  text-decoration: none;
}

@keyframes carregando-destaques {
  from {
    background-position: 100% 0;
  }

  to {
    background-position: -100% 0;
  }
}

@media (hover: none) {
  .ver-todos:hover {
    transform: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ver-todos,
  .ver-todos svg,
  .destaques-esqueleto span {
    animation: none;
    transition: none;
  }
}
</style>
