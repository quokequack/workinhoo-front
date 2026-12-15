import type { RouteLocationRaw } from 'vue-router'

export interface ItemNavegacao {
  rotulo: string
  para?: RouteLocationRaw
  href?: string
}

export interface ColunaRodape {
  titulo: string
  links: ItemNavegacao[]
}
