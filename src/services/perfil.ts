import api from '@/services/api'
import { adaptarPrestador, type PrestadorApi } from '@/services/adaptadores'
import { buscarUsuarioLogado } from '@/services/autenticacao'
import type { Avaliacao, PrecosReferencia, Prestador, ServicoOferecido } from '@/types/prestador'
import type { AuthUser, ResumoContratador } from '@/types/usuario'

export interface DadosPerfilProfissional {
  descricao: string
  instagram: string
  cidade_id: number | null
  atende_cidade_toda: boolean
  bairros: number[]
  latitude: number | null
  longitude: number | null
}

export interface DadosServicos {
  especialidades: { id: number; precoBase: number | null; servicos: ServicoOferecido[] }[]
  precosReferencia: PrecosReferencia
  formasPagamento: string[]
  extras: ServicoOferecido[]
}

export interface DadosTornarPrestador extends DadosPerfilProfissional {
  especialidades: Record<string, string[]>
}

export async function buscarMeuPerfilProfissional(): Promise<Prestador> {
  const { data } = await api.get<PrestadorApi | Prestador>('api/perfil/prestador')
  return adaptarPrestador(data)
}

export async function buscarResumoContratador(): Promise<ResumoContratador> {
  const { data } = await api.get<ResumoContratador>('api/perfil/resumo')
  return data
}

export async function listarAvaliacoesRecebidas(
  como: 'contratador' | 'prestador',
): Promise<Avaliacao[]> {
  const { data } = await api.get<Avaliacao[]>('api/avaliacoes/recebidas', { params: { como } })
  return data
}

export async function atualizarDadosPessoais(nome: string, contato: string): Promise<AuthUser> {
  const { data } = await api.put<AuthUser>('api/perfil/usuario', { nome, contato })
  return data
}

export async function atualizarEmail(email: string): Promise<AuthUser> {
  const { data } = await api.put<AuthUser>('api/perfil/email', { email })
  return data
}

export async function atualizarFoto(foto: File): Promise<AuthUser> {
  const formulario = new FormData()
  formulario.append('foto', foto)
  const { data } = await api.post<AuthUser>('api/perfil/foto', formulario)
  return data
}

export async function alterarMinhaSenha(senhaAtual: string, senha: string) {
  await api.put('api/perfil/senha', { senha_atual: senhaAtual, senha })
}

export async function enviarCodigoVerificacaoEmail() {
  await api.post('api/auth/email/verificacao')
}

export async function confirmarEmail(codigo: string): Promise<AuthUser> {
  await api.post('api/auth/email/verificar', { codigo })
  return buscarUsuarioLogado()
}

export async function atualizarPerfilProfissional(
  dados: DadosPerfilProfissional,
): Promise<Prestador> {
  const { data } = await api.put<PrestadorApi | Prestador>('api/perfil/prestador', dados)
  return adaptarPrestador(data)
}

export async function atualizarServicos(dados: DadosServicos): Promise<Prestador> {
  const { data } = await api.put<PrestadorApi | Prestador>('api/perfil/prestador/servicos', dados)
  return adaptarPrestador(data)
}

export async function tornarSePrestador(dados: DadosTornarPrestador): Promise<AuthUser> {
  await api.post('api/prestadores', dados)
  return buscarUsuarioLogado()
}

export async function excluirConta(senha: string) {
  await api.delete('api/perfil', { data: { senha } })
}
