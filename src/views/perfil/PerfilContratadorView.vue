<script setup lang="ts">
import ErroCarregamento from '@/components/comum/ErroCarregamento.vue'

import { computed, onMounted, ref } from 'vue'
import LayoutLogado from '@/components/layout/LayoutLogado.vue'
import EsqueletoCarregando from '@/components/comum/EsqueletoCarregando.vue'
import EstadoVazio from '@/components/comum/EstadoVazio.vue'
import CabecalhoPerfil from '@/components/perfil/CabecalhoPerfil.vue'
import CabecalhoSecao from '@/components/inicio/CabecalhoSecao.vue'
import CartaoSolicitacao from '@/components/solicitacao/CartaoSolicitacao.vue'
import ResumoAvaliacoes from '@/components/avaliacao/ResumoAvaliacoes.vue'
import CarrosselDepoimentos from '@/components/avaliacao/CarrosselDepoimentos.vue'
import { buscarResumoContratador, listarAvaliacoesRecebidas } from '@/services/perfil'
import { listarSolicitacoes } from '@/services/solicitacoes'
import { useAoAlterarDados } from '@/composables/useAoAlterarDados'
import { useAuthStore } from '@/stores/auth'
import type { Avaliacao } from '@/types/prestador'
import type { Solicitacao } from '@/types/solicitacao'
import type { ResumoContratador } from '@/types/usuario'
import { fotoOuAvatar } from '@/utils/avatar'
import { formatarMesAno } from '@/utils/datas'
import { formatarTelefone } from '@/utils/formatos'
import solicitacoesVazioImg from '@/assets/images/ilustracoes/solicitacoes-vazio.svg'

const authStore = useAuthStore()

const resumo = ref<ResumoContratador | null>(null)
const recentes = ref<Solicitacao[]>([])
const avaliacoes = ref<Avaliacao[]>([])
const erro = ref('')
const carregando = ref(true)

const usuario = computed(() => authStore.user)

const estatisticas = computed(() =>
  resumo.value
    ? [
        { rotulo: 'Solicitações', valor: String(resumo.value.solicitacoes) },
        { rotulo: 'Em andamento', valor: String(resumo.value.emAndamento) },
        { rotulo: 'Concluídas', valor: String(resumo.value.concluidas) },
        {
          rotulo: 'Sua nota como cliente',
          valor: resumo.value.totalAvaliacoes ? resumo.value.notaMedia.toFixed(1) : '–',
          destaque: true,
        },
      ]
    : [],
)

async function carregar() {
  carregando.value = true
  erro.value = ''
  try {
    const [dadosResumo, solicitacoes, recebidas] = await Promise.all([
      buscarResumoContratador(),
      listarSolicitacoes('contratador'),
      listarAvaliacoesRecebidas('contratador'),
    ])
    resumo.value = dadosResumo
    recentes.value = solicitacoes.slice(0, 3)
    avaliacoes.value = recebidas
  } catch {
    erro.value = 'Não foi possível carregar seu perfil.'
  } finally {
    carregando.value = false
  }
}

onMounted(carregar)
useAoAlterarDados(carregar)
</script>

<template>
  <LayoutLogado>
    <div class="meu-perfil">
      <EsqueletoCarregando v-if="carregando" :linhas="2" altura="14rem" />

      <ErroCarregamento v-else-if="erro" :mensagem="erro" @tentar="carregar" />
      <template v-else-if="usuario">
        <CabecalhoPerfil
          :foto="fotoOuAvatar(usuario.foto, usuario.nome)"
          :nome="usuario.nome"
          subtitulo="Contratante"
          :estatisticas="estatisticas"
        >
          <template #chips>
            <span class="chip">{{ usuario.email }}</span>
            <span v-if="usuario.contato" class="chip">{{ formatarTelefone(usuario.contato) }}</span>
            <span v-if="usuario.criado_em" class="chip">
              Desde {{ formatarMesAno(usuario.criado_em).toLowerCase() }}
            </span>
          </template>

          <template #acoes>
            <RouterLink :to="{ name: 'configuracoes' }" class="btn-primario"
              >Editar dados</RouterLink
            >
            <RouterLink :to="{ name: 'solicitacoes' }" class="btn-secundario">
              Minhas solicitações
            </RouterLink>
          </template>
        </CabecalhoPerfil>

        <section class="bloco reveal">
          <CabecalhoSecao
            alinhamento="esquerda"
            titulo="Solicitações recentes"
            subtitulo="Seus últimos pedidos de orçamento"
          >
            <template v-if="recentes.length" #acoes>
              <RouterLink :to="{ name: 'solicitacoes' }" class="link-mais"
                >Ver todas &gt;</RouterLink
              >
            </template>
          </CabecalhoSecao>

          <div v-if="recentes.length" class="lista">
            <CartaoSolicitacao v-for="item in recentes" :key="item.id" :solicitacao="item" />
          </div>
          <EstadoVazio
            v-else
            :imagem="solicitacoesVazioImg"
            titulo="Você ainda não pediu orçamentos"
            texto="Encontre um profissional e faça seu primeiro pedido em poucos minutos."
          >
            <RouterLink :to="{ name: 'buscar' }" class="btn-primario"
              >Buscar profissionais</RouterLink
            >
          </EstadoVazio>
        </section>

        <section class="bloco reveal">
          <CabecalhoSecao
            alinhamento="esquerda"
            titulo="Sua reputação como cliente"
            subtitulo="Prestadores também avaliam quem os contrata. Uma boa nota ajuda a fechar serviços."
          />

          <template v-if="avaliacoes.length">
            <ResumoAvaliacoes :avaliacoes="avaliacoes" />
            <CarrosselDepoimentos titulo="O que os profissionais dizem" :avaliacoes="avaliacoes" />
          </template>
          <EstadoVazio
            v-else
            compacto
            titulo="Nenhuma avaliação ainda"
            texto="Depois de um serviço concluído, o profissional pode avaliar o atendimento que recebeu de você."
          />
        </section>

        <section class="convite reveal">
          <div>
            <span class="convite__rotulo">Tem uma habilidade?</span>
            <h2>Ofereça seus serviços na Workinhoo</h2>
            <p>Ative seu perfil profissional sem perder sua conta de contratante.</p>
          </div>
          <RouterLink :to="{ name: 'tornar-se-prestador' }" class="convite__botao">
            Quero ser prestador
          </RouterLink>
        </section>
      </template>
    </div>
  </LayoutLogado>
</template>

<style scoped>
.meu-perfil {
  display: flex;
  flex-direction: column;
  gap: 2.5rem;
  width: min(90%, var(--largura-conteudo));
  margin: 2rem auto 0;
  padding-bottom: 4rem;
}

.chip {
  padding: 0.25rem 0.7rem;
  border: 1px solid var(--color-neutral-light-light);
  border-radius: 999px;
  background: var(--color-neutral-light-white);
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--color-neutral-medium);
}

.bloco {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.lista {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.link-mais {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--color-primary-medium);
  text-decoration: none;
}

.link-mais:hover {
  text-decoration: underline;
}

.convite {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  padding: 2rem 1.5rem;
  border-radius: 1.5rem;
  background:
    radial-gradient(circle at 90% 10%, rgba(166, 164, 223, 0.35) 0%, transparent 40%),
    linear-gradient(120deg, rgba(30, 29, 82, 1) 0%, var(--color-primary-dark) 60%, #4d47c3 100%);
  color: var(--color-neutral-light-white);
}

.convite__rotulo {
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-primary-lightest);
}

.convite h2 {
  font-size: 1.5rem;
  font-weight: 600;
  line-height: 1.3;
}

.convite p {
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.82);
}

.convite__botao {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 3rem;
  padding: 0 1.5rem;
  border-radius: 0.75rem;
  background: var(--color-neutral-light-white);
  color: var(--color-primary-dark);
  font-weight: 700;
  text-decoration: none;
  box-shadow: 0 0.875rem 1.75rem rgba(18, 16, 67, 0.2);
  transition:
    transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 260ms ease;
}

.convite__botao:hover {
  transform: translateY(-0.125rem);
  box-shadow: 0 1.125rem 2.25rem rgba(18, 16, 67, 0.26);
}

@media (min-width: 768px) {
  .convite {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    padding: 2.5rem 3rem;
  }

  .convite h2 {
    font-size: 1.85rem;
  }
}
</style>
