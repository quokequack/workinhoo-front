<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter, type RouteLocationRaw } from 'vue-router'
import LayoutAdaptavel from '@/components/layout/LayoutAdaptavel.vue'
import { useAuthStore } from '@/stores/auth'

interface Atalho {
  titulo: string
  texto: string
  para: RouteLocationRaw
  icone: 'busca' | 'grade' | 'lista' | 'ajuda' | 'casa' | 'entrar' | 'conta'
}

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const termo = ref('')
const inicio = computed(() => ({ name: authStore.isAuthenticated ? 'inicio' : 'pagina-inicial' }))

const atalhos = computed<Atalho[]>(() =>
  authStore.isAuthenticated
    ? [
        {
          titulo: 'Buscar profissionais',
          texto: 'Encontre quem resolve perto de você',
          para: { name: 'buscar' },
          icone: 'busca',
        },
        {
          titulo: 'Categorias',
          texto: 'Navegue pelas áreas de serviço',
          para: { name: 'categorias' },
          icone: 'grade',
        },
        {
          titulo: 'Solicitações',
          texto: 'Acompanhe seus pedidos de orçamento',
          para: { name: 'solicitacoes' },
          icone: 'lista',
        },
        {
          titulo: 'Central de ajuda',
          texto: 'Tire dúvidas sobre a plataforma',
          para: { name: 'ajuda' },
          icone: 'ajuda',
        },
      ]
    : [
        {
          titulo: 'Página inicial',
          texto: 'Conheça a Workinhoo',
          para: { name: 'pagina-inicial' },
          icone: 'casa',
        },
        {
          titulo: 'Entrar',
          texto: 'Acesse sua conta',
          para: { name: 'entrar' },
          icone: 'entrar',
        },
        {
          titulo: 'Criar conta',
          texto: 'Cadastre-se gratuitamente',
          para: { name: 'cadastrar' },
          icone: 'conta',
        },
        {
          titulo: 'Central de ajuda',
          texto: 'Tire dúvidas sobre a plataforma',
          para: { name: 'ajuda' },
          icone: 'ajuda',
        },
      ],
)

function buscar() {
  const q = termo.value.trim()
  router.push({ name: 'buscar', query: q ? { q } : {} })
}

function voltar() {
  if (window.history.length > 1) router.back()
  else router.push(inicio.value)
}
</script>

<template>
  <LayoutAdaptavel>
    <section class="erro">
      <div class="erro__palco">
        <div class="erro__brilho erro__brilho--um" aria-hidden="true"></div>
        <div class="erro__brilho erro__brilho--dois" aria-hidden="true"></div>

        <div class="erro__numero" aria-hidden="true">
          <span class="erro__digito">4</span>
          <span class="erro__lupa">
            <svg viewBox="0 0 120 120" fill="none">
              <circle cx="52" cy="52" r="34" stroke="currentColor" stroke-width="12" />
              <path
                d="M78 78l26 26"
                stroke="currentColor"
                stroke-width="14"
                stroke-linecap="round"
              />
              <path
                d="M38 46a16 16 0 0 1 14-12"
                stroke="rgba(255,255,255,0.55)"
                stroke-width="6"
                stroke-linecap="round"
              />
            </svg>
          </span>
          <span class="erro__digito">4</span>
        </div>

        <span class="erro__selo">Erro 404</span>
        <h1 class="erro__titulo">Procuramos em todo canto e <em>não achamos</em> essa página</h1>
        <p class="erro__texto">
          O endereço pode ter mudado, sido removido ou digitado com algum erro.
        </p>

        <code class="erro__caminho">{{ route.fullPath }}</code>

        <form
          v-if="authStore.isAuthenticated"
          class="erro__busca"
          role="search"
          @submit.prevent="buscar"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="2" />
            <path
              d="M20 20l-3.5-3.5"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
            />
          </svg>
          <input
            v-model="termo"
            type="search"
            placeholder="Que serviço você procura?"
            aria-label="Buscar serviços"
          />
          <button type="submit">Buscar</button>
        </form>

        <div class="erro__acoes">
          <RouterLink :to="inicio" class="erro__botao erro__botao--primario">
            Voltar para o início
          </RouterLink>
          <button type="button" class="erro__botao erro__botao--contorno" @click="voltar">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M19 12H5M11 6l-6 6 6 6"
                stroke="currentColor"
                stroke-width="2.2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
            Página anterior
          </button>
        </div>
      </div>

      <div class="erro__atalhos">
        <h2>Talvez você esteja procurando</h2>
        <nav class="erro__grade" aria-label="Atalhos">
          <RouterLink
            v-for="(atalho, i) in atalhos"
            :key="atalho.titulo"
            :to="atalho.para"
            class="atalho"
            :style="{ '--atraso': `${0.25 + i * 0.06}s` }"
          >
            <span class="atalho__icone" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <template v-if="atalho.icone === 'busca'">
                  <circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="2" />
                  <path
                    d="M20 20l-3.5-3.5"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                  />
                </template>
                <template v-else-if="atalho.icone === 'grade'">
                  <rect
                    x="3"
                    y="3"
                    width="7"
                    height="7"
                    rx="2"
                    stroke="currentColor"
                    stroke-width="2"
                  />
                  <rect
                    x="14"
                    y="3"
                    width="7"
                    height="7"
                    rx="2"
                    stroke="currentColor"
                    stroke-width="2"
                  />
                  <rect
                    x="3"
                    y="14"
                    width="7"
                    height="7"
                    rx="2"
                    stroke="currentColor"
                    stroke-width="2"
                  />
                  <rect
                    x="14"
                    y="14"
                    width="7"
                    height="7"
                    rx="2"
                    stroke="currentColor"
                    stroke-width="2"
                  />
                </template>
                <template v-else-if="atalho.icone === 'lista'">
                  <path
                    d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"
                    stroke="currentColor"
                    stroke-width="2.2"
                    stroke-linecap="round"
                  />
                </template>
                <template v-else-if="atalho.icone === 'ajuda'">
                  <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2" />
                  <path
                    d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                  />
                </template>
                <template v-else-if="atalho.icone === 'casa'">
                  <path
                    d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linejoin="round"
                  />
                </template>
                <template v-else-if="atalho.icone === 'entrar'">
                  <path
                    d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </template>
                <template v-else>
                  <circle cx="10" cy="8" r="4" stroke="currentColor" stroke-width="2" />
                  <path
                    d="M3 21c0-3.5 3.1-6 7-6s7 2.5 7 6M19 8v6M16 11h6"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                  />
                </template>
              </svg>
            </span>
            <span class="atalho__textos">
              <strong>{{ atalho.titulo }}</strong>
              <span>{{ atalho.texto }}</span>
            </span>
            <svg
              class="atalho__seta"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M5 12h14M13 6l6 6-6 6"
                stroke="currentColor"
                stroke-width="2.2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </RouterLink>
        </nav>
      </div>
    </section>
  </LayoutAdaptavel>
</template>

<style scoped>
.erro {
  display: flex;
  flex-direction: column;
  gap: 2.5rem;
  width: min(90%, 60rem);
  margin: 2rem auto 4rem;
}

.erro__palco {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  padding: 3rem 1.5rem 2.75rem;
  border-radius: 1.75rem;
  background: linear-gradient(
    140deg,
    rgba(30, 29, 82, 1) 0%,
    var(--color-primary-dark) 55%,
    #4d47c3 100%
  );
  color: var(--color-neutral-light-white);
  text-align: center;
  overflow: hidden;
  box-shadow: 0 1.5rem 3.5rem rgba(39, 37, 106, 0.28);
  animation: surgir 0.55s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.erro__brilho {
  position: absolute;
  border-radius: 50%;
  filter: blur(40px);
  pointer-events: none;
}

.erro__brilho--um {
  top: -6rem;
  left: -4rem;
  width: 16rem;
  height: 16rem;
  background: rgba(166, 164, 223, 0.35);
}

.erro__brilho--dois {
  right: -5rem;
  bottom: -7rem;
  width: 18rem;
  height: 18rem;
  background: rgba(93, 213, 173, 0.18);
}

.erro__numero {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: clamp(5.5rem, 18vw, 9.5rem);
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.04em;
}

.erro__digito {
  background: linear-gradient(180deg, #ffffff 0%, rgba(255, 255, 255, 0.72) 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.erro__digito:first-child {
  animation: cair 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) 0.1s both;
}

.erro__digito:last-child {
  animation: cair 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) 0.22s both;
}

.erro__lupa {
  display: inline-flex;
  width: 0.82em;
  height: 0.82em;
  color: var(--color-secondary-light);
  filter: drop-shadow(0 0.75rem 1.25rem rgba(0, 0, 0, 0.25));
  animation: procurar 0.9s cubic-bezier(0.34, 1.56, 0.64, 1) 0.15s both;
}

.erro__lupa svg {
  width: 100%;
  height: 100%;
}

.erro__selo {
  position: relative;
  padding: 0.3rem 0.8rem;
  border: 1px solid rgba(255, 255, 255, 0.25);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.1);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.erro__titulo {
  position: relative;
  max-width: 34rem;
  font-size: clamp(1.4rem, 3.6vw, 2rem);
  font-weight: 700;
  line-height: 1.25;
}

.erro__titulo em {
  font-style: normal;
  color: var(--color-primary-lightest);
}

.erro__texto {
  position: relative;
  max-width: 28rem;
  font-size: 0.95rem;
  line-height: 1.55;
  color: rgba(255, 255, 255, 0.78);
}

.erro__caminho {
  position: relative;
  max-width: 100%;
  padding: 0.35rem 0.8rem;
  border-radius: 0.6rem;
  background: rgba(0, 0, 0, 0.22);
  color: rgba(255, 255, 255, 0.85);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.8rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.erro__busca {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: min(100%, 28rem);
  margin-top: 0.5rem;
  padding: 0.35rem 0.35rem 0.35rem 1rem;
  border-radius: 999px;
  background: var(--color-neutral-light-white);
  color: var(--color-neutral-lightest);
  box-shadow: 0 1rem 2rem rgba(0, 0, 0, 0.18);
}

.erro__busca input {
  flex: 1;
  min-width: 0;
  border: none;
  background: transparent;
  color: var(--color-neutral-dark);
  font: inherit;
  font-size: 0.9rem;
  outline: none;
}

.erro__busca button {
  padding: 0.6rem 1.15rem;
  border: none;
  border-radius: 999px;
  background: var(--color-primary-medium);
  color: var(--color-neutral-light-white);
  font: inherit;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 200ms ease;
}

.erro__busca button:hover {
  background: var(--color-primary-darkest);
}

.erro__busca:focus-within {
  box-shadow:
    0 0 0 3px rgba(166, 164, 223, 0.6),
    0 1rem 2rem rgba(0, 0, 0, 0.18);
}

.erro__acoes {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.75rem;
  margin-top: 0.5rem;
}

.erro__botao {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  min-height: 2.9rem;
  padding: 0.7rem 1.5rem;
  border-radius: var(--raio-botao, 0.75rem);
  font: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
  transition:
    transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
    background 220ms ease,
    color 220ms ease,
    border-color 220ms ease;
}

.erro__botao:hover {
  transform: translateY(-0.12rem);
}

.erro__botao:focus-visible {
  outline: 3px solid rgba(166, 164, 223, 0.8);
  outline-offset: 2px;
}

.erro__botao--primario {
  border: 1px solid transparent;
  background: var(--color-neutral-light-white);
  color: var(--color-primary-darkest);
}

.erro__botao--primario:hover {
  background: var(--color-primary-lightest);
}

.erro__botao--contorno {
  border: 1px solid rgba(255, 255, 255, 0.55);
  background: transparent;
  color: var(--color-neutral-light-white);
}

.erro__botao--contorno:hover {
  border-color: var(--color-neutral-light-white);
  background: rgba(255, 255, 255, 0.1);
}

.erro__atalhos {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.erro__atalhos h2 {
  font-size: 1.15rem;
  font-weight: 600;
  color: var(--color-neutral-dark);
  text-align: center;
}

.erro__grade {
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.85rem;
}

.atalho {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  padding: 1rem;
  border: 1px solid rgba(201, 211, 227, 0.6);
  border-radius: 1rem;
  background: var(--color-neutral-light-white);
  color: inherit;
  text-decoration: none;
  box-shadow: 0 0.375rem 1.25rem rgba(22, 29, 39, 0.04);
  animation: surgir 0.5s cubic-bezier(0.22, 1, 0.36, 1) var(--atraso) both;
  transition:
    transform 260ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 260ms ease,
    border-color 220ms ease;
}

.atalho:hover {
  transform: translateY(-0.2rem);
  border-color: rgba(107, 104, 202, 0.35);
  box-shadow: 0 1rem 2rem rgba(62, 58, 168, 0.1);
}

.atalho:focus-visible {
  outline: none;
  box-shadow: var(--anel-foco);
}

.atalho__icone {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 0.8rem;
  background: color-mix(in srgb, var(--color-primary-lightest) 30%, white);
  color: var(--color-primary-medium);
  transition:
    background 240ms ease,
    color 240ms ease;
}

.atalho:hover .atalho__icone {
  background: var(--color-primary-medium);
  color: var(--color-neutral-light-white);
}

.atalho__textos {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 0.15rem;
  min-width: 0;
}

.atalho__textos strong {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--color-neutral-dark);
}

.atalho__textos span {
  font-size: 0.76rem;
  line-height: 1.4;
  color: var(--color-neutral-lightest);
}

.atalho__seta {
  flex-shrink: 0;
  color: var(--color-primary-light);
  transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
}

.atalho:hover .atalho__seta {
  transform: translateX(0.2rem);
}

@media (min-width: 40rem) {
  .erro__grade {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@keyframes cair {
  from {
    opacity: 0;
    transform: translateY(-1.5rem);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes procurar {
  from {
    opacity: 0;
    transform: scale(0.4) rotate(-40deg);
  }

  to {
    opacity: 1;
    transform: scale(1) rotate(0);
  }
}

@media (max-width: 40rem) {
  .erro {
    margin-top: 1.25rem;
  }

  .erro__palco {
    padding: 2.25rem 1.25rem 2rem;
    border-radius: 1.25rem;
  }

  .erro__botao {
    flex: 1 1 100%;
  }
}

@media (hover: none) {
  .atalho:hover,
  .erro__botao:hover {
    transform: none;
  }
}
</style>
