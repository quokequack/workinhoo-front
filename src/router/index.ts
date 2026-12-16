import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

declare module 'vue-router' {
  interface RouteMeta {
    requerLogin?: boolean
    somenteVisitante?: boolean
    somentePrestador?: boolean
    somenteContratador?: boolean
    titulo?: string
  }
}

async function esperarElemento(seletor: string, tentativas = 40) {
  for (let i = 0; i < tentativas; i++) {
    const elemento = document.querySelector(seletor)
    if (elemento) return elemento
    await new Promise((resolver) => setTimeout(resolver, 50))
  }
  return null
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  async scrollBehavior(to, from, posicaoSalva) {
    if (posicaoSalva) return posicaoSalva
    if (to.hash) {
      const alvo = await esperarElemento(to.hash)
      if (alvo) return { el: alvo, top: window.innerWidth < 768 ? 160 : 16, behavior: 'smooth' }
    }
    if (to.matched[0] && to.matched[0] === from.matched[0]) return false
    return { top: 0 }
  },
  routes: [
    {
      path: '/',
      name: 'pagina-inicial',
      component: () => import('@/views/PaginaInicialView.vue'),
    },
    {
      path: '/cadastrar',
      name: 'cadastrar',
      component: () => import('@/views/autenticacao/CadastrarView.vue'),
      meta: { somenteVisitante: true },
    },
    {
      path: '/entrar',
      name: 'entrar',
      component: () => import('@/views/autenticacao/EntrarView.vue'),
      meta: { somenteVisitante: true },
    },
    {
      path: '/recuperar-senha',
      name: 'recuperar-senha',
      component: () => import('@/views/autenticacao/RecuperarSenhaView.vue'),
      meta: { somenteVisitante: true },
    },
    {
      path: '/inicio',
      name: 'inicio',
      component: () => import('@/views/inicio/InicioView.vue'),
      meta: { requerLogin: true },
    },
    {
      path: '/perfil',
      name: 'perfil',
      component: () => import('@/views/perfil/PerfilView.vue'),
      meta: { requerLogin: true, titulo: 'Meu perfil' },
    },
    {
      path: '/configuracoes',
      name: 'configuracoes',
      component: () => import('@/views/conta/ConfiguracoesView.vue'),
      meta: { requerLogin: true, titulo: 'Configurações' },
    },
    {
      path: '/tornar-se-prestador',
      name: 'tornar-se-prestador',
      component: () => import('@/views/conta/TornarPrestadorView.vue'),
      meta: { requerLogin: true, somenteContratador: true, titulo: 'Tornar-se prestador' },
    },
    {
      path: '/buscar',
      name: 'buscar',
      component: () => import('@/views/busca/BuscarView.vue'),
      meta: { requerLogin: true, titulo: 'Buscar profissionais' },
    },
    {
      path: '/categorias',
      name: 'categorias',
      component: () => import('@/views/busca/CategoriasView.vue'),
      meta: { requerLogin: true, titulo: 'Categorias' },
    },
    {
      path: '/categorias/:slug',
      name: 'categoria',
      component: () => import('@/views/busca/CategoriaView.vue'),
      props: true,
      meta: { requerLogin: true, titulo: 'Categoria' },
    },
    {
      path: '/solicitacoes',
      name: 'solicitacoes',
      component: () => import('@/views/solicitacoes/SolicitacoesView.vue'),
      meta: { requerLogin: true, titulo: 'Solicitações' },
    },
    {
      path: '/solicitacoes/:id(\\d+)',
      name: 'solicitacao',
      component: () => import('@/views/solicitacoes/SolicitacaoView.vue'),
      props: (rota) => ({ id: Number(rota.params.id) }),
      meta: { requerLogin: true, titulo: 'Solicitação' },
    },
    {
      path: '/recibos/:id(\\d+)',
      name: 'recibo',
      component: () => import('@/views/solicitacoes/ReciboView.vue'),
      props: (rota) => ({ id: Number(rota.params.id) }),
      meta: { requerLogin: true, titulo: 'Recibo' },
    },
    {
      path: '/ajuda',
      name: 'ajuda',
      component: () => import('@/views/institucional/AjudaView.vue'),
      meta: { titulo: 'Central de ajuda' },
    },
    {
      path: '/termos',
      name: 'termos',
      component: () => import('@/views/institucional/TermosView.vue'),
      meta: { titulo: 'Termos de uso' },
    },
    {
      path: '/privacidade',
      name: 'privacidade',
      component: () => import('@/views/institucional/PrivacidadeView.vue'),
      meta: { titulo: 'Política de privacidade' },
    },
    {
      path: '/prestadores/:id(\\d+)',
      component: () => import('@/views/prestador/PrestadorView.vue'),
      props: true,
      meta: { requerLogin: true },
      children: [
        {
          path: '',
          redirect: (to) => ({ name: 'prestador-sobre', params: { id: to.params.id } }),
        },
        {
          path: 'sobre',
          name: 'prestador-sobre',
          component: () => import('@/views/prestador/abas/AbaSobre.vue'),
        },
        {
          path: 'portfolio',
          name: 'prestador-portfolio',
          component: () => import('@/views/prestador/abas/AbaPortfolio.vue'),
        },
        {
          path: 'avaliacoes',
          name: 'prestador-avaliacoes',
          component: () => import('@/views/prestador/abas/AbaAvaliacoes.vue'),
        },
      ],
    },
    {
      path: '/:caminho(.*)*',
      name: 'nao-encontrada',
      component: () => import('@/views/NaoEncontradaView.vue'),
      meta: { titulo: 'Página não encontrada' },
    },
  ],
})

router.beforeEach(async (to) => {
  const authStore = useAuthStore()

  if (!authStore.initialized) {
    await authStore.ensureUserLoaded()
  }

  if (to.meta.requerLogin && !authStore.isAuthenticated) {
    return { name: 'entrar', query: to.fullPath === '/inicio' ? {} : { redirect: to.fullPath } }
  }

  if (to.meta.somenteVisitante && authStore.isAuthenticated) {
    return { name: 'inicio' }
  }

  if (to.meta.somentePrestador && !authStore.isPrestador) {
    return { name: 'inicio' }
  }

  if (to.meta.somenteContratador && authStore.isPrestador) {
    return { name: 'inicio' }
  }

  return true
})

router.afterEach((to) => {
  document.title = to.meta.titulo ? `${to.meta.titulo} · Workinhoo` : 'Workinhoo'
})

export default router
