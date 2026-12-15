<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import EsqueletoCarregando from '@/components/comum/EsqueletoCarregando.vue'
import EstadoVazio from '@/components/comum/EstadoVazio.vue'
import { buscarRecibo } from '@/services/solicitacoes'
import type { Recibo } from '@/types/solicitacao'
import { formatarData, formatarDataHora } from '@/utils/datas'
import { mensagemDeErro, statusDoErro } from '@/utils/erros'
import { formatarMoeda, formatarTelefone } from '@/utils/formatos'
import { numeroSolicitacao } from '@/utils/solicitacoes'

const props = defineProps<{ id: number }>()

const router = useRouter()

const recibo = ref<Recibo | null>(null)
const carregando = ref(true)
const erro = ref('')

const solicitacao = computed(() => recibo.value?.solicitacao ?? null)

function imprimir() {
  window.print()
}

function voltar() {
  if (window.history.length > 1) router.back()
  else router.push({ name: 'solicitacao', params: { id: props.id } })
}

onMounted(async () => {
  try {
    recibo.value = await buscarRecibo(props.id)
    document.title = `Recibo ${recibo.value.numero} · Workinhoo`
  } catch (e) {
    const codigo = statusDoErro(e)
    if (codigo === 404 || codigo === 403) {
      router.replace({ name: 'nao-encontrada', params: { caminho: ['recibos', String(props.id)] } })
      return
    }
    erro.value = mensagemDeErro(e, 'Não foi possível gerar o recibo.')
  } finally {
    carregando.value = false
  }
})
</script>

<template>
  <div class="pagina-recibo">
    <div class="barra nao-imprimir">
      <button type="button" class="barra__voltar" @click="voltar">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M15 18l-6-6 6-6"
            stroke="currentColor"
            stroke-width="2.2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        Voltar
      </button>
      <RouterLink to="/inicio" class="barra__marca">Workinhoo</RouterLink>
      <button type="button" class="btn-primario" :disabled="!recibo" @click="imprimir">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M6 9V2h12v7M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2M6 14h12v8H6z"
            stroke="currentColor"
            stroke-width="2"
            stroke-linejoin="round"
          />
        </svg>
        Imprimir ou salvar PDF
      </button>
    </div>

    <EsqueletoCarregando v-if="carregando" class="documento" :linhas="4" altura="5rem" />

    <EstadoVazio v-else-if="erro" class="documento" titulo="Recibo indisponível" :texto="erro">
      <button type="button" class="btn-secundario" @click="voltar">Voltar</button>
    </EstadoVazio>

    <article v-else-if="recibo && solicitacao" class="documento">
      <header class="documento__topo">
        <div>
          <span class="documento__marca">Workinhoo</span>
          <p>Conectando você a profissionais locais.</p>
        </div>
        <div class="documento__numero">
          <span>Recibo de serviço</span>
          <strong>{{ recibo.numero }}</strong>
          <small>Emitido em {{ formatarDataHora(recibo.emitidoEm) }}</small>
        </div>
      </header>

      <div class="documento__valor">
        <span>Valor do serviço</span>
        <strong>{{ formatarMoeda(solicitacao.resposta?.valor) }}</strong>
        <p>
          Serviço de <b>{{ solicitacao.servico ?? solicitacao.especialidade }}</b> prestado por
          <b>{{ solicitacao.prestador.nome }}</b> a <b>{{ solicitacao.contratador.nome }}</b
          >.
        </p>
      </div>

      <section class="documento__partes">
        <div class="parte">
          <h2>Prestador</h2>
          <strong>{{ solicitacao.prestador.nome }}</strong>
          <span>{{ solicitacao.prestador.profissao }}</span>
          <span v-if="solicitacao.prestador.contato">
            {{ formatarTelefone(solicitacao.prestador.contato) }}
          </span>
        </div>
        <div class="parte">
          <h2>Contratante</h2>
          <strong>{{ solicitacao.contratador.nome }}</strong>
          <span>{{ solicitacao.bairro }}, {{ solicitacao.cidade }}</span>
          <span v-if="solicitacao.contratador.contato">
            {{ formatarTelefone(solicitacao.contratador.contato) }}
          </span>
        </div>
      </section>

      <table class="documento__tabela">
        <thead>
          <tr>
            <th scope="col">Descrição</th>
            <th scope="col">Valor</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <strong>{{ solicitacao.servico ?? solicitacao.especialidade }}</strong>
              <span>{{ solicitacao.especialidade }} · {{ numeroSolicitacao(solicitacao.id) }}</span>
              <span v-if="solicitacao.resposta?.observacao">
                {{ solicitacao.resposta.observacao }}
              </span>
            </td>
            <td>{{ formatarMoeda(solicitacao.resposta?.valor) }}</td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">Total</th>
            <td>{{ formatarMoeda(solicitacao.resposta?.valor) }}</td>
          </tr>
        </tfoot>
      </table>

      <dl class="documento__datas">
        <div>
          <dt>Solicitado em</dt>
          <dd>{{ formatarData(solicitacao.criadaEm) }}</dd>
        </div>
        <div>
          <dt>Orçamento aceito em</dt>
          <dd>{{ formatarData(solicitacao.decididaEm) }}</dd>
        </div>
        <div>
          <dt>Concluído em</dt>
          <dd>{{ formatarData(solicitacao.finalizadaEm) }}</dd>
        </div>
      </dl>

      <footer class="documento__rodape">
        <p>
          Este recibo registra a conclusão do serviço combinado pela plataforma Workinhoo. O
          pagamento é acertado diretamente entre prestador e contratante.
        </p>
        <span class="documento__selo">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M20 6L9 17l-5-5"
              stroke="currentColor"
              stroke-width="2.6"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          Serviço concluído
        </span>
      </footer>
    </article>
  </div>
</template>

<style scoped>
.pagina-recibo {
  min-height: 100vh;
  padding: 1.25rem 1rem 3rem;
  background:
    radial-gradient(circle at top left, rgba(166, 164, 223, 0.25) 0%, transparent 35%),
    var(--color-neutral-light-lightest);
}

.barra {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  width: min(100%, 50rem);
  margin: 0 auto 1.5rem;
}

.barra__voltar {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.5rem 0.9rem 0.5rem 0.6rem;
  border: 1px solid var(--color-neutral-light-medium);
  border-radius: 999px;
  background: var(--color-neutral-light-white);
  color: var(--color-neutral-dark);
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
}

.barra__voltar:hover {
  border-color: var(--color-primary-light);
  color: var(--color-primary-medium);
}

.barra__marca {
  display: none;
  color: var(--color-primary-medium);
  font-size: 1.35rem;
  font-weight: 700;
  text-decoration: none;
}

.barra .btn-primario {
  height: 42px;
  font-size: 0.82rem;
}

.documento {
  display: flex;
  flex-direction: column;
  gap: 1.75rem;
  width: min(100%, 50rem);
  margin: 0 auto;
  padding: 1.75rem 1.25rem;
  border-radius: 1.25rem;
  background: var(--color-neutral-light-white);
  box-shadow:
    0 0.25rem 1rem rgba(22, 29, 39, 0.06),
    0 1.5rem 3rem rgba(22, 29, 39, 0.08);
  animation: surgir 0.5s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.documento__topo {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 1rem;
  padding-bottom: 1.25rem;
  border-bottom: 2px solid var(--color-neutral-light-light);
}

.documento__marca {
  font-size: 1.6rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--color-primary-medium);
}

.documento__topo p {
  font-size: 0.8rem;
  color: var(--color-neutral-lightest);
}

.documento__numero {
  display: flex;
  flex-direction: column;
  text-align: right;
}

.documento__numero span {
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-primary-light);
}

.documento__numero strong {
  font-size: 1.15rem;
  color: var(--color-neutral-dark);
}

.documento__numero small {
  font-size: 0.72rem;
  color: var(--color-neutral-lightest);
}

.documento__valor {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 1.5rem;
  border-radius: 1rem;
  background: linear-gradient(
    120deg,
    rgba(30, 29, 82, 1) 0%,
    var(--color-primary-dark) 60%,
    #4d47c3 100%
  );
  color: var(--color-neutral-light-white);
  print-color-adjust: exact;
  -webkit-print-color-adjust: exact;
}

.documento__valor span {
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--color-primary-lightest);
}

.documento__valor strong {
  font-size: 2.25rem;
  font-weight: 700;
  line-height: 1.2;
}

.documento__valor p {
  font-size: 0.88rem;
  color: rgba(255, 255, 255, 0.85);
}

.documento__partes {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
  gap: 1rem;
}

.parte {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  padding: 1rem 1.15rem;
  border: 1px solid var(--color-neutral-light-light);
  border-radius: 0.85rem;
}

.parte h2 {
  margin-bottom: 0.35rem;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-primary-light);
}

.parte strong {
  font-size: 0.98rem;
  color: var(--color-neutral-dark);
}

.parte span {
  font-size: 0.82rem;
  color: var(--color-neutral-medium);
}

.documento__tabela {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.88rem;
}

.documento__tabela th,
.documento__tabela td {
  padding: 0.85rem 0.5rem;
  border-bottom: 1px solid var(--color-neutral-light-light);
  text-align: left;
  vertical-align: top;
}

.documento__tabela thead th {
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--color-neutral-lightest);
}

.documento__tabela th:last-child,
.documento__tabela td:last-child {
  text-align: right;
  white-space: nowrap;
}

.documento__tabela td strong {
  display: block;
  color: var(--color-neutral-dark);
}

.documento__tabela td span {
  display: block;
  font-size: 0.78rem;
  color: var(--color-neutral-lightest);
}

.documento__tabela tfoot th,
.documento__tabela tfoot td {
  border-bottom: none;
  font-size: 1rem;
  font-weight: 700;
  color: var(--color-neutral-dark);
}

.documento__datas {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
  gap: 1rem;
  padding: 1rem 1.15rem;
  border-radius: 0.85rem;
  background: var(--color-neutral-light-lightest);
}

.documento__datas dt {
  font-size: 0.72rem;
  color: var(--color-neutral-lightest);
}

.documento__datas dd {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--color-neutral-dark);
}

.documento__rodape {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding-top: 1.25rem;
  border-top: 2px dashed var(--color-neutral-light-medium);
}

.documento__rodape p {
  max-width: 30rem;
  font-size: 0.75rem;
  line-height: 1.5;
  color: var(--color-neutral-lightest);
}

.documento__selo {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.4rem 0.85rem;
  border: 2px solid var(--color-success-dark);
  border-radius: 999px;
  color: var(--color-success-dark);
  font-size: 0.78rem;
  font-weight: 700;
  transform: rotate(-3deg);
}

@media (min-width: 768px) {
  .pagina-recibo {
    padding: 2rem 1.5rem 4rem;
  }

  .barra__marca {
    display: block;
  }

  .documento {
    padding: 2.75rem 3rem;
  }
}

@media print {
  .pagina-recibo {
    padding: 0;
    background: none;
  }

  .nao-imprimir {
    display: none !important;
  }

  .documento {
    width: 100%;
    padding: 0;
    box-shadow: none;
    animation: none;
  }
}
</style>
