<script setup lang="ts">
import LayoutAdaptavel from '@/components/layout/LayoutAdaptavel.vue'
import PaginaInterna from '@/components/comum/PaginaInterna.vue'
import DocumentoInstitucional, {
  type SecaoDocumento,
} from '@/components/institucional/DocumentoInstitucional.vue'

const SECOES: SecaoDocumento[] = [
  {
    id: 'dados-coletados',
    titulo: 'Quais dados coletamos',
    paragrafos: ['Coletamos apenas o necessário para a plataforma funcionar:'],
    itens: [
      'Dados de cadastro: nome, e-mail, telefone e foto de perfil.',
      'Dados profissionais: especialidades, descrição, cidade, bairros atendidos, preços e portfólio.',
      'Dados de uso: solicitações, orçamentos, avaliações e notificações.',
      'Localização aproximada, somente quando você escolhe usá-la na busca ou marca um ponto no mapa.',
    ],
  },
  {
    id: 'uso',
    titulo: 'Como usamos seus dados',
    paragrafos: [
      'Usamos seus dados para exibir seu perfil, encontrar profissionais próximos, enviar orçamentos, gerar recibos e manter sua conta segura.',
      'Não vendemos seus dados e não usamos suas informações para publicidade de terceiros.',
    ],
  },
  {
    id: 'compartilhamento',
    titulo: 'O que fica visível para outras pessoas',
    paragrafos: [
      'Seu nome, foto, especialidades e avaliações aparecem para outros usuários. Seu telefone só é liberado para a outra parte depois que um orçamento é aceito.',
    ],
  },
  {
    id: 'direitos',
    titulo: 'Seus direitos (LGPD)',
    paragrafos: ['De acordo com a Lei Geral de Proteção de Dados, você pode a qualquer momento:'],
    itens: [
      'Acessar e corrigir seus dados em Configurações.',
      'Excluir sua conta e os dados associados.',
      'Pedir informações sobre o tratamento dos seus dados pelo e-mail de contato.',
    ],
  },
  {
    id: 'seguranca',
    titulo: 'Segurança',
    paragrafos: [
      'Senhas são armazenadas de forma criptografada e o acesso é protegido por sessão. Mesmo assim, nenhum sistema é totalmente imune; por isso, use uma senha forte e exclusiva.',
    ],
  },
  {
    id: 'contato',
    titulo: 'Fale com a gente',
    paragrafos: ['Dúvidas sobre privacidade podem ser enviadas para workinhoo@gmail.com.'],
  },
]
</script>

<template>
  <LayoutAdaptavel>
    <PaginaInterna
      titulo="Política de privacidade"
      sobretitulo="Institucional"
      subtitulo="Transparência sobre quais dados usamos, por que usamos e como você controla suas informações."
    >
      <DocumentoInstitucional :secoes="SECOES" atualizado-em="1º de dezembro de 2026" />
    </PaginaInterna>
  </LayoutAdaptavel>
</template>
