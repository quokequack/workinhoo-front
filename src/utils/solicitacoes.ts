import type { PapelSolicitacao, Solicitacao, StatusSolicitacao } from '@/types/solicitacao'

export type TomStatus = 'aviso' | 'info' | 'sucesso' | 'neutro' | 'erro'

interface DescricaoStatus {
  rotulo: string
  tom: TomStatus
}

const STATUS: Record<StatusSolicitacao, Record<PapelSolicitacao, DescricaoStatus>> = {
  aguardando: {
    contratador: { rotulo: 'Aguardando orçamento', tom: 'aviso' },
    prestador: { rotulo: 'Aguardando sua resposta', tom: 'aviso' },
  },
  respondida: {
    contratador: { rotulo: 'Orçamento recebido', tom: 'info' },
    prestador: { rotulo: 'Orçamento enviado', tom: 'info' },
  },
  aceita: {
    contratador: { rotulo: 'Em andamento', tom: 'sucesso' },
    prestador: { rotulo: 'Em andamento', tom: 'sucesso' },
  },
  concluida: {
    contratador: { rotulo: 'Serviço concluído', tom: 'neutro' },
    prestador: { rotulo: 'Serviço concluído', tom: 'neutro' },
  },
  recusada: {
    contratador: { rotulo: 'Orçamento recusado', tom: 'erro' },
    prestador: { rotulo: 'Orçamento recusado', tom: 'erro' },
  },
  cancelada: {
    contratador: { rotulo: 'Solicitação cancelada', tom: 'erro' },
    prestador: { rotulo: 'Cancelada pelo cliente', tom: 'erro' },
  },
}

export function descreverStatus(solicitacao: Pick<Solicitacao, 'status' | 'papel'>) {
  return STATUS[solicitacao.status][solicitacao.papel]
}

export function precisaDeAcao(solicitacao: Solicitacao): boolean {
  if (solicitacao.papel === 'prestador') {
    return (
      solicitacao.status === 'aguardando' ||
      solicitacao.status === 'aceita' ||
      (solicitacao.status === 'concluida' && !solicitacao.avaliacaoDoPrestador)
    )
  }
  return (
    solicitacao.status === 'respondida' ||
    (solicitacao.status === 'concluida' && !solicitacao.avaliacaoDoContratador)
  )
}

export function podeAvaliar(solicitacao: Solicitacao): boolean {
  if (solicitacao.status !== 'concluida') return false
  return solicitacao.papel === 'contratador'
    ? !solicitacao.avaliacaoDoContratador
    : !solicitacao.avaliacaoDoPrestador
}

export function outraParte(solicitacao: Solicitacao) {
  return solicitacao.papel === 'contratador' ? solicitacao.prestador : solicitacao.contratador
}

export function numeroRecibo(solicitacao: Pick<Solicitacao, 'id' | 'finalizadaEm'>): string {
  const ano = solicitacao.finalizadaEm ? new Date(solicitacao.finalizadaEm).getFullYear() : ''
  return `WKH-${ano}-${String(solicitacao.id).padStart(5, '0')}`
}

export function numeroSolicitacao(id: number): string {
  return `#${String(id).padStart(4, '0')}`
}
