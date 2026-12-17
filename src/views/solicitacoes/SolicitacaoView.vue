<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import LayoutLogado from '@/components/layout/LayoutLogado.vue'
import PaginaInterna from '@/components/comum/PaginaInterna.vue'
import SeloStatus from '@/components/comum/SeloStatus.vue'
import EsqueletoCarregando from '@/components/comum/EsqueletoCarregando.vue'
import ModalBase from '@/components/comum/ModalBase.vue'
import ModalConfirmacao from '@/components/comum/ModalConfirmacao.vue'
import ModalResponderSolicitacao from '@/components/orcamento/ModalResponderSolicitacao.vue'
import ModalAvaliarPrestador from '@/components/avaliacao/ModalAvaliarPrestador.vue'
import LinhaDoTempo from '@/components/solicitacao/LinhaDoTempo.vue'
import {
  aceitarOrcamento,
  buscarSolicitacao,
  cancelarSolicitacao,
  finalizarServico,
  obterLinkWhatsapp,
  recusarOrcamento,
} from '@/services/solicitacoes'
import { useAoAlterarDados } from '@/composables/useAoAlterarDados'
import { useAvisosStore } from '@/stores/avisos'
import type { Avaliacao } from '@/types/prestador'
import type { Solicitacao } from '@/types/solicitacao'
import { formatarData, formatarDataHora } from '@/utils/datas'
import { mensagemDeErro, statusDoErro } from '@/utils/erros'
import { formatarMoeda, formatarTelefone, primeiroNome } from '@/utils/formatos'
import { descreverStatus, numeroSolicitacao, outraParte, podeAvaliar } from '@/utils/solicitacoes'
import { iconeEstrela } from '@/utils/estrelas'

type Acao = 'aceitar' | 'recusar' | 'cancelar' | 'finalizar'

const props = defineProps<{ id: number }>()

const router = useRouter()
const avisos = useAvisosStore()

const solicitacao = ref<Solicitacao | null>(null)
const carregando = ref(true)
const acaoPendente = ref<Acao | null>(null)
const executando = ref(false)
const abrindoWhatsapp = ref(false)
const modalResponder = ref(false)
const modalAvaliar = ref(false)
const anexoAberto = ref<string | null>(null)

const status = computed(() => (solicitacao.value ? descreverStatus(solicitacao.value) : null))
const parte = computed(() => (solicitacao.value ? outraParte(solicitacao.value) : null))
const ehContratador = computed(() => solicitacao.value?.papel === 'contratador')
const nomeParte = computed(() => primeiroNome(parte.value?.nome))
const contatoLiberado = computed(
  () => solicitacao.value?.status === 'aceita' || solicitacao.value?.status === 'concluida',
)
const avaliacaoPendente = computed(() => !!solicitacao.value && podeAvaliar(solicitacao.value))

const minhaAvaliacao = computed<Avaliacao | null>(() => {
  if (!solicitacao.value) return null
  return ehContratador.value
    ? solicitacao.value.avaliacaoDoContratador
    : solicitacao.value.avaliacaoDoPrestador
})

const avaliacaoRecebida = computed<Avaliacao | null>(() => {
  if (!solicitacao.value) return null
  return ehContratador.value
    ? solicitacao.value.avaliacaoDoPrestador
    : solicitacao.value.avaliacaoDoContratador
})

const CONFIRMACOES: Record<
  Acao,
  {
    titulo: string
    texto: (nome: string) => string
    botao: string
    perigo: boolean
    sucesso: string
  }
> = {
  aceitar: {
    titulo: 'Aceitar este orçamento?',
    texto: (nome) =>
      `Ao aceitar, o contato de ${nome} é liberado para vocês combinarem os detalhes pelo WhatsApp.`,
    botao: 'Aceitar orçamento',
    perigo: false,
    sucesso: 'Orçamento aceito! Agora é só combinar os detalhes.',
  },
  recusar: {
    titulo: 'Recusar este orçamento?',
    texto: (nome) => `${nome} será avisado(a) de que você não seguiu com a proposta.`,
    botao: 'Recusar orçamento',
    perigo: true,
    sucesso: 'Orçamento recusado.',
  },
  cancelar: {
    titulo: 'Cancelar a solicitação?',
    texto: (nome) => `O pedido será encerrado e ${nome} não poderá mais responder.`,
    botao: 'Cancelar solicitação',
    perigo: true,
    sucesso: 'Solicitação cancelada.',
  },
  finalizar: {
    titulo: 'Marcar serviço como concluído?',
    texto: (nome) =>
      `O recibo será gerado e ${nome} poderá avaliar seu atendimento. Faça isso só depois de terminar o serviço.`,
    botao: 'Concluir serviço',
    perigo: false,
    sucesso: 'Serviço concluído! O recibo já está disponível.',
  },
}

const confirmacao = computed(() => (acaoPendente.value ? CONFIRMACOES[acaoPendente.value] : null))

async function carregar() {
  try {
    solicitacao.value = await buscarSolicitacao(props.id)
    document.title = `Solicitação ${numeroSolicitacao(props.id)} · Workinhoo`
  } catch (erro) {
    const codigo = statusDoErro(erro)
    if (codigo === 404 || codigo === 403) {
      router.replace({
        name: 'nao-encontrada',
        params: { caminho: ['solicitacoes', String(props.id)] },
      })
      return
    }
    avisos.erro(mensagemDeErro(erro, 'Não foi possível carregar a solicitação.'))
  } finally {
    carregando.value = false
  }
}

async function executar() {
  if (!solicitacao.value || !acaoPendente.value) return
  const acao = acaoPendente.value
  const funcoes = {
    aceitar: aceitarOrcamento,
    recusar: recusarOrcamento,
    cancelar: cancelarSolicitacao,
    finalizar: finalizarServico,
  }
  executando.value = true
  try {
    solicitacao.value = await funcoes[acao](solicitacao.value.id)
    avisos.sucesso(CONFIRMACOES[acao].sucesso)
    acaoPendente.value = null
  } catch (erro) {
    avisos.erro(mensagemDeErro(erro))
  } finally {
    executando.value = false
  }
}

async function abrirWhatsapp() {
  if (!solicitacao.value) return
  const janela = window.open('', '_blank')
  abrindoWhatsapp.value = true
  try {
    const url = await obterLinkWhatsapp(solicitacao.value.id)
    if (janela) janela.location.href = url
    else window.location.href = url
  } catch (erro) {
    janela?.close()
    avisos.erro(mensagemDeErro(erro, 'Não foi possível abrir o WhatsApp.'))
  } finally {
    abrindoWhatsapp.value = false
  }
}

function aoAtualizar(atualizada: Solicitacao) {
  solicitacao.value = atualizada
}

watch(() => props.id, carregar)
onMounted(carregar)
useAoAlterarDados(carregar)
</script>

<template>
  <LayoutLogado>
    <PaginaInterna
      :titulo="solicitacao ? (solicitacao.servico ?? solicitacao.especialidade) : 'Solicitação'"
      :sobretitulo="`Solicitação ${numeroSolicitacao(id)}`"
      :subtitulo="solicitacao ? `Enviada em ${formatarDataHora(solicitacao.criadaEm)}` : ''"
      :voltar-para="{ name: 'solicitacoes' }"
      voltar-rotulo="Solicitações"
    >
      <template v-if="status" #extra>
        <SeloStatus class="selo-banner" :tom="status.tom" :rotulo="status.rotulo" />
      </template>

      <EsqueletoCarregando v-if="carregando" :linhas="3" altura="9rem" />

      <div v-else-if="solicitacao && parte" class="detalhe">
        <div class="detalhe__principal">
          <section class="proximo-passo" :class="`proximo-passo--${status?.tom}`">
            <template v-if="solicitacao.status === 'aguardando' && !ehContratador">
              <div class="proximo-passo__textos">
                <span class="proximo-passo__rotulo">Próximo passo</span>
                <h2>Envie seu orçamento para {{ nomeParte }}</h2>
                <p>
                  Quanto antes você responder, maiores as chances de fechar o serviço. Informe o
                  valor e o que está incluso.
                </p>
              </div>
              <div class="proximo-passo__acoes">
                <button type="button" class="btn-primario" @click="modalResponder = true">
                  Responder com orçamento
                </button>
              </div>
            </template>

            <template v-else-if="solicitacao.status === 'aguardando'">
              <div class="proximo-passo__textos">
                <span class="proximo-passo__rotulo">Aguardando</span>
                <h2>{{ nomeParte }} ainda vai enviar o orçamento</h2>
                <p>Você será avisado assim que a proposta chegar. Pode acompanhar por aqui.</p>
              </div>
              <div class="proximo-passo__acoes">
                <button type="button" class="btn-secundario" @click="acaoPendente = 'cancelar'">
                  Cancelar solicitação
                </button>
              </div>
            </template>

            <template v-else-if="solicitacao.status === 'respondida' && ehContratador">
              <div class="proximo-passo__textos">
                <span class="proximo-passo__rotulo">Orçamento recebido</span>
                <h2>
                  {{ nomeParte }} cobra
                  <strong class="proximo-passo__valor">{{
                    formatarMoeda(solicitacao.resposta?.valor)
                  }}</strong>
                </h2>
                <p v-if="solicitacao.resposta?.observacao" class="proximo-passo__observacao">
                  “{{ solicitacao.resposta.observacao }}”
                </p>
                <p v-else>O profissional não deixou observações.</p>
              </div>
              <div class="proximo-passo__acoes">
                <button type="button" class="btn-primario" @click="acaoPendente = 'aceitar'">
                  Aceitar orçamento
                </button>
                <button type="button" class="btn-secundario" @click="acaoPendente = 'recusar'">
                  Recusar
                </button>
                <button
                  type="button"
                  class="proximo-passo__link"
                  @click="acaoPendente = 'cancelar'"
                >
                  Cancelar solicitação
                </button>
              </div>
            </template>

            <template v-else-if="solicitacao.status === 'respondida'">
              <div class="proximo-passo__textos">
                <span class="proximo-passo__rotulo">Orçamento enviado</span>
                <h2>
                  Sua proposta de
                  <strong class="proximo-passo__valor">{{
                    formatarMoeda(solicitacao.resposta?.valor)
                  }}</strong>
                  está com {{ nomeParte }}
                </h2>
                <p>Agora é com o cliente. Avisaremos quando ele aceitar ou recusar.</p>
              </div>
            </template>

            <template v-else-if="solicitacao.status === 'aceita'">
              <div class="proximo-passo__textos">
                <span class="proximo-passo__rotulo">Em andamento</span>
                <h2 v-if="ehContratador">Combine os detalhes com {{ nomeParte }}</h2>
                <h2 v-else>Hora de combinar e executar o serviço</h2>
                <p v-if="ehContratador">
                  O contato foi liberado. Quando o serviço terminar, o profissional vai marcá-lo
                  como concluído e você poderá avaliá-lo.
                </p>
                <p v-else>
                  Fale com {{ nomeParte }} pelo WhatsApp e, quando terminar, marque o serviço como
                  concluído para gerar o recibo.
                </p>
              </div>
              <div class="proximo-passo__acoes">
                <button
                  type="button"
                  class="btn-whatsapp"
                  :disabled="abrindoWhatsapp"
                  @click="abrirWhatsapp"
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.23 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35zM12.04 21.5h-.01a9.45 9.45 0 01-4.82-1.32l-.35-.21-3.58.94.96-3.49-.23-.36a9.43 9.43 0 01-1.45-5.03c0-5.22 4.25-9.47 9.48-9.47 2.53 0 4.91.99 6.7 2.78a9.41 9.41 0 012.77 6.7c0 5.22-4.25 9.46-9.47 9.46zm8.06-17.53A11.33 11.33 0 0012.04.62C5.76.62.66 5.72.65 12c0 2 .52 3.96 1.52 5.69L.56 23.5l5.95-1.56a11.36 11.36 0 005.43 1.38h.01c6.27 0 11.38-5.1 11.38-11.38 0-3.04-1.18-5.9-3.33-8.05z"
                    />
                  </svg>
                  {{ abrindoWhatsapp ? 'Abrindo…' : `Conversar com ${nomeParte}` }}
                </button>
                <button
                  v-if="!ehContratador"
                  type="button"
                  class="btn-primario"
                  @click="acaoPendente = 'finalizar'"
                >
                  Marcar como concluído
                </button>
              </div>
            </template>

            <template v-else-if="solicitacao.status === 'concluida'">
              <div class="proximo-passo__textos">
                <span class="proximo-passo__rotulo">Serviço concluído</span>
                <h2 v-if="avaliacaoPendente">
                  Como foi {{ ehContratador ? 'o atendimento de' : 'atender' }} {{ nomeParte }}?
                </h2>
                <h2 v-else>Tudo certo por aqui!</h2>
                <p>
                  Concluído em {{ formatarData(solicitacao.finalizadaEm) }}. O recibo fica
                  disponível para consulta e impressão.
                </p>
              </div>
              <div class="proximo-passo__acoes">
                <button
                  v-if="avaliacaoPendente"
                  type="button"
                  class="btn-primario"
                  @click="modalAvaliar = true"
                >
                  Avaliar {{ nomeParte }}
                </button>
                <RouterLink
                  :to="{ name: 'recibo', params: { id: solicitacao.reciboId } }"
                  class="btn-secundario"
                >
                  Ver recibo
                </RouterLink>
              </div>
            </template>

            <template v-else>
              <div class="proximo-passo__textos">
                <span class="proximo-passo__rotulo">Encerrada</span>
                <h2>{{ status?.rotulo }}</h2>
                <p v-if="ehContratador">
                  Esta solicitação foi encerrada. Que tal procurar outro profissional?
                </p>
                <p v-else>Esta solicitação foi encerrada e não precisa de nenhuma ação.</p>
              </div>
              <div v-if="ehContratador" class="proximo-passo__acoes">
                <RouterLink :to="{ name: 'buscar' }" class="btn-primario">
                  Buscar profissionais
                </RouterLink>
              </div>
            </template>
          </section>

          <section class="cartao">
            <h2 class="cartao__titulo">Detalhes do pedido</h2>
            <dl class="dados">
              <div>
                <dt>Especialidade</dt>
                <dd>{{ solicitacao.especialidade }}</dd>
              </div>
              <div>
                <dt>Serviço</dt>
                <dd>{{ solicitacao.servico ?? 'A combinar' }}</dd>
              </div>
              <div>
                <dt>Local do atendimento</dt>
                <dd>{{ solicitacao.bairro }}, {{ solicitacao.cidade }}</dd>
              </div>
              <div>
                <dt>Horários de preferência</dt>
                <dd class="dados__chips">
                  <span v-for="horario in solicitacao.horarios" :key="horario">{{ horario }}</span>
                </dd>
              </div>
              <div class="dados__inteiro">
                <dt>Descrição</dt>
                <dd>{{ solicitacao.descricao || 'Nenhuma descrição informada.' }}</dd>
              </div>
            </dl>

            <div v-if="solicitacao.anexos.length" class="anexos">
              <h3>Fotos anexadas</h3>
              <div class="anexos__grade">
                <button
                  v-for="(anexo, i) in solicitacao.anexos"
                  :key="i"
                  type="button"
                  class="anexos__item"
                  :aria-label="`Ampliar foto ${i + 1}`"
                  @click="anexoAberto = anexo"
                >
                  <img :src="anexo" :alt="`Anexo ${i + 1}`" loading="lazy" />
                </button>
              </div>
            </div>
          </section>

          <section v-if="solicitacao.resposta" class="cartao">
            <h2 class="cartao__titulo">Proposta do profissional</h2>
            <div class="proposta">
              <div>
                <span>Valor</span>
                <strong>{{ formatarMoeda(solicitacao.resposta.valor) }}</strong>
              </div>
              <div>
                <span>Enviada em</span>
                <strong>{{ formatarDataHora(solicitacao.resposta.respondidaEm) }}</strong>
              </div>
            </div>
            <p class="proposta__observacao">
              {{ solicitacao.resposta.observacao || 'Sem observações adicionais.' }}
            </p>
          </section>

          <section v-if="minhaAvaliacao || avaliacaoRecebida" class="cartao">
            <h2 class="cartao__titulo">Avaliações</h2>
            <div class="avaliacoes">
              <article
                v-for="item in [
                  { titulo: 'Sua avaliação', avaliacao: minhaAvaliacao },
                  { titulo: `Avaliação de ${nomeParte}`, avaliacao: avaliacaoRecebida },
                ]"
                :key="item.titulo"
                class="avaliacao"
                :class="{ 'avaliacao--vazia': !item.avaliacao }"
              >
                <span class="avaliacao__titulo">{{ item.titulo }}</span>
                <template v-if="item.avaliacao">
                  <div class="avaliacao__estrelas">
                    <img
                      v-for="i in 5"
                      :key="i"
                      :src="iconeEstrela(item.avaliacao.nota, i - 1)"
                      alt=""
                      width="16"
                      height="16"
                    />
                    <strong>{{ item.avaliacao.nota.toFixed(1) }}</strong>
                  </div>
                  <p>{{ item.avaliacao.texto || 'Sem comentário.' }}</p>
                  <div v-if="item.avaliacao.tags?.length" class="dados__chips">
                    <span v-for="tag in item.avaliacao.tags" :key="tag">{{ tag }}</span>
                  </div>
                </template>
                <p v-else>Ainda não enviada.</p>
              </article>
            </div>
          </section>
        </div>

        <aside class="detalhe__lateral">
          <section class="cartao pessoa">
            <span class="pessoa__papel">{{ ehContratador ? 'Profissional' : 'Cliente' }}</span>
            <img :src="parte.foto" :alt="`Foto de ${parte.nome}`" class="pessoa__foto" />
            <strong class="pessoa__nome">{{ parte.nome }}</strong>
            <span class="pessoa__sub">
              {{ ehContratador ? solicitacao.prestador.profissao : 'Contratante' }}
            </span>

            <p v-if="contatoLiberado && parte.contato" class="pessoa__contato">
              {{ formatarTelefone(parte.contato) }}
            </p>
            <p v-else class="pessoa__bloqueado">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect
                  x="4"
                  y="11"
                  width="16"
                  height="10"
                  rx="2"
                  stroke="currentColor"
                  stroke-width="2"
                />
                <path d="M8 11V7a4 4 0 118 0v4" stroke="currentColor" stroke-width="2" />
              </svg>
              Contato liberado após o aceite
            </p>

            <div class="pessoa__acoes">
              <RouterLink
                v-if="ehContratador"
                :to="{ name: 'prestador-sobre', params: { id: solicitacao.prestador.id } }"
                class="btn-secundario btn-bloco"
              >
                Ver perfil
              </RouterLink>
              <button
                v-if="contatoLiberado"
                type="button"
                class="btn-whatsapp btn-bloco"
                :disabled="abrindoWhatsapp"
                @click="abrirWhatsapp"
              >
                WhatsApp
              </button>
            </div>
          </section>

          <section class="cartao">
            <h2 class="cartao__titulo">Andamento</h2>
            <LinhaDoTempo :solicitacao="solicitacao" />
          </section>
        </aside>
      </div>
    </PaginaInterna>

    <ModalConfirmacao
      :aberto="!!confirmacao"
      :titulo="confirmacao?.titulo ?? ''"
      :texto="confirmacao?.texto(nomeParte) ?? ''"
      :confirmar-texto="confirmacao?.botao"
      :perigo="confirmacao?.perigo"
      :carregando="executando"
      @fechar="acaoPendente = null"
      @confirmar="executar"
    />

    <ModalResponderSolicitacao
      :aberto="modalResponder"
      :solicitacao="solicitacao"
      @fechar="modalResponder = false"
      @enviado="aoAtualizar"
    />

    <ModalAvaliarPrestador
      v-if="solicitacao && parte"
      :aberto="modalAvaliar"
      :nome="parte.nome"
      :solicitacao-id="solicitacao.id"
      :alvo="ehContratador ? 'prestador' : 'contratador'"
      @fechar="modalAvaliar = false"
      @publicado="aoAtualizar"
    />

    <ModalBase
      :aberto="!!anexoAberto"
      rotulo="Foto anexada"
      largura="48rem"
      @fechar="anexoAberto = null"
    >
      <img v-if="anexoAberto" :src="anexoAberto" alt="Foto anexada" class="anexo-ampliado" />
    </ModalBase>
  </LayoutLogado>
</template>

<style scoped>
.selo-banner {
  margin-top: 0.5rem;
  box-shadow: 0 0.5rem 1rem rgba(12, 10, 48, 0.2);
}

.detalhe {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.detalhe__principal,
.detalhe__lateral {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  min-width: 0;
}

.cartao {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1.35rem;
  border: 1px solid rgba(201, 211, 227, 0.6);
  border-radius: var(--raio-cartao);
  background: var(--color-neutral-light-white);
  box-shadow: 0 0.5rem 1.5rem rgba(22, 29, 39, 0.04);
  animation: surgir 0.5s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.cartao__titulo {
  font-size: 1.05rem;
  font-weight: 600;
  color: var(--color-neutral-dark);
}

.proximo-passo {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  padding: 1.5rem;
  border: 1.5px solid color-mix(in srgb, var(--color-primary-lightest) 70%, white);
  border-radius: 1.1rem;
  background:
    radial-gradient(circle at 100% 0%, rgba(166, 164, 223, 0.22) 0%, transparent 45%),
    var(--color-neutral-light-white);
  overflow: hidden;
  box-shadow: 0 1rem 2.5rem rgba(62, 58, 168, 0.08);
  animation: surgir 0.5s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.proximo-passo::before {
  content: '';
  position: absolute;
  inset: 0 auto 0 0;
  width: 5px;
  background: linear-gradient(180deg, #4d47c3 0%, var(--color-primary-medium) 100%);
}

.proximo-passo--sucesso::before {
  background: linear-gradient(
    180deg,
    var(--color-secondary-medium) 0%,
    var(--color-success-dark) 100%
  );
}

.proximo-passo--erro::before {
  background: var(--color-error-medium);
}

.proximo-passo--neutro::before {
  background: var(--color-neutral-light-dark);
}

.proximo-passo--aviso::before {
  background: linear-gradient(
    180deg,
    var(--color-warning-medium) 0%,
    var(--color-warning-dark) 100%
  );
}

.proximo-passo__textos {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.proximo-passo__rotulo {
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-primary-light);
}

.proximo-passo h2 {
  font-size: 1.25rem;
  font-weight: 600;
  line-height: 1.35;
  color: var(--color-neutral-dark);
}

.proximo-passo p {
  font-size: 0.88rem;
  line-height: 1.55;
  color: var(--color-neutral-medium);
}

.proximo-passo__valor {
  color: var(--color-secondary-darkest);
  font-weight: 700;
}

.proximo-passo .proximo-passo__observacao {
  padding: 0.75rem 1rem;
  border-radius: 0.75rem;
  background: var(--color-neutral-light-lightest);
  font-style: italic;
}

.proximo-passo__acoes {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
}

.proximo-passo__acoes > .btn-primario,
.proximo-passo__acoes > .btn-secundario,
.proximo-passo__acoes > .btn-whatsapp {
  flex: 1 1 12rem;
}

.proximo-passo__link {
  flex-basis: 100%;
  border: none;
  background: none;
  color: var(--color-neutral-lightest);
  font-size: 0.8rem;
  font-weight: 600;
  text-decoration: underline;
  cursor: pointer;
}

.proximo-passo__link:hover {
  color: var(--color-error-dark);
}

.btn-whatsapp {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  height: 44px;
  padding: 0 1.25rem;
  border: none;
  border-radius: var(--raio-botao);
  background: var(--color-whatsapp-dark);
  color: var(--color-neutral-light-white);
  font-size: 0.88rem;
  font-weight: 700;
  cursor: pointer;
  transition:
    transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1),
    box-shadow 0.25s ease,
    background 0.2s ease;
}

.btn-whatsapp:hover:not(:disabled) {
  transform: translateY(-3px);
  background: var(--color-whatsapp-darkest);
  box-shadow: 0 12px 28px rgba(34, 197, 94, 0.35);
}

.btn-whatsapp:disabled {
  opacity: 0.7;
  cursor: wait;
}

.dados {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
  gap: 1rem 1.5rem;
}

.dados__inteiro {
  grid-column: 1 / -1;
}

.dados dt {
  margin-bottom: 0.2rem;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--color-neutral-lightest);
}

.dados dd {
  font-size: 0.9rem;
  line-height: 1.55;
  color: var(--color-neutral-dark);
}

.dados__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.dados__chips span {
  padding: 0.2rem 0.65rem;
  border-radius: 999px;
  background: color-mix(in srgb, var(--color-primary-lightest) 25%, white);
  color: var(--color-primary-dark);
  font-size: 0.75rem;
  font-weight: 600;
}

.anexos {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  padding-top: 1rem;
  border-top: 1px solid var(--color-neutral-light-light);
}

.anexos h3 {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--color-neutral-dark);
}

.anexos__grade {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(6.5rem, 1fr));
  gap: 0.6rem;
}

.anexos__item {
  aspect-ratio: 1;
  padding: 0;
  border: none;
  border-radius: 0.75rem;
  overflow: hidden;
  cursor: zoom-in;
}

.anexos__item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.anexos__item:hover img {
  transform: scale(1.06);
}

.anexo-ampliado {
  display: block;
  width: 100%;
  max-height: 70vh;
  border-radius: 0.75rem;
  object-fit: contain;
}

.proposta {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.proposta div {
  display: flex;
  flex-direction: column;
}

.proposta span {
  font-size: 0.75rem;
  color: var(--color-neutral-lightest);
}

.proposta strong {
  font-size: 1rem;
  font-weight: 700;
  color: var(--color-neutral-dark);
}

.proposta div:first-child strong {
  font-size: 1.35rem;
  color: var(--color-secondary-darkest);
}

.proposta__observacao {
  padding: 0.85rem 1rem;
  border-radius: 0.75rem;
  background: var(--color-neutral-light-lightest);
  font-size: 0.86rem;
  line-height: 1.55;
  color: var(--color-neutral-medium);
}

.avaliacoes {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
  gap: 1rem;
}

.avaliacao {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 1rem;
  border-radius: 0.85rem;
  background: var(--color-neutral-light-lightest);
}

.avaliacao--vazia {
  border: 1.5px dashed var(--color-neutral-light-medium);
  background: transparent;
}

.avaliacao__titulo {
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--color-primary-light);
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.avaliacao__estrelas {
  display: flex;
  align-items: center;
  gap: 0.15rem;
}

.avaliacao__estrelas strong {
  margin-left: 0.4rem;
  font-size: 0.85rem;
  color: var(--color-neutral-dark);
}

.avaliacao p {
  font-size: 0.85rem;
  line-height: 1.5;
  color: var(--color-neutral-medium);
}

.pessoa {
  align-items: center;
  text-align: center;
}

.pessoa__papel {
  align-self: flex-start;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-primary-light);
}

.pessoa__foto {
  width: 5.5rem;
  height: 5.5rem;
  padding: 3px;
  border: 2.5px solid var(--color-primary-medium);
  border-radius: 50%;
  object-fit: cover;
  background: var(--color-neutral-light-white);
}

.pessoa__nome {
  margin-top: -0.4rem;
  font-size: 1.05rem;
  font-weight: 600;
  color: var(--color-neutral-dark);
}

.pessoa__sub {
  margin-top: -0.85rem;
  font-size: 0.82rem;
  color: var(--color-neutral-lightest);
}

.pessoa__contato {
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--color-secondary-darkest);
}

.pessoa__bloqueado {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.35rem 0.75rem;
  border-radius: 999px;
  background: var(--color-neutral-light-lightest);
  font-size: 0.75rem;
  color: var(--color-neutral-lightest);
}

.pessoa__acoes {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  width: 100%;
}

@media (min-width: 1024px) {
  .detalhe {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 21rem;
    align-items: start;
    gap: 1.5rem;
  }

  .detalhe__lateral {
    position: sticky;
    top: 1.5rem;
  }

  .proximo-passo {
    padding: 1.75rem 2rem;
  }
}
</style>
