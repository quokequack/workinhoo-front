<script setup lang="ts">
import LayoutAdaptavel from '@/components/layout/LayoutAdaptavel.vue'
import PaginaInterna from '@/components/comum/PaginaInterna.vue'
import DocumentoInstitucional, {
  type SecaoDocumento,
} from '@/components/institucional/DocumentoInstitucional.vue'

const SECOES: SecaoDocumento[] = [
  {
    id: 'aceitacao',
    titulo: 'Aceitação dos termos',
    paragrafos: [
      'Ao criar uma conta ou usar a Workinhoo, você concorda com estes Termos de Uso. Se não concordar com alguma regra, não utilize a plataforma.',
      'Podemos atualizar estes termos para refletir melhorias no serviço. Quando isso acontecer, avisaremos pela própria plataforma.',
    ],
  },
  {
    id: 'servico',
    titulo: 'O que a Workinhoo faz',
    paragrafos: [
      'A Workinhoo conecta pessoas que precisam de um serviço (contratantes) a profissionais locais (prestadores). Nós facilitamos o contato, o envio de orçamentos e o registro do serviço concluído.',
      'A Workinhoo não executa os serviços, não emprega os prestadores e não intermedeia pagamentos. Valores, prazos e condições são combinados diretamente entre as partes.',
    ],
  },
  {
    id: 'conta',
    titulo: 'Sua conta',
    paragrafos: [
      'Para usar a plataforma você precisa ter 18 anos ou mais e manter seus dados verdadeiros e atualizados.',
    ],
    itens: [
      'Você é responsável por manter sua senha em segredo.',
      'Uma pessoa pode ter apenas uma conta, que pode ser usada para contratar e prestar serviços.',
      'Contas com informações falsas ou uso indevido podem ser suspensas.',
    ],
  },
  {
    id: 'prestadores',
    titulo: 'Regras para prestadores',
    paragrafos: ['Ao ativar seu perfil profissional, você se compromete a:'],
    itens: [
      'Anunciar apenas serviços que você está habilitado(a) a executar.',
      'Publicar no portfólio somente fotos de trabalhos feitos por você.',
      'Responder às solicitações com orçamentos claros e honestos.',
      'Marcar o serviço como concluído apenas depois de finalizá-lo.',
    ],
  },
  {
    id: 'contratantes',
    titulo: 'Regras para contratantes',
    paragrafos: ['Ao pedir um orçamento, você se compromete a:'],
    itens: [
      'Descrever o serviço com informações reais e suficientes.',
      'Responder ao orçamento recebido, aceitando ou recusando.',
      'Tratar o profissional com respeito e cumprir o que foi combinado.',
    ],
  },
  {
    id: 'avaliacoes',
    titulo: 'Avaliações',
    paragrafos: [
      'Avaliações só podem ser feitas após um serviço concluído pela plataforma, uma vez por solicitação. Elas devem refletir uma experiência real.',
      'Removemos avaliações com ofensas, dados pessoais de terceiros ou conteúdo que não tenha relação com o serviço.',
    ],
  },
  {
    id: 'responsabilidade',
    titulo: 'Limites de responsabilidade',
    paragrafos: [
      'A qualidade, a segurança e o pagamento do serviço são responsabilidade das partes envolvidas. Recomendamos conferir avaliações, portfólio e combinar tudo por escrito antes de começar.',
    ],
  },
  {
    id: 'encerramento',
    titulo: 'Encerramento da conta',
    paragrafos: [
      'Você pode excluir sua conta a qualquer momento em Configurações. Podemos encerrar contas que descumpram estes termos.',
    ],
  },
]
</script>

<template>
  <LayoutAdaptavel>
    <PaginaInterna
      titulo="Termos de uso"
      sobretitulo="Institucional"
      subtitulo="As regras que mantêm a Workinhoo justa e segura para quem contrata e para quem presta serviços."
    >
      <DocumentoInstitucional :secoes="SECOES" atualizado-em="1º de dezembro de 2026" />
    </PaginaInterna>
  </LayoutAdaptavel>
</template>
