import axios from 'axios'
import { avisarDadosAlterados } from '@/utils/eventos'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 15000,
  withCredentials: true,
  withXSRFToken: true,
  headers: {
    Accept: 'application/json',
  },
})

api.interceptors.response.use((resposta) => {
  const metodo = resposta.config.method?.toLowerCase()
  const consulta = metodo === 'get' || metodo === 'head' || metodo === 'options'
  if (!consulta) avisarDadosAlterados()
  return resposta
})

export default api
