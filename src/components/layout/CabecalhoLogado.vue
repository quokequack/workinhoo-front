<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter, RouterLink, type RouteLocationRaw } from 'vue-router'
import BotaoMenu from '@/components/layout/BotaoMenu.vue'
import MenuLateral from '@/components/layout/MenuLateral.vue'
import SinoNotificacoes from '@/components/layout/SinoNotificacoes.vue'
import { fotoOuAvatar } from '@/utils/avatar'
import { useAuthStore } from '@/stores/auth'
import { useNavegacaoLogada } from '@/composables/useNavegacaoLogada'
import searchIcon from '@/assets/icons/busca.svg'
import menuIcon from '@/assets/icons/seta-menu.svg'
import menuUserIcon from '@/assets/icons/menu-perfil.svg'
import menuCheckIcon from '@/assets/icons/menu-solicitacoes.svg'
import menuToolsIcon from '@/assets/icons/menu-servicos.svg'
import menuLogoutIcon from '@/assets/icons/menu-sair.svg'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const navegacao = useNavegacaoLogada()

function itemAtivo(para: RouteLocationRaw) {
  if (typeof para === 'string' || !('name' in para)) return false
  if (para.name !== route.name) return false
  const aba = (para.query as Record<string, string> | undefined)?.aba
  return (route.query.aba ?? undefined) === aba
}

const fotoUsuario = computed(() =>
  fotoOuAvatar(authStore.user?.foto, authStore.user?.nome ?? 'Usuário'),
)

const menuMobileAberto = ref(false)
const menuPerfilAberto = ref(false)
const termoBusca = ref(typeof route.query.q === 'string' ? route.query.q : '')
const menuPerfil = ref<HTMLElement | null>(null)

function toggleMenuMobile() {
  menuMobileAberto.value = !menuMobileAberto.value
  menuPerfilAberto.value = false
}

function fecharMenuMobile() {
  menuMobileAberto.value = false
}

function toggleMenuPerfil() {
  menuPerfilAberto.value = !menuPerfilAberto.value
  menuMobileAberto.value = false
}

function fecharTudo() {
  menuMobileAberto.value = false
  menuPerfilAberto.value = false
}

function aoClicarFora(evento: MouseEvent) {
  if (menuPerfilAberto.value && !menuPerfil.value?.contains(evento.target as Node)) {
    menuPerfilAberto.value = false
  }
}

function aoPressionarTecla(evento: KeyboardEvent) {
  if (evento.key === 'Escape') menuPerfilAberto.value = false
}

onMounted(() => {
  document.addEventListener('mousedown', aoClicarFora)
  window.addEventListener('keydown', aoPressionarTecla)
})

onBeforeUnmount(() => {
  document.removeEventListener('mousedown', aoClicarFora)
  window.removeEventListener('keydown', aoPressionarTecla)
})

watch(
  () => route.query.q,
  (q) => {
    if (route.name === 'buscar') termoBusca.value = typeof q === 'string' ? q : ''
  },
)

function buscar() {
  fecharTudo()
  const q = termoBusca.value.trim()
  router.push({ name: 'buscar', query: q ? { q } : {} })
}

async function sair() {
  try {
    await authStore.logout()
  } finally {
    fecharTudo()
    router.push({ name: 'pagina-inicial' })
  }
}
</script>

<template>
  <header class="cabecalho-logado">
    <div class="cabecalho-logado__conteudo">
      <div class="cabecalho-logado__topo">
        <div class="cabecalho-logado__marca-grupo">
          <BotaoMenu :aberto="menuMobileAberto" @click="toggleMenuMobile" />

          <RouterLink to="/inicio" class="cabecalho-logado__marca" @click="fecharTudo">
            Workinhoo
          </RouterLink>
        </div>

        <nav class="cabecalho-logado__nav">
          <RouterLink
            v-for="item in navegacao"
            :key="item.rotulo"
            :to="item.para"
            :class="{ 'cabecalho-logado__nav-ativo': itemAtivo(item.para) }"
          >
            {{ item.rotulo }}
          </RouterLink>
        </nav>

        <div class="cabecalho-logado__acoes">
          <form class="busca busca--desktop" @submit.prevent="buscar">
            <input
              v-model="termoBusca"
              type="text"
              placeholder="Qual serviço você procura?"
              aria-label="Buscar serviços"
            />
            <button type="submit" aria-label="Buscar">
              <img :src="searchIcon" alt="" />
            </button>
          </form>
        </div>

        <div class="cabecalho-logado__usuario">
          <SinoNotificacoes />

          <div ref="menuPerfil" class="menu-perfil">
            <button
              class="menu-perfil__gatilho"
              :class="{ 'menu-perfil__gatilho--ativo': menuPerfilAberto }"
              type="button"
              aria-label="Abrir menu do usuário"
              @click="toggleMenuPerfil"
            >
              <span class="menu-perfil__avatar">
                <img :src="fotoUsuario" alt="" />
              </span>

              <span
                class="menu-perfil__seta"
                :class="{ 'menu-perfil__seta--ativa': menuPerfilAberto }"
              >
                <img :src="menuIcon" alt="" />
              </span>
            </button>

            <Transition name="menu-perfil-transicao" appear>
              <div v-if="menuPerfilAberto" class="menu-perfil__painel">
                <div class="menu-perfil__cabecalho">
                  <img :src="fotoUsuario" alt="" class="menu-perfil__foto" />
                  <div>
                    <strong>{{ authStore.user?.nome }}</strong>
                    <span>{{
                      authStore.isPrestador ? 'Prestador de serviços' : 'Contratante'
                    }}</span>
                  </div>
                </div>

                <RouterLink :to="{ name: 'perfil' }" class="menu-perfil__item" @click="fecharTudo">
                  <img :src="menuUserIcon" alt="" class="menu-perfil__icone" />
                  <span>{{
                    authStore.isPrestador ? 'Meu perfil profissional' : 'Meu perfil'
                  }}</span>
                </RouterLink>

                <RouterLink
                  v-if="authStore.isPrestador && authStore.user?.prestador_id"
                  :to="{ name: 'prestador-sobre', params: { id: authStore.user.prestador_id } }"
                  class="menu-perfil__item"
                  @click="fecharTudo"
                >
                  <svg
                    class="menu-perfil__icone"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                    <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2" />
                  </svg>
                  <span>Ver perfil público</span>
                </RouterLink>

                <RouterLink
                  :to="{ name: 'solicitacoes' }"
                  class="menu-perfil__item"
                  @click="fecharTudo"
                >
                  <img :src="menuCheckIcon" alt="" class="menu-perfil__icone" />
                  <span>Minhas solicitações</span>
                </RouterLink>

                <RouterLink
                  v-if="!authStore.isPrestador"
                  :to="{ name: 'tornar-se-prestador' }"
                  class="menu-perfil__item"
                  @click="fecharTudo"
                >
                  <img :src="menuToolsIcon" alt="" class="menu-perfil__icone" />
                  <span>Tornar-se prestador</span>
                </RouterLink>

                <RouterLink
                  :to="{ name: 'configuracoes' }"
                  class="menu-perfil__item"
                  @click="fecharTudo"
                >
                  <svg
                    class="menu-perfil__icone"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2" />
                    <path
                      d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 11-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 110-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 114 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 110 4h-.09a1.65 1.65 0 00-1.51 1z"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                  <span>Configurações</span>
                </RouterLink>

                <hr class="menu-perfil__divisor" />

                <a
                  href="#"
                  class="menu-perfil__item menu-perfil__item--perigo"
                  @click.prevent="sair"
                >
                  <img :src="menuLogoutIcon" alt="" class="menu-perfil__icone" />
                  <span>Sair</span>
                </a>
              </div>
            </Transition>
          </div>
        </div>
      </div>

      <form class="busca busca--mobile" @submit.prevent="buscar">
        <input
          v-model="termoBusca"
          type="text"
          placeholder="Qual serviço você procura?"
          aria-label="Buscar serviços"
        />
        <button type="submit" aria-label="Buscar">
          <img :src="searchIcon" alt="" />
        </button>
      </form>
    </div>

    <MenuLateral
      :aberto="menuMobileAberto"
      :itens="navegacao"
      inicio="/inicio"
      @fechar="fecharMenuMobile"
    />
  </header>
</template>

<style scoped>
.cabecalho-logado {
  position: fixed;
  height: 9rem;
  top: 0;
  left: 0;
  right: 0;
  z-index: 120;
  background-color: var(--color-neutral-light-white);
  border-bottom: 1px solid rgba(168, 184, 214, 0.35);
  box-shadow: 0 2px 12px rgba(36, 45, 90, 0.07);
}

.cabecalho-logado__conteudo {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 0.625rem;
  width: 100%;
  padding: 0 1.25rem;
}

.cabecalho-logado__topo {
  display: flex;
  height: 4.25rem;
  padding: 0.875rem 0;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  gap: 0.75rem;
}

.cabecalho-logado__marca-grupo {
  display: flex;
  align-items: center;
  gap: 0.875rem;
  min-width: 0;
}

.cabecalho-logado__marca {
  display: inline-flex;
  align-items: center;
  color: var(--color-primary-medium);
  font-size: 1.2rem;
  font-weight: 700;
  line-height: 1;
  white-space: nowrap;
  letter-spacing: -0.02em;
  text-decoration: none;
  transition:
    transform 0.25s ease,
    opacity 0.25s ease;
}

.cabecalho-logado__marca:hover {
  transform: translateY(-1px);
  opacity: 0.92;
}

.cabecalho-logado__nav,
.cabecalho-logado__acoes {
  display: none;
}

.cabecalho-logado__usuario {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  margin-left: auto;
}

.menu-perfil {
  position: relative;
}

.menu-perfil__gatilho {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  min-height: 2.75rem;
  padding: 0.25rem 0.35rem 0.25rem 0.25rem;
  border: 1px solid rgba(168, 184, 214, 0.34);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(12px);
  box-shadow: 0 8px 22px rgba(36, 45, 90, 0.08);
  cursor: pointer;
  will-change: transform, box-shadow, border-color, background-color;
  transition:
    transform 220ms cubic-bezier(0.16, 1, 0.3, 1),
    box-shadow 260ms cubic-bezier(0.16, 1, 0.3, 1),
    border-color 220ms ease,
    background-color 220ms ease;
}

.menu-perfil__gatilho:hover {
  transform: translateY(-1px);
  border-color: rgba(62, 58, 168, 0.28);
  box-shadow: 0 12px 28px rgba(36, 45, 90, 0.12);
  background: rgba(255, 255, 255, 0.96);
}

.menu-perfil__gatilho:active {
  transform: scale(0.985);
}

.menu-perfil__gatilho--ativo {
  border-color: rgba(62, 58, 168, 0.34);
  box-shadow:
    0 10px 26px rgba(36, 45, 90, 0.12),
    0 0 0 4px rgba(62, 58, 168, 0.06);
  background: rgba(255, 255, 255, 0.98);
}

.menu-perfil__avatar {
  display: flex;
  width: 2rem;
  height: 2rem;
  justify-content: center;
  align-items: center;
  border-radius: 999px;
  background: linear-gradient(180deg, #ebf1f8 0%, #dbe4f1 100%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.8);
  flex-shrink: 0;
}

.menu-perfil__avatar img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
}

.menu-perfil__cabecalho {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 0.35rem;
  padding: 0.6rem 0.75rem 0.85rem;
  border-bottom: 1px solid var(--color-neutral-light-light);
}

.menu-perfil__cabecalho div {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.menu-perfil__cabecalho strong {
  overflow: hidden;
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--color-neutral-dark);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.menu-perfil__cabecalho span {
  font-size: 0.72rem;
  color: var(--color-neutral-lightest);
}

.menu-perfil__foto {
  flex-shrink: 0;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 50%;
  object-fit: cover;
  box-shadow: 0 0 0 2px var(--color-primary-lightest);
}

.menu-perfil__divisor {
  height: 1px;
  margin: 0.25rem 0.5rem;
  border: none;
  background: var(--color-neutral-light-light);
}

.menu-perfil__seta {
  display: flex;
  width: 1.75rem;
  height: 1.75rem;
  justify-content: center;
  align-items: center;
  border-radius: 999px;
  transition:
    transform 280ms cubic-bezier(0.16, 1, 0.3, 1),
    background-color 220ms ease;
}

.menu-perfil__seta--ativa {
  transform: rotate(180deg);
}

.menu-perfil__seta img {
  width: 0.9rem;
  height: 0.9rem;
}

.menu-perfil__painel {
  position: absolute;
  top: calc(100% + 0.75rem);
  right: 0;
  width: 16rem;
  padding: 0.5rem;
  border-radius: 1rem;
  border: 1px solid rgba(168, 184, 214, 0.2);
  background: rgba(255, 255, 255, 0.98);
  backdrop-filter: blur(16px);
  box-shadow:
    0 18px 38px rgba(24, 30, 61, 0.14),
    0 6px 14px rgba(62, 58, 168, 0.06);
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  z-index: 320;
  transform-origin: top right;
  will-change: transform, opacity;
}

.menu-perfil__item {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  min-height: 3rem;
  padding: 0.8rem 0.9rem;
  border-radius: 0.85rem;
  text-decoration: none;
  color: #3f516e;
  font-size: 0.94rem;
  font-weight: 500;
  transition:
    transform 180ms cubic-bezier(0.16, 1, 0.3, 1),
    background-color 180ms ease,
    color 180ms ease;
}

.menu-perfil__item:hover {
  background: linear-gradient(135deg, #f4f6ff 0%, #eef3fb 100%);
  color: #2f347d;
  transform: translateX(2px);
}

.menu-perfil__item:active {
  transform: scale(0.985);
}

.menu-perfil__item--perigo:hover {
  background: linear-gradient(135deg, #fff1f3 0%, #ffe8ec 100%);
  color: #b42347;
}

.menu-perfil__icone {
  width: 1rem;
  height: 1rem;
  flex-shrink: 0;
  opacity: 0.82;
  transition:
    opacity 180ms ease,
    transform 180ms ease;
}

.menu-perfil__item:hover .menu-perfil__icone {
  opacity: 1;
  transform: scale(1.05);
}

.busca {
  display: flex;
  align-items: center;
  overflow: hidden;
}

.busca--desktop {
  display: none;
}

.busca--mobile {
  width: 100%;
  height: 3.1rem;
  padding-left: 1.125rem;
  justify-content: space-between;
  align-items: center;
  align-self: stretch;
  border-radius: 1.5rem;
  border: 1px solid rgba(168, 184, 214, 0.45);
  background: linear-gradient(180deg, #f8fafd 0%, #f3f6fb 100%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.65);
  margin-bottom: 0.85rem;
  transition:
    border-color 0.25s ease,
    box-shadow 0.25s ease,
    transform 0.25s ease;
}

.busca--mobile:focus-within {
  border-color: rgba(62, 58, 168, 0.42);
  box-shadow: 0 0 0 4px rgba(62, 58, 168, 0.08);
}

.busca--mobile input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  color: var(--color-neutral-lightest);
  font-size: 0.95rem;
}

.busca--mobile input::placeholder {
  color: #9bacc6;
}

.busca--mobile button {
  display: flex;
  width: 3.35rem;
  height: 100%;
  padding: 0.75rem 1.25rem;
  justify-content: center;
  align-items: center;
  flex-shrink: 0;
  border: none;
  border-left: 1px solid rgba(168, 184, 214, 0.4);
  border-radius: 0 1.5rem 1.5rem 0;
  background: linear-gradient(135deg, #4d47c3 0%, var(--color-primary-medium) 100%);
  box-shadow: 0 8px 18px rgba(62, 58, 168, 0.24);
  cursor: pointer;
  transition:
    filter 0.25s ease,
    transform 0.2s ease,
    box-shadow 0.25s ease;
}

.busca--mobile button:hover {
  filter: brightness(1.04);
  box-shadow: 0 12px 22px rgba(62, 58, 168, 0.3);
}

.busca--mobile button:active {
  transform: scale(0.97);
}

.busca--mobile button img {
  width: 1.25rem;
  height: 1.25rem;
}

.menu-perfil-transicao-enter-active {
  transition:
    opacity 240ms cubic-bezier(0.16, 1, 0.3, 1),
    transform 240ms cubic-bezier(0.16, 1, 0.3, 1),
    filter 240ms ease;
}

.menu-perfil-transicao-leave-active {
  transition:
    opacity 180ms ease,
    transform 180ms ease,
    filter 180ms ease;
  pointer-events: none;
}

.menu-perfil-transicao-enter-from {
  opacity: 0;
  transform: translateY(-6px) scale(0.985);
  filter: blur(4px);
}

.menu-perfil-transicao-leave-to {
  opacity: 0;
  transform: translateY(-4px) scale(0.99);
  filter: blur(2px);
}

@media (min-width: 768px) {
  .cabecalho-logado {
    position: relative;
    height: auto;
    z-index: 120;
    background-color: var(--color-neutral-light-white);
    border: none;
    box-shadow: none;
  }

  .cabecalho-logado__conteudo {
    width: min(90%, var(--largura-conteudo));
    margin: 0 auto;
    padding: 1.4rem 0;
    gap: 0;
  }

  .cabecalho-logado__topo {
    height: auto;
    padding: 0;
    gap: 1.5rem;
  }

  .cabecalho-logado__marca-grupo {
    flex-shrink: 0;
  }

  .cabecalho-logado__marca {
    font-size: 2rem;
  }

  .busca--mobile {
    display: none;
  }

  .cabecalho-logado__nav {
    display: flex;
    width: auto;
    min-height: 1.5rem;
    align-items: center;
    gap: 1.5rem;
    margin-left: 1.5rem;
    margin-right: auto;
  }

  .cabecalho-logado__nav a {
    position: relative;
    color: var(--color-neutral-lightest);
    font-size: 0.98rem;
    font-weight: 500;
    text-decoration: none;
    transition:
      color 0.25s ease,
      transform 0.2s ease;
  }

  .cabecalho-logado__nav a::after {
    content: '';
    position: absolute;
    left: 0;
    bottom: -0.35rem;
    width: 0;
    height: 0.14rem;
    border-radius: 999px;
    background: linear-gradient(90deg, #4d47c3 0%, var(--color-primary-medium) 100%);
    transition: width 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  }

  .cabecalho-logado__nav a:hover {
    color: #2e378c;
  }

  .cabecalho-logado__nav a:hover::after {
    width: 100%;
  }

  .cabecalho-logado__acoes {
    display: flex;
    align-items: center;
    flex-shrink: 0;
  }

  .busca--desktop {
    display: flex;
    width: clamp(13rem, 24vw, 21rem);
    height: 2.9rem;
    padding-left: 1rem;
    align-items: center;
    gap: 1rem;
    border-radius: 1.5rem;
    border: 1px solid rgba(168, 184, 214, 0.45);
    background: linear-gradient(180deg, #f8fafd 0%, #f3f6fb 100%);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.65);
    transition:
      border-color 0.25s ease,
      box-shadow 0.25s ease,
      transform 0.25s ease;
  }

  .busca--desktop:focus-within {
    border-color: rgba(62, 58, 168, 0.42);
    box-shadow: 0 0 0 4px rgba(62, 58, 168, 0.08);
  }

  .busca--desktop input {
    flex: 1;
    min-width: 0;
    border: none;
    outline: none;
    background: transparent;
    color: var(--color-neutral-lightest);
    font-size: 0.95rem;
  }

  .busca--desktop input::placeholder {
    color: var(--color-neutral-lightest);
    opacity: 0.55;
  }

  .busca--desktop button {
    display: flex;
    width: 3.4rem;
    height: 100%;
    justify-content: center;
    align-items: center;
    border: none;
    border-left: 1px solid rgba(168, 184, 214, 0.4);
    border-radius: 0 1.5rem 1.5rem 0;
    background: linear-gradient(135deg, #4d47c3 0%, var(--color-primary-medium) 100%);
    flex-shrink: 0;
    cursor: pointer;
    box-shadow: 0 8px 18px rgba(62, 58, 168, 0.22);
    transition:
      filter 0.25s ease,
      transform 0.2s ease,
      box-shadow 0.25s ease;
  }

  .busca--desktop button:hover {
    filter: brightness(1.04);
    box-shadow: 0 12px 24px rgba(62, 58, 168, 0.3);
  }

  .busca--desktop button:active {
    transform: scale(0.97);
  }

  .busca--desktop button img {
    width: 1.35rem;
    height: 1.35rem;
  }

  .cabecalho-logado__usuario {
    margin-left: 1rem;
    flex-shrink: 0;
  }

  .menu-perfil__gatilho {
    min-height: 3rem;
    padding: 0.3rem 0.4rem 0.3rem 0.3rem;
  }

  .menu-perfil__avatar {
    width: 2.35rem;
    height: 2.35rem;
  }

  .cabecalho-logado__nav .cabecalho-logado__nav-ativo {
    color: var(--color-primary-medium);
    font-weight: 600;
  }

  .cabecalho-logado__nav .cabecalho-logado__nav-ativo::after {
    width: 100%;
  }
}

@media (min-width: 768px) and (max-width: 1099px) {
  .cabecalho-logado__nav {
    display: none;
  }

  .cabecalho-logado__marca-grupo .botao-menu {
    display: flex;
  }

  .cabecalho-logado__acoes {
    margin-left: auto;
  }
}

@media (min-width: 1100px) and (max-width: 1279px) {
  .cabecalho-logado__nav {
    gap: 1.1rem;
    margin-left: 0.5rem;
  }

  .cabecalho-logado__marca {
    font-size: 1.7rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .cabecalho-logado__marca,
  .menu-perfil__gatilho,
  .menu-perfil__seta,
  .menu-perfil__item,
  .busca--mobile,
  .busca--mobile button,
  .busca--desktop,
  .busca--desktop button,
  .menu-perfil-transicao-enter-active,
  .menu-perfil-transicao-leave-active {
    transition: none;
  }
}
</style>
