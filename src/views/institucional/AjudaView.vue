<script setup lang="ts">
import { computed, ref } from 'vue'
import LayoutAdaptavel from '@/components/layout/LayoutAdaptavel.vue'
import PaginaInterna from '@/components/comum/PaginaInterna.vue'
import AbasSegmentadas from '@/components/comum/AbasSegmentadas.vue'
import EstadoVazio from '@/components/comum/EstadoVazio.vue'
import { useAuthStore } from '@/stores/auth'
import { normalizarBusca } from '@/utils/formatos'

type Grupo = 'contratantes' | 'prestadores' | 'conta'

interface Pergunta {
  grupo: Grupo
  pergunta: string
  resposta: string
}

const authStore = useAuthStore()

const PERGUNTAS: Pergunta[] = [
  {
    grupo: 'contratantes',
    pergunta: 'Como encontro um profissional?',
    resposta:
      'Use a busca no topo da página ou explore as categorias. Você pode filtrar por especialidade, cidade, bairro e nota, e até usar sua localização para ver quem está mais perto.',
  },
  {
    grupo: 'contratantes',
    pergunta: 'Como peço um orçamento?',
    resposta:
      'No perfil do profissional, clique em “Solicitar orçamento”, escolha a especialidade, o bairro e os horários de preferência. Se quiser, descreva o serviço e anexe fotos.',
  },
  {
    grupo: 'contratantes',
    pergunta: 'Pedir orçamento tem algum custo?',
    resposta:
      'Não. Pedir e receber orçamentos é gratuito. O valor do serviço é combinado e pago diretamente ao profissional.',
  },
  {
    grupo: 'contratantes',
    pergunta: 'Quando consigo falar com o profissional pelo WhatsApp?',
    resposta:
      'Assim que você aceita o orçamento, o contato é liberado para os dois e aparece o botão de WhatsApp na página da solicitação.',
  },
  {
    grupo: 'contratantes',
    pergunta: 'Posso cancelar uma solicitação?',
    resposta:
      'Sim, enquanto o orçamento não tiver sido aceito. Depois do aceite, combine qualquer mudança diretamente com o profissional.',
  },
  {
    grupo: 'contratantes',
    pergunta: 'Como avalio um profissional?',
    resposta:
      'Depois que o profissional marcar o serviço como concluído, o botão “Avaliar” aparece na solicitação e no perfil dele. Cada serviço pode ser avaliado uma vez.',
  },
  {
    grupo: 'prestadores',
    pergunta: 'Como me torno prestador?',
    resposta:
      'No menu do seu perfil, clique em “Tornar-se prestador”, escolha suas especialidades, cidade e área de atendimento. Você continua podendo contratar normalmente.',
  },
  {
    grupo: 'prestadores',
    pergunta: 'Como respondo uma solicitação?',
    resposta:
      'Abra a solicitação em “Solicitações” e clique em “Responder com orçamento”. Informe o valor e explique o que está incluso.',
  },
  {
    grupo: 'prestadores',
    pergunta: 'Como apareço melhor nas buscas?',
    resposta:
      'Complete seu perfil: foto, apresentação, preços, serviços em cada especialidade e pelo menos três trabalhos no portfólio. Boas avaliações também ajudam no ranking.',
  },
  {
    grupo: 'prestadores',
    pergunta: 'Quando devo marcar o serviço como concluído?',
    resposta:
      'Somente depois de terminar o serviço. Isso gera o recibo e permite que o cliente avalie seu atendimento — e você também pode avaliá-lo.',
  },
  {
    grupo: 'prestadores',
    pergunta: 'Como funciona o ranking das categorias?',
    resposta:
      'O Top 10 considera sua nota média e a quantidade de avaliações. Quanto mais serviços bem avaliados, mais alto você aparece.',
  },
  {
    grupo: 'conta',
    pergunta: 'Esqueci minha senha. E agora?',
    resposta:
      'Na tela de entrada, clique em “Esqueci minha senha”. Enviaremos um código para o seu e-mail para você criar uma nova senha.',
  },
  {
    grupo: 'conta',
    pergunta: 'Como troco meu e-mail ou telefone?',
    resposta:
      'Em Configurações você pode atualizar nome, telefone e foto. Ao trocar o e-mail, enviamos um código para confirmar o novo endereço.',
  },
  {
    grupo: 'conta',
    pergunta: 'Como excluo minha conta?',
    resposta:
      'Em Configurações, na seção Conta, clique em “Excluir conta” e confirme com sua senha. Essa ação não pode ser desfeita.',
  },
]

const grupo = ref<Grupo>('contratantes')
const busca = ref('')
const abertas = ref<Set<string>>(new Set())

const abas = computed(() =>
  (
    [
      { valor: 'contratantes', rotulo: 'Para quem contrata' },
      { valor: 'prestadores', rotulo: 'Para prestadores' },
      { valor: 'conta', rotulo: 'Conta e acesso' },
    ] as const
  ).map((aba) => ({ ...aba, contador: PERGUNTAS.filter((p) => p.grupo === aba.valor).length })),
)

const visiveis = computed(() => {
  const termo = normalizarBusca(busca.value)
  if (termo) {
    return PERGUNTAS.filter((p) => normalizarBusca(`${p.pergunta} ${p.resposta}`).includes(termo))
  }
  return PERGUNTAS.filter((p) => p.grupo === grupo.value)
})

function alternar(pergunta: string) {
  const novas = new Set(abertas.value)
  if (novas.has(pergunta)) novas.delete(pergunta)
  else novas.add(pergunta)
  abertas.value = novas
}

const PASSOS = [
  { titulo: 'Busque', texto: 'Encontre profissionais por serviço, categoria ou localização.' },
  {
    titulo: 'Peça um orçamento',
    texto: 'Conte o que precisa e receba a proposta pela plataforma.',
  },
  { titulo: 'Combine', texto: 'Aceite o orçamento e fale com o profissional pelo WhatsApp.' },
  { titulo: 'Avalie', texto: 'Depois do serviço, compartilhe como foi a experiência.' },
]
</script>

<template>
  <LayoutAdaptavel>
    <PaginaInterna
      titulo="Central de ajuda"
      sobretitulo="Suporte"
      subtitulo="Respostas rápidas para as dúvidas mais comuns de quem contrata e de quem presta serviços."
    >
      <template #titulo>Como podemos <em>ajudar</em>?</template>

      <template #extra>
        <label class="busca-ajuda">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="2" />
            <path
              d="M20 20l-3.5-3.5"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
            />
          </svg>
          <input
            v-model="busca"
            type="search"
            placeholder="Busque por orçamento, senha, avaliação…"
            aria-label="Buscar na central de ajuda"
          />
        </label>
      </template>

      <section class="passos" aria-label="Como funciona">
        <article v-for="(passo, i) in PASSOS" :key="passo.titulo" class="passo">
          <span class="passo__numero">{{ i + 1 }}</span>
          <strong>{{ passo.titulo }}</strong>
          <p>{{ passo.texto }}</p>
        </article>
      </section>

      <section class="faq">
        <AbasSegmentadas
          v-if="!busca.trim()"
          v-model="grupo"
          :abas="abas"
          rotulo="Assuntos da ajuda"
        />
        <p v-else class="faq__resultado">
          {{ visiveis.length }} resultado(s) para “{{ busca.trim() }}”
        </p>

        <div v-if="visiveis.length" class="faq__lista">
          <div
            v-for="item in visiveis"
            :key="item.pergunta"
            class="faq__item"
            :class="{ 'faq__item--aberto': abertas.has(item.pergunta) }"
          >
            <button
              type="button"
              class="faq__pergunta"
              :aria-expanded="abertas.has(item.pergunta)"
              @click="alternar(item.pergunta)"
            >
              {{ item.pergunta }}
              <span class="faq__icone" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M12 5v14M5 12h14"
                    stroke="currentColor"
                    stroke-width="2.4"
                    stroke-linecap="round"
                  />
                </svg>
              </span>
            </button>
            <div class="faq__resposta">
              <div>
                <p>{{ item.resposta }}</p>
              </div>
            </div>
          </div>
        </div>

        <EstadoVazio
          v-else
          compacto
          titulo="Não encontramos essa dúvida"
          texto="Tente outras palavras ou fale com a gente pelo e-mail abaixo."
        />
      </section>

      <section class="contato">
        <div>
          <span class="contato__rotulo">Ainda precisa de ajuda?</span>
          <h2>Fale com a equipe Workinhoo</h2>
          <p>Respondemos em até 2 dias úteis.</p>
        </div>
        <div class="contato__acoes">
          <a href="mailto:workinhoo@gmail.com" class="contato__botao">workinhoo@gmail.com</a>
          <RouterLink
            v-if="authStore.isAuthenticated"
            :to="{ name: 'solicitacoes' }"
            class="contato__link"
          >
            Ver minhas solicitações
          </RouterLink>
          <RouterLink v-else :to="{ name: 'cadastrar' }" class="contato__link">
            Criar uma conta
          </RouterLink>
        </div>
      </section>
    </PaginaInterna>
  </LayoutAdaptavel>
</template>

<style scoped>
.busca-ajuda {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  width: 100%;
  max-width: 36rem;
  height: 3.25rem;
  margin-top: 1rem;
  padding: 0 1.1rem;
  border-radius: 1rem;
  background: var(--color-neutral-light-white);
  color: var(--color-primary-medium);
  box-shadow: 0 1rem 2.5rem rgba(12, 10, 48, 0.28);
}

.busca-ajuda input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  color: var(--color-neutral-dark);
  font-size: 0.92rem;
}

.passos {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
  gap: 1rem;
}

.passo {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  padding: 1.25rem;
  border: 1px solid rgba(201, 211, 227, 0.6);
  border-radius: var(--raio-cartao);
  background: var(--color-neutral-light-white);
}

.passo__numero {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  margin-bottom: 0.35rem;
  border-radius: 0.65rem;
  background: var(--color-primary-medium);
  color: var(--color-neutral-light-white);
  font-size: 0.9rem;
  font-weight: 700;
}

.passo strong {
  font-size: 0.98rem;
  color: var(--color-neutral-dark);
}

.passo p {
  font-size: 0.82rem;
  line-height: 1.5;
  color: var(--color-neutral-medium);
}

.faq {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.faq__resultado {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--color-neutral-dark);
}

.faq__lista {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.faq__item {
  border: 1px solid rgba(201, 211, 227, 0.6);
  border-radius: var(--raio-cartao);
  background: var(--color-neutral-light-white);
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease;
}

.faq__item--aberto {
  border-color: color-mix(in srgb, var(--color-primary-lightest) 80%, white);
  box-shadow: 0 0.75rem 1.75rem rgba(62, 58, 168, 0.08);
}

.faq__pergunta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  width: 100%;
  padding: 1.05rem 1.25rem;
  border: none;
  background: none;
  color: var(--color-neutral-dark);
  font-size: 0.95rem;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
}

.faq__icone {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 1.9rem;
  height: 1.9rem;
  border-radius: 50%;
  background: var(--color-neutral-light-lightest);
  color: var(--color-primary-medium);
  transition:
    transform 0.3s cubic-bezier(0.22, 1, 0.36, 1),
    background 0.2s ease;
}

.faq__item--aberto .faq__icone {
  transform: rotate(45deg);
  background: color-mix(in srgb, var(--color-primary-lightest) 30%, white);
}

.faq__resposta {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.3s cubic-bezier(0.22, 1, 0.36, 1);
}

.faq__item--aberto .faq__resposta {
  grid-template-rows: 1fr;
}

.faq__resposta > div {
  overflow: hidden;
}

.faq__resposta p {
  padding: 0 1.25rem 1.15rem;
  font-size: 0.88rem;
  line-height: 1.7;
  color: var(--color-neutral-medium);
}

.contato {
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

.contato__rotulo {
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-primary-lightest);
}

.contato h2 {
  font-size: 1.45rem;
  font-weight: 600;
}

.contato p {
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.82);
}

.contato__acoes {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
}

.contato__botao {
  display: inline-flex;
  align-items: center;
  min-height: 3rem;
  padding: 0 1.4rem;
  border-radius: 0.75rem;
  background: var(--color-neutral-light-white);
  color: var(--color-primary-dark);
  font-weight: 700;
  text-decoration: none;
  transition: transform 0.2s ease;
}

.contato__botao:hover {
  transform: translateY(-2px);
}

.contato__link {
  color: var(--color-neutral-light-white);
  font-size: 0.88rem;
  font-weight: 600;
}

@media (min-width: 768px) {
  .contato {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    padding: 2.5rem 3rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .faq__resposta,
  .faq__icone {
    transition: none;
  }
}
</style>
