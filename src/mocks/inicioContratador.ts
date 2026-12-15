import eletricistaImg from '@/assets/images/servicos/eletricista.webp'
import mecanicoImg from '@/assets/images/servicos/mecanico.webp'
import tatuadorImg from '@/assets/images/servicos/tatuador.webp'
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
import anaImg from '@/assets/images/avatares/ana-tecnica-informatica.webp'
import wellingtonImg from '@/assets/images/avatares/wellington-tatuador.webp'
import sandroImg from '@/assets/images/avatares/sandro-fotografo.webp'
import joaoImg from '@/assets/images/avatares/joao-pedreiro.webp'
import albertoImg from '@/assets/images/avatares/alberto-cozinheiro.webp'
import pauloImg from '@/assets/images/avatares/paulo-vidraceiro.webp'

export const categorias = [
  { nome: 'Serviços Residenciais', quantidade: '7', imagem: servicosResidenciaisImg },
  { nome: 'Construção e Reparos', quantidade: '18', imagem: construcaoReparosImg },
  { nome: 'Serviços Domésticos', quantidade: '6', imagem: servicosDomesticosImg },
  { nome: 'Beleza e Bem-estar', quantidade: '5', imagem: belezaBemEstarImg },
  { nome: 'Saúde e Qualidade de Vida', quantidade: '6', imagem: saudeQualidadeImg },
  { nome: 'Criativos e Digitais', quantidade: '7', imagem: criativosDigitaisImg },
  { nome: 'Educação e Consultoria', quantidade: '6', imagem: educacaoConsultoriaImg },
  { nome: 'Técnicos Especializados', quantidade: '11', imagem: tecnicosEspecializadosImg },
  { nome: 'Transporte e Logística', quantidade: '8', imagem: transporteLogisticaImg },
  { nome: 'Eventos e Outros', quantidade: '4', imagem: eventosOutrosImg },
]

export const prestadoresDestaque = [
  {
    nome: 'Ana Maria',
    profissao: 'Técnico(a) em Informática',
    nota: '5.0',
    avaliacoes: '67',
    bairros: '84',
    localizacao: 'Maceió - AL',
    imagem: anaImg,
  },
  {
    nome: 'Wellington Soares',
    profissao: 'Tatuador(a)',
    nota: '4.9',
    avaliacoes: '63',
    bairros: '87',
    localizacao: 'Maceió - AL',
    imagem: wellingtonImg,
  },
  {
    nome: 'Sandro Ribeiro',
    profissao: 'Fotógrafo(a)',
    nota: '4.9',
    avaliacoes: '67',
    bairros: '98',
    localizacao: 'Maceió - AL',
    imagem: sandroImg,
  },
  {
    nome: 'João Carlos',
    profissao: 'Pedreiro(a)',
    nota: '4.9',
    avaliacoes: '80',
    bairros: '40',
    localizacao: 'Maceió - AL',
    imagem: joaoImg,
  },
  {
    nome: 'Alberto Ferreira',
    profissao: 'Cozinheiro(a)',
    nota: '4.9',
    avaliacoes: '84',
    bairros: '81',
    localizacao: 'Maceió - AL',
    imagem: albertoImg,
  },
  {
    nome: 'Paulo Almeida',
    profissao: 'Vidraceiro(a)',
    nota: '4.8',
    avaliacoes: '52',
    bairros: '60',
    localizacao: 'Maceió - AL',
    imagem: pauloImg,
  },
]

export const solicitacoesRecentes = [
  {
    nome: 'Carlos Henrique',
    profissao: 'Eletricista',
    servico: 'Instalação elétrica residencial',
    data: '12/04/2024',
    status: 'Contato iniciado',
    imagem: eletricistaImg,
  },
  {
    nome: 'Pedro Augusto',
    profissao: 'Mecânico(a)',
    servico: 'Revisão de bateria e alternador',
    data: '10/05/2025',
    status: 'Contato iniciado',
    imagem: mecanicoImg,
  },
  {
    nome: 'Ana Maria',
    profissao: 'Técnico(a) em informática',
    servico: 'Aula de informática',
    data: '24/04/2024',
    status: 'Serviço concluído',
    imagem: anaImg,
  },
  {
    nome: 'Paulo Almeida',
    profissao: 'Vidraceiro(a)',
    servico: 'Instalação de box para banheiro',
    data: '08/04/2024',
    status: 'Contato iniciado',
    imagem: pauloImg,
  },
  {
    nome: 'César Rodrigues',
    profissao: 'Barbeiro(a)',
    servico: 'Corte de cabelo',
    data: '04/03/2025',
    status: 'Serviço concluído',
    imagem: tatuadorImg,
  },
]
