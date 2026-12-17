import servicosResidenciaisImg from '@/assets/images/categorias/servicos-residenciais.webp'
import construcaoReparosImg from '@/assets/images/categorias/construcao-reparos.webp'
import servicosDomesticosImg from '@/assets/images/categorias/servicos-domesticos.webp'
import belezaBemEstarImg from '@/assets/images/categorias/beleza-bem-estar.webp'
import saudeQualidadeImg from '@/assets/images/categorias/saude-qualidade-de-vida.webp'
import criativosDigitaisImg from '@/assets/images/categorias/criativos-digitais.webp'
import educacaoConsultoriaImg from '@/assets/images/categorias/educacao-consultoria.webp'
import tecnicosEspecializadosImg from '@/assets/images/categorias/tecnicos-especializados.webp'
import transporteLogisticaImg from '@/assets/images/categorias/transporte-logistica.webp'
import eventosOutrosImg from '@/assets/images/categorias/eventos-outros.webp'
import type { BairroCatalogo } from '@/types/catalogo'

export interface CidadeCatalogo {
  id: number
  nome: string
  uf: string
}

export const CIDADES: CidadeCatalogo[] = [
  { id: 2704302, nome: 'Maceió', uf: 'al' },
  { id: 2700300, nome: 'Arapiraca', uf: 'al' },
  { id: 2707701, nome: 'Rio Largo', uf: 'al' },
  { id: 2706307, nome: 'Palmeira dos Índios', uf: 'al' },
  { id: 2709202, nome: 'União dos Palmares', uf: 'al' },
  { id: 2706703, nome: 'Penedo', uf: 'al' },
  { id: 2708600, nome: 'São Miguel dos Campos', uf: 'al' },
  { id: 2704708, nome: 'Marechal Deodoro', uf: 'al' },
  { id: 2702306, nome: 'Coruripe', uf: 'al' },
  { id: 2702405, nome: 'Delmiro Gouveia', uf: 'al' },
  { id: 2708006, nome: 'Santana do Ipanema', uf: 'al' },
  { id: 2701407, nome: 'Campo Alegre', uf: 'al' },
  { id: 2708808, nome: 'Satuba', uf: 'al' },
  { id: 2706448, nome: 'Pilar', uf: 'al' },
  { id: 2708402, nome: 'São Luís do Quitunde', uf: 'al' },
]

const MACEIO = 2704302
const ARAPIRACA = 2700300

const BAIRROS_MACEIO: [string, number, number][] = [
  ['Antares', -9.58, -35.73],
  ['Barro Duro', -9.608, -35.728],
  ['Bebedouro', -9.62, -35.76],
  ['Benedito Bentes', -9.55, -35.73],
  ['Bom Parto', -9.65, -35.76],
  ['Canaã', -9.62, -35.745],
  ['Centro', -9.6658, -35.7353],
  ['Chã da Jaqueira', -9.61, -35.76],
  ['Cidade Universitária', -9.553, -35.78],
  ['Clima Bom', -9.57, -35.75],
  ['Cruz das Almas', -9.6369, -35.701],
  ['Farol', -9.6464, -35.7375],
  ['Feitosa', -9.625, -35.72],
  ['Fernão Velho', -9.57, -35.79],
  ['Garça Torta', -9.58, -35.67],
  ['Gruta de Lourdes', -9.628, -35.73],
  ['Guaxuma', -9.5933, -35.68],
  ['Ipioca', -9.53, -35.625],
  ['Jacarecica', -9.6233, -35.6967],
  ['Jacintinho', -9.637, -35.718],
  ['Jaraguá', -9.6697, -35.7247],
  ['Jardim Petrópolis', -9.605, -35.74],
  ['Jatiúca', -9.6514, -35.7044],
  ['Levada', -9.66, -35.745],
  ['Mangabeiras', -9.6475, -35.7139],
  ['Mutange', -9.635, -35.755],
  ['Ouro Preto', -9.61, -35.735],
  ['Pajuçara', -9.6669, -35.7128],
  ['Petrópolis', -9.61, -35.745],
  ['Pinheiro', -9.629, -35.74],
  ['Pitanguinha', -9.643, -35.733],
  ['Poço', -9.6597, -35.729],
  ['Ponta Verde', -9.6646, -35.7016],
  ['Pontal da Barra', -9.695, -35.76],
  ['Prado', -9.675, -35.745],
  ['Riacho Doce', -9.565, -35.66],
  ['Santa Lúcia', -9.59, -35.75],
  ['Santo Amaro', -9.6, -35.755],
  ['Santos Dumont', -9.565, -35.755],
  ['São Jorge', -9.62, -35.735],
  ['Serraria', -9.595, -35.717],
  ['Stella Maris', -9.629, -35.705],
  ['Tabuleiro do Martins', -9.58, -35.76],
  ['Trapiche da Barra', -9.682, -35.75],
  ['Vergel do Lago', -9.665, -35.76],
]

const BAIRROS_ARAPIRACA: [string, number, number][] = [
  ['Baixa Grande', -9.765, -36.655],
  ['Brasília', -9.745, -36.67],
  ['Cavaco', -9.735, -36.645],
  ['Centro', -9.7525, -36.6611],
  ['Eldorado', -9.77, -36.67],
  ['Planalto', -9.74, -36.655],
  ['Primavera', -9.76, -36.64],
  ['Santa Esmeralda', -9.775, -36.65],
]

function montarBairros(): BairroCatalogo[] {
  const lista: BairroCatalogo[] = []
  let id = 1
  BAIRROS_MACEIO.forEach(([nome, latitude, longitude]) => {
    lista.push({ id: id++, nome, cidadeId: MACEIO, latitude, longitude })
  })
  BAIRROS_ARAPIRACA.forEach(([nome, latitude, longitude]) => {
    lista.push({ id: id++, nome, cidadeId: ARAPIRACA, latitude, longitude })
  })
  CIDADES.filter((c) => c.id !== MACEIO && c.id !== ARAPIRACA).forEach((cidade, i) => {
    lista.push({
      id: id++,
      nome: 'Centro',
      cidadeId: cidade.id,
      latitude: -9.6 - i * 0.05,
      longitude: -35.9 - i * 0.05,
    })
  })
  return lista
}

export const BAIRROS = montarBairros()

export function bairroPorNome(cidadeId: number, nome: string): BairroCatalogo | undefined {
  return BAIRROS.find((b) => b.cidadeId === cidadeId && b.nome === nome)
}

export const ESPECIALIDADES = [
  'Encanador(a)',
  'Pintor(a)',
  'Tatuador(a)',
  'Eletricista',
  'Pedreiro(a)',
  'Carpinteiro(a)',
  'Marceneiro(a)',
  'Serralheiro(a)',
  'Soldador(a)',
  'Mecânico(a)',
  'Chaveiro(a)',
  'Vidraceiro(a)',
  'Jardineiro(a)',
  'Diarista',
  'Cozinheiro(a)',
  'Babá',
  'Cuidador(a) de Idosos',
  'Personal Trainer',
  'Nutricionista',
  'Fisioterapeuta',
  'Psicólogo(a)',
  'Cabeleireiro(a)',
  'Barbeiro(a)',
  'Manicure',
  'Maquiador(a)',
  'Esteticista',
  'Massagista',
  'Designer Gráfico(a)',
  'Fotógrafo(a)',
  'Videomaker',
  'Tradutor(a)',
  'Professor(a) Particular',
  'Contador(a)',
  'Advogado(a)',
  'Arquiteto(a)',
  'Decorador(a) de Interiores',
  'Azulejista',
  'Gesseiro(a)',
  'Impermeabilizador(a)',
  'Dedetizador(a)',
  'Técnico(a) em Informática',
  'Instalador(a) de Ar-Condicionado',
  'Técnico(a) em Refrigeração',
  'Técnico(a) em Elevador',
  'Montador(a) de Móveis',
  'Mudador(a)',
  'Motorista Particular',
  'Motoboy',
  'Personal Organizer',
  'DJ',
].map((nome, i) => ({ id: i + 1, nome }))

export function especialidadePorNome(nome: string) {
  return ESPECIALIDADES.find((e) => e.nome === nome)
}

export function especialidadePorId(id: number) {
  return ESPECIALIDADES.find((e) => e.id === id)
}

export interface CategoriaCatalogo {
  slug: string
  nome: string
  descricao: string
  imagem: string
  especialidades: number[]
}

export const CATEGORIAS: CategoriaCatalogo[] = [
  {
    slug: 'servicos-residenciais',
    nome: 'Serviços Residenciais',
    descricao: 'Reparos e manutenção para deixar sua casa funcionando bem.',
    imagem: servicosResidenciaisImg,
    especialidades: [1, 4, 11, 13, 40, 42, 45],
  },
  {
    slug: 'construcao-e-reparos',
    nome: 'Construção e Reparos',
    descricao: 'Obras, reformas e acabamentos feitos por quem entende.',
    imagem: construcaoReparosImg,
    especialidades: [2, 5, 6, 7, 8, 9, 12, 35, 36, 37, 38, 39],
  },
  {
    slug: 'servicos-domesticos',
    nome: 'Serviços Domésticos',
    descricao: 'Ajuda no dia a dia: limpeza, cozinha e cuidado com a família.',
    imagem: servicosDomesticosImg,
    especialidades: [14, 15, 16, 17, 49],
  },
  {
    slug: 'beleza-e-bem-estar',
    nome: 'Beleza e Bem-estar',
    descricao: 'Cuidados com a aparência e com o corpo, perto de você.',
    imagem: belezaBemEstarImg,
    especialidades: [3, 22, 23, 24, 25, 26],
  },
  {
    slug: 'saude-e-qualidade-de-vida',
    nome: 'Saúde e Qualidade de Vida',
    descricao: 'Profissionais para cuidar da sua saúde física e mental.',
    imagem: saudeQualidadeImg,
    especialidades: [18, 19, 20, 21, 27],
  },
  {
    slug: 'criativos-e-digitais',
    nome: 'Criativos e Digitais',
    descricao: 'Fotos, vídeos e artes para o seu projeto ou evento.',
    imagem: criativosDigitaisImg,
    especialidades: [28, 29, 30],
  },
  {
    slug: 'educacao-e-consultoria',
    nome: 'Educação e Consultoria',
    descricao: 'Aulas e orientação de quem domina o assunto.',
    imagem: educacaoConsultoriaImg,
    especialidades: [31, 32, 33, 34],
  },
  {
    slug: 'tecnicos-especializados',
    nome: 'Técnicos Especializados',
    descricao: 'Conserto de carros, computadores e equipamentos.',
    imagem: tecnicosEspecializadosImg,
    especialidades: [10, 41, 43, 44],
  },
  {
    slug: 'transporte-e-logistica',
    nome: 'Transporte e Logística',
    descricao: 'Entregas, mudanças e deslocamentos com segurança.',
    imagem: transporteLogisticaImg,
    especialidades: [46, 47, 48],
  },
  {
    slug: 'eventos-e-outros',
    nome: 'Eventos e Outros',
    descricao: 'Tudo para a sua festa ficar do jeito que você imaginou.',
    imagem: eventosOutrosImg,
    especialidades: [50],
  },
]

export function categoriaDaEspecialidade(especialidadeId: number) {
  return CATEGORIAS.find((c) => c.especialidades.includes(especialidadeId))
}
