import { ref } from 'vue'
import { listarCidades, listarEspecialidades, type Opcao } from '@/services/catalogo'

export function useCatalogosCadastro() {
  const cidades = ref<Opcao<number>[]>([])
  const especialidades = ref<Opcao<string>[]>([])
  const carregandoCidades = ref(true)
  const carregandoEspecialidades = ref(true)
  const erroCidades = ref<string | null>(null)
  const erroEspecialidades = ref<string | null>(null)
  async function carregarCidades() {
    carregandoCidades.value = true
    erroCidades.value = null
    try {
      cidades.value = await listarCidades()
      if (!cidades.value.length)
        erroCidades.value = 'Nenhuma cidade disponível para cadastro no momento.'
    } catch {
      erroCidades.value = 'Não foi possível carregar as cidades.'
    } finally {
      carregandoCidades.value = false
    }
  }
  async function carregarEspecialidades() {
    carregandoEspecialidades.value = true
    erroEspecialidades.value = null
    try {
      especialidades.value = await listarEspecialidades()
      if (!especialidades.value.length)
        erroEspecialidades.value = 'Nenhuma especialidade disponível para cadastro no momento.'
    } catch {
      erroEspecialidades.value = 'Não foi possível carregar as especialidades.'
    } finally {
      carregandoEspecialidades.value = false
    }
  }
  async function carregarCatalogos() {
    await Promise.all([carregarCidades(), carregarEspecialidades()])
  }
  return {
    cidades,
    especialidades,
    carregandoCidades,
    carregandoEspecialidades,
    erroCidades,
    erroEspecialidades,
    carregarCidades,
    carregarEspecialidades,
    carregarCatalogos,
  }
}
