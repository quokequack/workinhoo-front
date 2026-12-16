import api from '@/services/api'
import type { NovaSolicitacao, PapelSolicitacao, Recibo, Solicitacao } from '@/types/solicitacao'

export async function listarSolicitacoes(papel?: PapelSolicitacao): Promise<Solicitacao[]> {
  const { data } = await api.get<Solicitacao[]>('api/orcamentos', { params: { papel } })
  return data
}

export async function buscarSolicitacao(id: number): Promise<Solicitacao> {
  const { data } = await api.get<Solicitacao>(`api/orcamentos/${id}`)
  return data
}

export async function solicitarOrcamento(dados: NovaSolicitacao): Promise<Solicitacao> {
  const formulario = new FormData()
  formulario.append('prestador_id', String(dados.prestador_id))
  formulario.append('especialidade', dados.especialidade)
  if (dados.servico) formulario.append('servico', dados.servico)
  formulario.append('descricao', dados.descricao)
  formulario.append('bairro', dados.bairro)
  formulario.append('cidade', dados.cidade)
  dados.horarios.forEach((horario, i) => formulario.append(`horarios[${i}]`, horario))
  dados.anexos.forEach((arquivo, i) => formulario.append(`anexos[${i}]`, arquivo))
  const { data } = await api.post<Solicitacao>('api/orcamentos/nova-solicitacao', formulario)
  return data
}

export async function responderSolicitacao(
  solicitacaoId: number,
  valor: number,
  observacao: string,
): Promise<Solicitacao> {
  const { data } = await api.post<Solicitacao>('api/orcamentos/nova-resposta', {
    solicitacao_id: solicitacaoId,
    valor,
    observacao,
  })
  return data
}

export async function aceitarOrcamento(id: number): Promise<Solicitacao> {
  const { data } = await api.post<Solicitacao>(`api/orcamentos/aceitar/${id}`)
  return data
}

export async function recusarOrcamento(id: number): Promise<Solicitacao> {
  const { data } = await api.put<Solicitacao>(`api/orcamentos/recusar/${id}`)
  return data
}

export async function cancelarSolicitacao(id: number): Promise<Solicitacao> {
  const { data } = await api.put<Solicitacao>(`api/orcamentos/cancelar/${id}`)
  return data
}

export async function finalizarServico(id: number): Promise<Solicitacao> {
  const { data } = await api.post<Solicitacao>(`api/orcamentos/finalizar/${id}`)
  return data
}

export async function obterLinkWhatsapp(id: number): Promise<string> {
  const { data } = await api.get<{ url: string }>(`api/orcamentos/redirect/${id}`, {
    params: { formato: 'json' },
  })
  return data.url
}

export async function buscarRecibo(id: number): Promise<Recibo> {
  const { data } = await api.get<Recibo>(`api/recibos/${id}`)
  return data
}
