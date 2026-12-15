export const EVENTO_DADOS_ALTERADOS = 'workinhoo:dados-alterados'

export function avisarDadosAlterados() {
  window.dispatchEvent(new CustomEvent(EVENTO_DADOS_ALTERADOS))
}
