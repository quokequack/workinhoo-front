import anaImg from '@/assets/images/avatares/ana-tecnica-informatica.webp'
import wellingtonImg from '@/assets/images/avatares/wellington-tatuador.webp'
import sandroImg from '@/assets/images/avatares/sandro-fotografo.webp'
import joaoImg from '@/assets/images/avatares/joao-pedreiro.webp'
import albertoImg from '@/assets/images/avatares/alberto-cozinheiro.webp'
import pauloImg from '@/assets/images/avatares/paulo-vidraceiro.webp'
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
import type {
  AvaliacaoDB,
  Banco,
  PortfolioDB,
  PrestadorDB,
  SolicitacaoDB,
  UsuarioDB,
} from '@/mocks/api/banco'
import { BAIRROS, especialidadePorNome } from '@/mocks/api/catalogo'

export const SENHA_DEMO = 'Senha@123'
export const EMAIL_PRESTADOR_DEMO = 'rafaela@workinhoo.com'
export const EMAIL_CONTRATADOR_DEMO = 'carla@workinhoo.com'

const MACEIO = 2704302
const ARAPIRACA = 2700300
const HORA = 3600000
const DIA = 24 * HORA

function atras(dias: number, horas = 0): string {
  return new Date(Date.now() - dias * DIA - horas * HORA).toISOString()
}

function bairros(cidadeId: number, nomes: string[]): number[] {
  return nomes
    .map((nome) => BAIRROS.find((b) => b.cidadeId === cidadeId && b.nome === nome)?.id)
    .filter((id): id is number => id !== undefined)
}

function esp(nome: string, precoBase: number | null, servicos: [string, number | null][]) {
  return {
    id: especialidadePorNome(nome)?.id ?? 0,
    precoBase,
    servicos: servicos.map(([n, preco]) => ({ nome: n, preco })),
  }
}

function usuario(
  uuid: string,
  nome: string,
  email: string,
  foto: string,
  is_prestador: boolean,
  contato: string,
  diasCadastro: number,
): UsuarioDB {
  return {
    uuid,
    nome,
    email,
    senha: SENHA_DEMO,
    contato,
    foto,
    is_prestador,
    email_verificado: diasCadastro > 30,
    criado_em: atras(diasCadastro),
  }
}

const SEM_PRECOS = { hora: null, diaria: null, quinzena: null, mes: null }

function criarUsuarios(): UsuarioDB[] {
  return [
    usuario(
      'u-rafaela',
      'Rafaela Pereira',
      EMAIL_PRESTADOR_DEMO,
      'https://marketplace.canva.com/4WvRU/MAEFIV4WvRU/1/tl/canva-profile-picture-of-smiling-attractive-mixed-race-woman.-MAEFIV4WvRU.jpg',
      true,
      '82991234567',
      210,
    ),
    usuario(
      'u-carla',
      'Carla Mendes',
      EMAIL_CONTRATADOR_DEMO,
      contratador02Img,
      false,
      '82998765432',
      12,
    ),
    usuario('u-ana', 'Ana Maria', 'ana@workinhoo.com', anaImg, true, '82991110001', 300),
    usuario(
      'u-wellington',
      'Wellington Soares',
      'wellington@workinhoo.com',
      wellingtonImg,
      true,
      '82991110002',
      280,
    ),
    usuario(
      'u-sandro',
      'Sandro Ribeiro',
      'sandro@workinhoo.com',
      sandroImg,
      true,
      '82991110003',
      260,
    ),
    usuario('u-joao', 'João Carlos', 'joao@workinhoo.com', joaoImg, true, '82991110004', 240),
    usuario(
      'u-alberto',
      'Alberto Ferreira',
      'alberto@workinhoo.com',
      albertoImg,
      true,
      '82991110005',
      230,
    ),
    usuario('u-paulo', 'Paulo Almeida', 'paulo@workinhoo.com', pauloImg, true, '82991110006', 200),
    usuario(
      'u-carlos',
      'Carlos Henrique',
      'carlos@workinhoo.com',
      eletricistaImg,
      true,
      '82991110007',
      190,
    ),
    usuario(
      'u-pedroa',
      'Pedro Augusto',
      'pedro.augusto@workinhoo.com',
      mecanicoImg,
      true,
      '82991110008',
      180,
    ),
    usuario(
      'u-lucia',
      'Lúcia Santos',
      'lucia@workinhoo.com',
      diaristaImg,
      true,
      '82991110009',
      170,
    ),
    usuario(
      'u-marcos',
      'Marcos Vinícius',
      'marcos@workinhoo.com',
      encanadorImg,
      true,
      '82991110010',
      160,
    ),
    usuario('u-renata', 'Renata Lima', 'renata@workinhoo.com', pintorImg, true, '82991110011', 150),
    usuario('u-fabio', 'Fábio Costa', 'fabio@workinhoo.com', pedreiroImg, true, '82991110012', 140),
    usuario(
      'u-cesar',
      'César Rodrigues',
      'cesar@workinhoo.com',
      tatuadorImg,
      true,
      '82991110013',
      130,
    ),
    usuario(
      'u-joaos',
      'João da Silva',
      'joao.silva@workinhoo.com',
      contratador01Img,
      false,
      '82992220001',
      90,
    ),
    usuario('u-maria', 'Maria das Graças', 'maria@workinhoo.com', '', false, '82992220002', 80),
    usuario(
      'u-pedrob',
      'Pedro Barbosa',
      'pedro.barbosa@workinhoo.com',
      contratador03Img,
      false,
      '82992220003',
      70,
    ),
    usuario('u-anac', 'Ana Carvalho', 'ana.carvalho@workinhoo.com', '', false, '82992220004', 60),
    usuario('u-bruno', 'Bruno Tavares', 'bruno@workinhoo.com', '', false, '82992220005', 120),
    usuario('u-juliana', 'Juliana Rocha', 'juliana@workinhoo.com', '', false, '82992220006', 110),
    usuario('u-tiago', 'Tiago Nunes', 'tiago@workinhoo.com', '', false, '82992220007', 100),
  ]
}

function prestador(
  dados: Omit<PrestadorDB, 'precosReferencia' | 'formasPagamento' | 'extras'> &
    Partial<Pick<PrestadorDB, 'precosReferencia' | 'formasPagamento' | 'extras'>>,
): PrestadorDB {
  return {
    precosReferencia: SEM_PRECOS,
    formasPagamento: ['Pix', 'Dinheiro'],
    extras: [],
    ...dados,
  }
}

function criarPrestadores(): PrestadorDB[] {
  return [
    prestador({
      id: 1,
      usuarioUuid: 'u-rafaela',
      descricao:
        'Nutricionista e personal trainer apaixonada por transformar vidas através da saúde, do movimento e da alimentação equilibrada. Atuo com acompanhamento personalizado, unindo planejamento nutricional e treinamento físico para ajudar cada aluno a alcançar seus objetivos de forma saudável, sustentável e eficiente. Trabalho com metodologias baseadas em evidências científicas, sempre com uma abordagem humanizada e adaptada à rotina de cada pessoa. Acredito que mudanças duradouras começam com pequenos passos conscientes.',
      instagram: '@rafaela_nutri',
      cidadeId: MACEIO,
      atendeCidadeToda: false,
      bairroIds: bairros(MACEIO, ['Jaraguá', 'Ponta Verde', 'Pajuçara', 'Jatiúca']),
      latitude: -9.6646,
      longitude: -35.7016,
      especialidades: [
        esp('Nutricionista', 80, [
          ['Avaliação nutricional', 80],
          ['Plano alimentar personalizado', 150],
          ['Acompanhamento mensal', 220],
        ]),
        esp('Personal Trainer', 70, [
          ['Avaliação física', 70],
          ['Treino personalizado', 120],
          ['Personal presencial', 90],
          ['Personal online', 60],
          ['Consultoria fitness', 200],
        ]),
      ],
      precosReferencia: { hora: 90, diaria: null, quinzena: 380, mes: 700 },
      formasPagamento: ['Pix', 'Cartão de crédito', 'Cartão de débito'],
      extras: [
        { nome: 'Atendimento a domicílio', preco: 30 },
        { nome: 'Bioimpedância', preco: 50 },
      ],
    }),
    prestador({
      id: 2,
      usuarioUuid: 'u-ana',
      descricao:
        'Técnica em informática há 9 anos. Formato e configuro computadores, removo vírus, monto redes Wi-Fi e dou aulas de informática básica para todas as idades, com muita paciência.',
      instagram: '@ana.techmcz',
      cidadeId: MACEIO,
      atendeCidadeToda: true,
      bairroIds: [],
      latitude: -9.6369,
      longitude: -35.701,
      especialidades: [
        esp('Técnico(a) em Informática', 60, [
          ['Formatação', 100],
          ['Remoção de vírus', 80],
          ['Configuração de rede', 90],
          ['Aula de informática', 60],
        ]),
      ],
      precosReferencia: { hora: 60, diaria: 350, quinzena: null, mes: null },
    }),
    prestador({
      id: 3,
      usuarioUuid: 'u-wellington',
      descricao:
        'Tatuador especializado em fineline, blackwork e realismo. Estúdio próprio com todo o material descartável e esterilizado. Também faço flash days com preço fechado.',
      instagram: '@wellington.ink',
      cidadeId: MACEIO,
      atendeCidadeToda: true,
      bairroIds: [],
      latitude: -9.6597,
      longitude: -35.729,
      especialidades: [
        esp('Tatuador(a)', 150, [
          ['Flash', 150],
          ['Fineline', 250],
          ['Blackwork', 400],
          ['Realismo', 600],
        ]),
      ],
      formasPagamento: ['Pix', 'Cartão de crédito'],
    }),
    prestador({
      id: 4,
      usuarioUuid: 'u-sandro',
      descricao:
        'Fotógrafo de eventos, ensaios e produtos. Entrego as fotos tratadas em até 7 dias, com galeria online para você baixar e compartilhar.',
      instagram: '@sandroribeiro.foto',
      cidadeId: MACEIO,
      atendeCidadeToda: true,
      bairroIds: [],
      latitude: -9.6464,
      longitude: -35.7375,
      especialidades: [
        esp('Fotógrafo(a)', 250, [
          ['Ensaio individual', 250],
          ['Aniversário', 600],
          ['Fotos de produto', 300],
        ]),
        esp('Videomaker', 400, [['Vídeo de evento', 800]]),
      ],
    }),
    prestador({
      id: 5,
      usuarioUuid: 'u-joao',
      descricao:
        'Pedreiro com 15 anos de experiência em reformas, construção de muros, contrapiso e assentamento de cerâmica. Trabalho limpo e dentro do prazo combinado.',
      instagram: '',
      cidadeId: MACEIO,
      atendeCidadeToda: false,
      bairroIds: bairros(MACEIO, [
        'Benedito Bentes',
        'Antares',
        'Serraria',
        'Tabuleiro do Martins',
        'Clima Bom',
      ]),
      latitude: -9.58,
      longitude: -35.73,
      especialidades: [
        esp('Pedreiro(a)', 180, [
          ['Reforma de banheiro', 1800],
          ['Contrapiso', 45],
          ['Assentamento de cerâmica', 50],
        ]),
        esp('Azulejista', 50, [['Revestimento de parede', 55]]),
      ],
      precosReferencia: { hora: null, diaria: 180, quinzena: 2200, mes: null },
      formasPagamento: ['Pix', 'Dinheiro'],
    }),
    prestador({
      id: 6,
      usuarioUuid: 'u-alberto',
      descricao:
        'Cozinheiro para festas e eventos. Faço buffet, almoços de família e marmitas da semana com cardápio montado junto com você.',
      instagram: '@chefalberto',
      cidadeId: MACEIO,
      atendeCidadeToda: true,
      bairroIds: [],
      latitude: -9.6669,
      longitude: -35.7128,
      especialidades: [
        esp('Cozinheiro(a)', 200, [
          ['Buffet para festa', 45],
          ['Marmitas da semana', 180],
          ['Almoço em casa', 250],
        ]),
      ],
      extras: [{ nome: 'Garçom', preco: 150 }],
    }),
    prestador({
      id: 7,
      usuarioUuid: 'u-paulo',
      descricao:
        'Vidraceiro: box de banheiro, espelhos, janelas e portas de vidro temperado. Medição e orçamento sem compromisso.',
      instagram: '@paulovidros',
      cidadeId: MACEIO,
      atendeCidadeToda: true,
      bairroIds: [],
      latitude: -9.62,
      longitude: -35.735,
      especialidades: [
        esp('Vidraceiro(a)', 350, [
          ['Box de banheiro', 850],
          ['Espelho sob medida', 350],
          ['Janela de vidro', 600],
        ]),
      ],
    }),
    prestador({
      id: 8,
      usuarioUuid: 'u-carlos',
      descricao:
        'Eletricista residencial e predial. Instalação de tomadas, chuveiros, quadros de distribuição e revisão completa da parte elétrica, sempre seguindo a norma.',
      instagram: '@carloseletrica',
      cidadeId: MACEIO,
      atendeCidadeToda: false,
      bairroIds: bairros(MACEIO, [
        'Farol',
        'Pinheiro',
        'Gruta de Lourdes',
        'Jatiúca',
        'Ponta Verde',
        'Poço',
        'Centro',
      ]),
      latitude: -9.6464,
      longitude: -35.7375,
      especialidades: [
        esp('Eletricista', 120, [
          ['Instalação de chuveiro', 120],
          ['Troca de quadro', 450],
          ['Revisão elétrica', 300],
        ]),
        esp('Instalador(a) de Ar-Condicionado', 350, [['Instalação de split', 400]]),
      ],
      precosReferencia: { hora: 80, diaria: 350, quinzena: null, mes: null },
      formasPagamento: ['Pix', 'Dinheiro', 'Cartão de débito'],
    }),
    prestador({
      id: 9,
      usuarioUuid: 'u-pedroa',
      descricao:
        'Mecânico de carros e motos. Revisão, troca de óleo, freios e parte elétrica. Atendo na oficina ou vou até você para serviços rápidos.',
      instagram: '',
      cidadeId: MACEIO,
      atendeCidadeToda: true,
      bairroIds: [],
      latitude: -9.608,
      longitude: -35.728,
      especialidades: [
        esp('Mecânico(a)', 100, [
          ['Revisão completa', 350],
          ['Troca de óleo', 100],
          ['Bateria e alternador', 180],
        ]),
      ],
    }),
    prestador({
      id: 10,
      usuarioUuid: 'u-lucia',
      descricao:
        'Diarista há 12 anos, de confiança e com referências. Faço limpeza completa, passo roupa e organizo armários.',
      instagram: '',
      cidadeId: MACEIO,
      atendeCidadeToda: false,
      bairroIds: bairros(MACEIO, [
        'Jatiúca',
        'Ponta Verde',
        'Pajuçara',
        'Mangabeiras',
        'Cruz das Almas',
        'Stella Maris',
      ]),
      latitude: -9.6514,
      longitude: -35.7044,
      especialidades: [
        esp('Diarista', 160, [
          ['Faxina completa', 180],
          ['Passar roupa', 100],
        ]),
        esp('Personal Organizer', 200, [['Organização de armários', 220]]),
      ],
      precosReferencia: { hora: null, diaria: 160, quinzena: null, mes: 1300 },
      formasPagamento: ['Pix', 'Dinheiro'],
    }),
    prestador({
      id: 11,
      usuarioUuid: 'u-marcos',
      descricao:
        'Encanador para vazamentos, desentupimentos e instalação de caixa d’água, torneiras e aquecedores.',
      instagram: '@marcos.hidraulica',
      cidadeId: MACEIO,
      atendeCidadeToda: true,
      bairroIds: [],
      latitude: -9.637,
      longitude: -35.718,
      especialidades: [
        esp('Encanador(a)', 90, [
          ['Conserto de vazamento', 120],
          ['Desentupimento', 150],
          ['Instalação de caixa d’água', 300],
        ]),
      ],
    }),
    prestador({
      id: 12,
      usuarioUuid: 'u-renata',
      descricao:
        'Pintora residencial e comercial. Textura, grafiato, pintura de fachada e acabamento caprichado, com proteção de móveis e piso.',
      instagram: '@renatapinturas',
      cidadeId: MACEIO,
      atendeCidadeToda: true,
      bairroIds: [],
      latitude: -9.629,
      longitude: -35.74,
      especialidades: [
        esp('Pintor(a)', 25, [
          ['Pintura interna (m²)', 25],
          ['Textura (m²)', 35],
          ['Fachada', 1200],
        ]),
      ],
      precosReferencia: { hora: null, diaria: 200, quinzena: null, mes: null },
    }),
    prestador({
      id: 13,
      usuarioUuid: 'u-fabio',
      descricao:
        'Pedreiro e eletricista em Arapiraca. Pequenas obras, reformas e manutenção elétrica para casas e comércios.',
      instagram: '',
      cidadeId: ARAPIRACA,
      atendeCidadeToda: true,
      bairroIds: [],
      latitude: -9.7525,
      longitude: -36.6611,
      especialidades: [
        esp('Pedreiro(a)', 150, [['Pequenas reformas', 500]]),
        esp('Eletricista', 100, [['Manutenção elétrica', 150]]),
      ],
    }),
    prestador({
      id: 14,
      usuarioUuid: 'u-cesar',
      descricao:
        'Barbeiro com atendimento no salão ou a domicílio. Corte, barba, sobrancelha e pigmentação.',
      instagram: '@cesarbarber',
      cidadeId: MACEIO,
      atendeCidadeToda: false,
      bairroIds: bairros(MACEIO, ['Jacintinho', 'Feitosa', 'Barro Duro', 'Serraria']),
      latitude: -9.625,
      longitude: -35.72,
      especialidades: [
        esp('Barbeiro(a)', 35, [
          ['Corte de cabelo', 35],
          ['Barba', 25],
          ['Pigmentação', 50],
        ]),
      ],
    }),
  ]
}

function criarPortfolio(): PortfolioDB[] {
  const rafaela: [string, string, string, string[], number][] = [
    [
      'food1',
      'Marmitas Fitness',
      'Marmitas preparadas com alimentos balanceados, incluindo legumes, proteínas e salada colorida.',
      ['Avaliação nutricional', 'Plano alimentar personalizado'],
      60,
    ],
    [
      'food2',
      'Refeições Balanceadas',
      'Organização de refeições práticas para rotina alimentar com foco em equilíbrio, saciedade e constância.',
      ['Plano alimentar personalizado'],
      58,
    ],
    [
      'fitness3',
      'Transformação Corporal',
      'Evolução física acompanhada com ajustes alimentares e acompanhamento mensal orientado por objetivos.',
      ['Acompanhamento mensal'],
      80,
    ],
    [
      'gym1',
      'Treino Personalizado',
      'Sessão com foco em execução correta, progressão de carga e adaptação ao perfil do aluno.',
      ['Treino personalizado', 'Personal presencial'],
      30,
    ],
    [
      'gym2',
      'Musculação Orientada',
      'Planejamento e acompanhamento de treino voltado para ganho de força, hipertrofia e consistência.',
      ['Treino personalizado'],
      28,
    ],
    [
      'gym3',
      'Consultoria Fitness Online',
      'Atendimento remoto com direcionamento estratégico para treinos, rotina e evolução física.',
      ['Consultoria fitness', 'Personal online'],
      120,
    ],
    [
      'gym5',
      'Exercício Funcional',
      'Treinamento funcional com foco em mobilidade, resistência e condicionamento para diferentes objetivos.',
      ['Personal presencial'],
      40,
    ],
  ]

  const itens: PortfolioDB[] = rafaela.map(([seed, titulo, descricao, categorias, dias], i) => ({
    id: `p1-${i + 1}`,
    prestadorId: 1,
    titulo,
    descricao,
    imagem: `https://picsum.photos/seed/${seed}/600/600`,
    categorias,
    criadoEm: atras(dias),
  }))

  const outros: [number, string, string, string, string[]][] = [
    [
      8,
      'Quadro de distribuição',
      'Troca completa do quadro com disjuntores novos e identificação dos circuitos.',
      eletricistaImg,
      ['Troca de quadro'],
    ],
    [
      9,
      'Revisão de motor',
      'Revisão completa com troca de correias e velas.',
      mecanicoImg,
      ['Revisão completa'],
    ],
    [
      3,
      'Fechamento de braço',
      'Blackwork com sombreamento suave, feito em três sessões.',
      tatuadorImg,
      ['Blackwork'],
    ],
    [
      10,
      'Faxina pós-obra',
      'Limpeza pesada de apartamento depois da reforma.',
      diaristaImg,
      ['Faxina completa'],
    ],
    [
      11,
      'Troca de encanamento',
      'Substituição de canos antigos da cozinha por PVC.',
      encanadorImg,
      ['Conserto de vazamento'],
    ],
    [
      5,
      'Muro com reboco',
      'Construção de muro de 12 metros com reboco e pintura.',
      pedreiroImg,
      ['Reforma de banheiro'],
    ],
    [
      12,
      'Sala com textura',
      'Parede da sala com textura em tom areia.',
      pintorImg,
      ['Textura (m²)'],
    ],
  ]

  outros.forEach(([prestadorId, titulo, descricao, imagem, categorias], i) => {
    itens.push({
      id: `p${prestadorId}-${i + 1}`,
      prestadorId,
      titulo,
      descricao,
      imagem,
      categorias,
      criadoEm: atras(20 + i * 9),
    })
  })

  return itens
}

function criarSolicitacoes(): SolicitacaoDB[] {
  const base = {
    servico: null,
    anexos: [],
    resposta: null,
    decididaEm: null,
    finalizadaEm: null,
    canceladaEm: null,
  }

  return [
    {
      ...base,
      id: 1,
      contratadorUuid: 'u-carla',
      prestadorId: 1,
      especialidade: 'Nutricionista',
      servico: 'Plano alimentar personalizado',
      descricao:
        'Quero montar um plano alimentar para perder uns 5 kg até o meio do ano, sem cortar o café da tarde.',
      bairro: 'Ponta Verde',
      cidade: 'Maceió',
      horarios: ['Manhã', 'Noite'],
      status: 'aguardando',
      criadaEm: atras(0, 5),
    },
    {
      ...base,
      id: 2,
      contratadorUuid: 'u-carla',
      prestadorId: 8,
      especialidade: 'Eletricista',
      servico: 'Instalação de chuveiro',
      descricao: 'O chuveiro do banheiro social queimou e quero trocar por um de 7500 W.',
      bairro: 'Jatiúca',
      cidade: 'Maceió',
      horarios: ['Tarde'],
      status: 'respondida',
      criadaEm: atras(3),
      resposta: {
        valor: 180,
        observacao:
          'Inclui a troca da fiação até o quadro, que precisa ser de 6 mm para esse chuveiro. O chuveiro fica por sua conta.',
        respondidaEm: atras(2, 20),
      },
    },
    {
      ...base,
      id: 3,
      contratadorUuid: 'u-carla',
      prestadorId: 5,
      especialidade: 'Pedreiro(a)',
      servico: 'Reforma de banheiro',
      descricao: 'Trocar o piso e o revestimento do banheiro da suíte, cerca de 4 m².',
      bairro: 'Jatiúca',
      cidade: 'Maceió',
      horarios: ['Manhã', 'Tarde'],
      status: 'aceita',
      criadaEm: atras(9),
      resposta: {
        valor: 1650,
        observacao:
          'Mão de obra para retirada do piso antigo, contrapiso e assentamento. Prazo de 5 dias.',
        respondidaEm: atras(8),
      },
      decididaEm: atras(7),
    },
    {
      ...base,
      id: 4,
      contratadorUuid: 'u-carla',
      prestadorId: 2,
      especialidade: 'Técnico(a) em Informática',
      servico: 'Formatação',
      descricao: 'Notebook muito lento, quero formatar e instalar o pacote Office.',
      bairro: 'Jatiúca',
      cidade: 'Maceió',
      horarios: ['Noite'],
      status: 'concluida',
      criadaEm: atras(22),
      resposta: {
        valor: 120,
        observacao: 'Com backup dos arquivos antes.',
        respondidaEm: atras(21),
      },
      decididaEm: atras(21),
      finalizadaEm: atras(18),
    },
    {
      ...base,
      id: 5,
      contratadorUuid: 'u-carla',
      prestadorId: 10,
      especialidade: 'Diarista',
      servico: 'Faxina completa',
      descricao: 'Faxina completa em apartamento de 2 quartos antes de uma visita da família.',
      bairro: 'Jatiúca',
      cidade: 'Maceió',
      horarios: ['Manhã'],
      status: 'concluida',
      criadaEm: atras(45),
      resposta: { valor: 180, observacao: 'Levo os produtos de limpeza.', respondidaEm: atras(44) },
      decididaEm: atras(44),
      finalizadaEm: atras(40),
    },
    {
      ...base,
      id: 6,
      contratadorUuid: 'u-carla',
      prestadorId: 7,
      especialidade: 'Vidraceiro(a)',
      servico: 'Box de banheiro',
      descricao: 'Box de vidro temperado incolor para banheiro de 1,20 m.',
      bairro: 'Jatiúca',
      cidade: 'Maceió',
      horarios: ['Tarde'],
      status: 'recusada',
      criadaEm: atras(32),
      resposta: {
        valor: 1100,
        observacao: 'Vidro de 8 mm com ferragens em alumínio.',
        respondidaEm: atras(31),
      },
      decididaEm: atras(30),
    },
    {
      ...base,
      id: 7,
      contratadorUuid: 'u-carla',
      prestadorId: 3,
      especialidade: 'Tatuador(a)',
      servico: 'Fineline',
      descricao: 'Tatuagem pequena de ramo de oliveira no antebraço.',
      bairro: 'Jatiúca',
      cidade: 'Maceió',
      horarios: ['Tarde'],
      status: 'cancelada',
      criadaEm: atras(16),
      canceladaEm: atras(15),
    },
    {
      ...base,
      id: 8,
      contratadorUuid: 'u-joaos',
      prestadorId: 1,
      especialidade: 'Nutricionista',
      servico: 'Acompanhamento mensal',
      descricao: 'Gostaria de acompanhamento nutricional para emagrecimento durante 3 meses.',
      bairro: 'Jaraguá',
      cidade: 'Maceió',
      horarios: ['Manhã'],
      status: 'aguardando',
      criadaEm: atras(1, 3),
    },
    {
      ...base,
      id: 9,
      contratadorUuid: 'u-maria',
      prestadorId: 1,
      especialidade: 'Personal Trainer',
      servico: 'Personal presencial',
      descricao: 'Preciso de um personal para treinos funcionais 3 vezes por semana.',
      bairro: 'Pajuçara',
      cidade: 'Maceió',
      horarios: ['Tarde'],
      status: 'respondida',
      criadaEm: atras(4),
      resposta: {
        valor: 360,
        observacao: 'Pacote mensal com 12 aulas de 1 hora, na orla ou no seu condomínio.',
        respondidaEm: atras(3, 12),
      },
    },
    {
      ...base,
      id: 10,
      contratadorUuid: 'u-pedrob',
      prestadorId: 1,
      especialidade: 'Nutricionista',
      servico: 'Plano alimentar personalizado',
      descricao: 'Quero melhorar minha alimentação para ganho de massa muscular.',
      bairro: 'Ponta Verde',
      cidade: 'Maceió',
      horarios: ['Manhã'],
      status: 'aceita',
      criadaEm: atras(11),
      resposta: {
        valor: 150,
        observacao: 'Consulta, bioimpedância e plano em PDF.',
        respondidaEm: atras(10),
      },
      decididaEm: atras(9),
    },
    {
      ...base,
      id: 11,
      contratadorUuid: 'u-anac',
      prestadorId: 1,
      especialidade: 'Personal Trainer',
      servico: 'Treino personalizado',
      descricao: 'Busco personal para treinos em academia, com foco em condicionamento físico.',
      bairro: 'Jatiúca',
      cidade: 'Maceió',
      horarios: ['Noite'],
      status: 'concluida',
      criadaEm: atras(30),
      resposta: {
        valor: 120,
        observacao: 'Planilha de treino para 8 semanas.',
        respondidaEm: atras(29),
      },
      decididaEm: atras(29),
      finalizadaEm: atras(26),
    },
  ]
}

const TEXTOS: [number, string, string[]][] = [
  [
    5,
    'Profissional incrível, pontual e muito caprichoso. Recomendo de olhos fechados!',
    ['Pontual', 'Recomendo'],
  ],
  [
    5,
    'Resolveu meu problema rapidinho e ainda explicou tudo com calma.',
    ['Serviço rápido', 'Resolveu o problema'],
  ],
  [4, 'Ótimo atendimento, só atrasou um pouco no primeiro dia.', ['Educado(a)']],
  [5, 'Preço justo e trabalho bem feito. Já chamei de novo.', ['Preço justo', 'Recomendo']],
  [4, 'Muito educado e cuidadoso com a casa. Voltarei a contratar.', ['Educado(a)']],
  [3, 'Fez o serviço, mas a comunicação poderia ser melhor.', []],
  [5, 'Excelente! Superou o que eu esperava.', ['Recomendo']],
]

const AVALIADORES = ['u-bruno', 'u-juliana', 'u-tiago', 'u-joaos', 'u-pedrob', 'u-maria', 'u-anac']

const NOTAS_POR_PRESTADOR: Record<number, number[]> = {
  2: [0, 1, 3, 6, 0, 1],
  3: [6, 0, 3, 1, 4],
  4: [0, 6, 1, 4, 2],
  5: [3, 1, 0, 4, 6, 2, 0],
  6: [6, 0, 3, 1],
  7: [2, 4, 5, 0],
  8: [0, 1, 3, 6, 4],
  9: [1, 2, 3, 0],
  10: [0, 6, 4],
  11: [2, 5, 4, 0],
  12: [0, 3, 6, 1, 4],
  13: [1, 2],
  14: [0, 3, 6],
}

function criarAvaliacoes(prestadores: PrestadorDB[]): AvaliacaoDB[] {
  const lista: AvaliacaoDB[] = []
  let id = 1

  const rafaela: [string, number, string, string[], number][] = [
    [
      'u-bruno',
      5,
      'A melhor nutricionista que já passei! O plano alimentar foi super fácil de seguir e consegui perder 8 kg sem passar fome.',
      ['Recomendo', 'Resolveu o problema'],
      34,
    ],
    [
      'u-juliana',
      4,
      'Treinos dinâmicos e motivadores. Em poucos meses consegui melhorar muito meu condicionamento físico.',
      ['Educado(a)'],
      50,
    ],
    [
      'u-tiago',
      5,
      'Excelente profissional! As orientações nutricionais me ajudaram bastante na minha rotina corrida.',
      ['Pontual', 'Recomendo'],
      70,
    ],
    ['u-joaos', 3, 'Atendimento ok, mas achei que o retorno poderia ser mais rápido.', [], 95],
    [
      'u-maria',
      4,
      'Atendimento muito atencioso e personalizado. Já indiquei para várias amigas.',
      ['Educado(a)', 'Recomendo'],
      120,
    ],
  ]

  rafaela.forEach(([autorUuid, nota, texto, tags, dias]) => {
    lista.push({
      id: id++,
      solicitacaoId: null,
      autorUuid,
      alvoUuid: 'u-rafaela',
      alvo: 'prestador',
      nota,
      texto,
      tags,
      criadaEm: atras(dias),
    })
  })

  Object.entries(NOTAS_POR_PRESTADOR).forEach(([prestadorId, indices]) => {
    const alvoUuid = prestadores.find((p) => p.id === Number(prestadorId))?.usuarioUuid ?? ''
    indices.forEach((indice, i) => {
      const [nota, texto, tags] = TEXTOS[indice] ?? TEXTOS[0]!
      lista.push({
        id: id++,
        solicitacaoId: null,
        autorUuid: AVALIADORES[(i + Number(prestadorId)) % AVALIADORES.length] ?? 'u-bruno',
        alvoUuid,
        alvo: 'prestador',
        nota,
        texto,
        tags,
        criadaEm: atras(15 + i * 17 + Number(prestadorId)),
      })
    })
  })

  lista.push(
    {
      id: id++,
      solicitacaoId: 5,
      autorUuid: 'u-carla',
      alvoUuid: 'u-lucia',
      alvo: 'prestador',
      nota: 5,
      texto: 'A Lúcia deixou o apartamento brilhando. Muito organizada e simpática.',
      tags: ['Pontual', 'Recomendo'],
      criadaEm: atras(39),
    },
    {
      id: id++,
      solicitacaoId: 5,
      autorUuid: 'u-lucia',
      alvoUuid: 'u-carla',
      alvo: 'contratador',
      nota: 5,
      texto: 'Cliente educada, deixou tudo preparado e pagou certinho.',
      tags: ['Educado(a)', 'Pagou em dia'],
      criadaEm: atras(39),
    },
    {
      id: id++,
      solicitacaoId: 11,
      autorUuid: 'u-anac',
      alvoUuid: 'u-rafaela',
      alvo: 'prestador',
      nota: 5,
      texto: 'Planilha muito bem montada e ela acompanhou minha evolução de perto.',
      tags: ['Recomendo', 'Resolveu o problema'],
      criadaEm: atras(25),
    },
  )

  return lista
}

export function criarSemente(): Banco {
  const prestadores = criarPrestadores()
  return {
    versao: 1,
    usuarios: criarUsuarios(),
    prestadores,
    portfolio: criarPortfolio(),
    solicitacoes: criarSolicitacoes(),
    avaliacoes: criarAvaliacoes(prestadores),
    notificacoesLidas: {},
  }
}
