import joaoImg from '@/assets/images/avatares/joao-pedreiro.webp'
import wellingtonImg from '@/assets/images/avatares/wellington-tatuador.webp'
import sandroImg from '@/assets/images/avatares/sandro-fotografo.webp'
import albertoImg from '@/assets/images/avatares/alberto-cozinheiro.webp'
import contratador01Img from '@/assets/images/avatares/contratador-01.webp'
import contratador02Img from '@/assets/images/avatares/contratador-02.webp'
import contratador03Img from '@/assets/images/avatares/contratador-03.webp'
import eletricistaImg from '@/assets/images/servicos/eletricista.webp'
import mecanicoImg from '@/assets/images/servicos/mecanico.webp'
import tatuadorImg from '@/assets/images/servicos/tatuador.webp'
import diaristaImg from '@/assets/images/servicos/diarista.webp'
import encanadorImg from '@/assets/images/servicos/encanador.webp'
import pedreiroImg from '@/assets/images/servicos/pedreiro.webp'
import pintorImg from '@/assets/images/servicos/pintor.webp'

export const usuario = {
  nome: 'Rafaela',
  avaliacao: 4.0,
  bairros: 4,
  especialidades: 2,
}

export const solicitacoes = [
  {
    clienteNome: 'João da Silva',
    servicoSolicitado: 'Nutricionista',
    dataRecebida: '26/05/2026',
    status: 'Aguardando resposta',
    imagem: contratador01Img,
    localAtendimento: 'Jaraguá, Maceió',
    faixaHorario: 'Manhã',
    descricao: 'Gostaria de acompanhamento nutricional para emagrecimento durante 3 meses.',
  },
  {
    clienteNome: 'Maria das Graças',
    servicoSolicitado: 'Personal Trainer',
    dataRecebida: '20/05/2026',
    status: 'Aguardando resposta',
    imagem: contratador02Img,
    localAtendimento: 'Farol, Maceió',
    faixaHorario: 'Tarde',
    descricao: 'Preciso de um personal para treinos funcionais 3x por semana.',
  },
  {
    clienteNome: 'Pedro Barbosa',
    servicoSolicitado: 'Nutricionista',
    dataRecebida: '26/04/2026',
    status: 'Aguardando resposta',
    imagem: contratador03Img,
    localAtendimento: 'Ponta Verde, Maceió',
    faixaHorario: 'Manhã',
    descricao: 'Quero melhorar minha alimentação para ganho de massa muscular.',
  },
  {
    clienteNome: 'Ana Carvalho',
    servicoSolicitado: 'Personal Trainer',
    dataRecebida: '15/04/2026',
    status: 'Aguardando resposta',
    imagem: contratador03Img,
    localAtendimento: 'Jatiúca, Maceió',
    faixaHorario: 'Noite',
    descricao: 'Busco personal para treinos em academia, com foco em condicionamento físico.',
  },
]

export const servicos = [
  {
    especialidade: 'Nutricionista',
    corIcone: '#F8954A',
    corFundo: '#FEF3EA',
    subservicos: [
      'Avaliação nutricional',
      'Plano alimentar personalizado',
      'Acompanhamento mensal',
    ],
  },
  {
    especialidade: 'Personal Trainer',
    corIcone: '#F8BA4F',
    corFundo: '#FEF9EA',
    subservicos: [
      'Avaliação física',
      'Treino personalizado',
      'Personal presencial',
      'Personal online',
      'Consultoria fitness',
    ],
  },
]

export const portfolioFotos = [
  { imagem: eletricistaImg, alt: 'Trabalho 1' },
  { imagem: mecanicoImg, alt: 'Trabalho 2' },
  { imagem: tatuadorImg, alt: 'Trabalho 3' },
  { imagem: diaristaImg, alt: 'Trabalho 4' },
  { imagem: encanadorImg, alt: 'Trabalho 5' },
  { imagem: pedreiroImg, alt: 'Trabalho 6' },
  { imagem: pintorImg, alt: 'Trabalho 7' },
  { imagem: eletricistaImg, alt: 'Trabalho 8' },
]

export const avaliacoes = [
  {
    id: 1,
    nota: 2,
    texto:
      'A melhor nutricionista que já consultei! Conseguiu me ajudar a perder 8kg de forma saudável e meu condicionamento físico melhorou muito.',
    autor: 'Igor Rocha',
    avatarUrl: joaoImg,
    data: '26/05/2026',
  },
  {
    id: 2,
    nota: 5,
    texto:
      'Profissional incrível que me ajudou a regular minha alimentação em poucos meses. Consegui melhorar meu condicionamento físico de forma consistente.',
    autor: 'Eduardo Calado',
    avatarUrl: albertoImg,
    data: '20/05/2026',
  },
  {
    id: 3,
    nota: 5,
    texto:
      'Excelente profissional de nutrição e treinamento. As orientações nutricionais me ajudaram muito a alcançar meus objetivos pessoais.',
    autor: 'Maria Luiza',
    avatarUrl: sandroImg,
    data: '15/04/2026',
  },
  {
    id: 4,
    nota: 4,
    texto:
      'Atendimento muito atencioso e personalizado. Já indiquei para várias amigas que também precisavam de ajuda com alimentação.',
    autor: 'Andressa Abreu',
    avatarUrl: wellingtonImg,
    data: '10/03/2026',
  },
  {
    id: 5,
    nota: 5,
    texto:
      'Resultado incrível em pouco tempo! A profissional é muito dedicada e o plano alimentar foi completamente adaptado à minha rotina.',
    autor: 'Isaque Braga',
    avatarUrl: contratador01Img,
    data: '05/02/2026',
  },
]
