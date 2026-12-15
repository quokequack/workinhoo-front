import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import api from './services/api'

async function iniciar() {
  if (import.meta.env.VITE_API_SIMULADA === 'true') {
    const { ativarApiSimulada } = await import('./mocks/api')
    ativarApiSimulada(api)
  }

  const app = createApp(App)

  app.use(createPinia())
  app.use(router)

  app.mount('#app')
}

iniciar()
