import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

declare module 'vue-router' {
  interface RouteMeta {
    requerLogin?: boolean
    somenteVisitante?: boolean
  }
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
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
      meta: { requerLogin: true },
    },
    {
      path: '/prestadores/:id',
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
    },
  ],
})

router.beforeEach(async (to) => {
  const authStore = useAuthStore()

  if (!authStore.initialized) {
    await authStore.ensureUserLoaded()
  }

  if (to.meta.requerLogin && !authStore.isAuthenticated) {
    return { name: 'entrar' }
  }

  if (to.meta.somenteVisitante && authStore.isAuthenticated) {
    return { name: 'inicio' }
  }

  return true
})

export default router
