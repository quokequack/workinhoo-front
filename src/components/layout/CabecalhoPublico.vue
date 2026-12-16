<script setup lang="ts">
import { ref } from 'vue'
import BotaoMenu from '@/components/layout/BotaoMenu.vue'
import MenuLateral from '@/components/layout/MenuLateral.vue'
import type { ItemNavegacao } from '@/types/navegacao'

const navegacao: ItemNavegacao[] = [
  { rotulo: 'Sobre', para: { name: 'pagina-inicial', hash: '#sobre' } },
  { rotulo: 'Como funciona', para: { name: 'pagina-inicial', hash: '#como-funciona' } },
  { rotulo: 'Serviços', para: { name: 'pagina-inicial', hash: '#servicos' } },
  { rotulo: 'Ajuda', para: { name: 'ajuda' } },
]

const menuAberto = ref(false)
</script>

<template>
  <header class="cabecalho-publico">
    <RouterLink to="/" class="cabecalho-publico__marca">Workinhoo</RouterLink>

    <nav class="cabecalho-publico__nav">
      <ul>
        <li v-for="item in navegacao" :key="item.rotulo">
          <RouterLink v-if="item.para" :to="item.para">{{ item.rotulo }}</RouterLink>
        </li>
      </ul>
    </nav>

    <div class="cabecalho-publico__acoes">
      <RouterLink to="/entrar" class="cabecalho-publico__entrar">Entrar</RouterLink>
      <RouterLink to="/cadastrar" class="cabecalho-publico__cadastrar">Cadastrar</RouterLink>
    </div>

    <BotaoMenu :aberto="menuAberto" @click="menuAberto = !menuAberto" />
  </header>

  <MenuLateral
    :aberto="menuAberto"
    :itens="navegacao"
    inicio="/"
    lado="direita"
    @fechar="menuAberto = false"
  >
    <template #acoes>
      <RouterLink to="/entrar" class="btn-secundario" @click="menuAberto = false">
        Entrar
      </RouterLink>
      <RouterLink to="/cadastrar" class="btn-primario" @click="menuAberto = false">
        Cadastrar
      </RouterLink>
    </template>
  </MenuLateral>
</template>

<style scoped>
.cabecalho-publico {
  background-color: var(--color-neutral-light-white);
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  height: 5rem;
  padding: 0 1.25rem;
  box-shadow: 0px 4px 16px 0px #2a2a2a0d;
  margin-bottom: 1rem;
  position: fixed;
  top: 0;
  z-index: 100;
}

.cabecalho-publico__marca {
  color: var(--color-primary-medium);
  font-size: 1.2rem;
  font-weight: 700;
  line-height: 1;
  letter-spacing: -0.02em;
  white-space: nowrap;
  text-decoration: none;
}

.cabecalho-publico__nav {
  display: none;
}

.cabecalho-publico__nav a {
  position: relative;
  text-decoration: none;
}

.cabecalho-publico__nav a::after {
  content: '';
  position: absolute;
  bottom: -3px;
  left: 0;
  width: 0%;
  height: 2px;
  background-color: var(--color-primary-medium);
  border-radius: 2px;
  transition: width 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

.cabecalho-publico__nav a:hover::after {
  width: 100%;
}

.cabecalho-publico__acoes {
  display: none;
}

.cabecalho-publico__entrar {
  color: var(--color-neutral-dark);
  font-weight: 600;
  font-size: 0.9rem;
  position: relative;
  text-decoration: none;
}

.cabecalho-publico__entrar::after {
  content: '';
  position: absolute;
  bottom: -3px;
  left: 0;
  width: 0%;
  height: 2px;
  background-color: var(--color-primary-medium);
  border-radius: 2px;
  transition: width 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

.cabecalho-publico__entrar:hover::after {
  width: 100%;
}

.cabecalho-publico__cadastrar {
  background-color: var(--color-primary-medium);
  color: var(--color-neutral-light-lightest);
  padding: 0.5rem 1rem;
  border-radius: 24px;
  font-weight: 600;
  font-size: 0.9rem;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease,
    opacity 0.2s ease;
}

.cabecalho-publico__cadastrar:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(88, 60, 196, 0.35);
  opacity: 0.92;
}

@media (min-width: 768px) {
  .cabecalho-publico {
    width: min(90%, var(--largura-conteudo));
    height: 6rem;
    padding: 0 1.5rem;
    border-bottom-left-radius: 24px;
    border-bottom-right-radius: 24px;
    margin: 0 auto;
    position: relative;
  }

  .cabecalho-publico__marca {
    font-size: 2rem;
  }

  .cabecalho-publico__nav {
    display: block;
  }

  .cabecalho-publico__nav ul {
    display: flex;
    align-items: center;
    gap: 1.5rem;
    list-style: none;
    padding: 0;
  }

  .cabecalho-publico__nav a {
    color: var(--color-neutral-dark);
    font-weight: 600;
    font-size: 0.95rem;
  }

  .cabecalho-publico__acoes {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .cabecalho-publico__entrar {
    font-size: 0.95rem;
  }

  .cabecalho-publico__cadastrar {
    padding: 0.65rem 1.25rem;
    font-size: 0.95rem;
  }
}

@media (min-width: 1280px) {
  .cabecalho-publico {
    height: 6.5rem;
    padding: 0 1.75rem;
  }

  .cabecalho-publico__nav ul {
    gap: 2rem;
  }

  .cabecalho-publico__nav a {
    font-size: 1rem;
  }

  .cabecalho-publico__acoes {
    gap: 1.25rem;
  }

  .cabecalho-publico__entrar {
    font-size: 1rem;
  }

  .cabecalho-publico__cadastrar {
    padding: 0.75rem 1.25rem;
    font-size: 1rem;
  }
}
</style>
