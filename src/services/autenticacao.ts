import api from '@/services/api'
import type { AuthUser } from '@/types/usuario'

async function prepararCsrf() {
  await api.get('/sanctum/csrf-cookie')
}

export async function entrar(credencial: string, senha: string) {
  await prepararCsrf()
  return api.post('api/auth/login', { credencial, senha })
}

export async function cadastrar(dados: FormData) {
  await prepararCsrf()
  return api.post('api/signup', dados)
}

export async function sair() {
  await prepararCsrf()
  return api.post('api/auth/logout')
}

export async function buscarUsuarioLogado() {
  const { data } = await api.get<AuthUser>('api/auth/me')
  return data
}
