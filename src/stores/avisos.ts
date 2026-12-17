import { defineStore } from 'pinia'

export type TipoAviso = 'sucesso' | 'erro' | 'info'

export interface Aviso {
  id: number
  tipo: TipoAviso
  mensagem: string
}

let proximoId = 1

export const useAvisosStore = defineStore('avisos', {
  state: () => ({ avisos: [] as Aviso[] }),

  actions: {
    mostrar(tipo: TipoAviso, mensagem: string) {
      this.avisos.push({ id: proximoId++, tipo, mensagem })
      if (this.avisos.length > 3) this.avisos.shift()
    },

    sucesso(mensagem: string) {
      this.mostrar('sucesso', mensagem)
    },

    erro(mensagem: string) {
      this.mostrar('erro', mensagem)
    },

    info(mensagem: string) {
      this.mostrar('info', mensagem)
    },

    fechar(id: number) {
      this.avisos = this.avisos.filter((aviso) => aviso.id !== id)
    },
  },
})
