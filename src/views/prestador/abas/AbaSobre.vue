<script setup lang="ts">
import { ref, computed } from 'vue'
import type { Prestador } from '@/types/prestador'
import { formatarMoeda } from '@/utils/formatos'
import locationIcon from '@/assets/icons/localizacao-circulo.svg'
import specialtyIcon from '@/assets/icons/especialidade.svg'

const props = defineProps<{
  prestador: Prestador
  ehProprio: boolean
  podeAvaliar?: boolean
}>()

const emit = defineEmits<{ solicitar: [especialidade: string]; avaliar: [] }>()

const bioExpanded = ref(false)
const BIO_LIMIT = 400

const hasLongBio = computed(() => (props.prestador.bio?.length ?? 0) > BIO_LIMIT)

const displayedBio = computed(() => {
  const bio = props.prestador.bio ?? ''
  if (!hasLongBio.value || bioExpanded.value) return bio
  return bio.slice(0, BIO_LIMIT) + '...'
})

const precosReferencia = computed(() =>
  [
    { rotulo: 'Por hora', valor: props.prestador.precosReferencia.hora },
    { rotulo: 'Diária', valor: props.prestador.precosReferencia.diaria },
    { rotulo: 'Quinzena', valor: props.prestador.precosReferencia.quinzena },
    { rotulo: 'Mensal', valor: props.prestador.precosReferencia.mes },
  ].filter((p) => p.valor !== null),
)

const temCondicoes = computed(
  () =>
    precosReferencia.value.length > 0 ||
    props.prestador.formasPagamento.length > 0 ||
    props.prestador.extras.length > 0,
)
</script>

<template>
  <div id="panel-sobre" role="tabpanel" aria-labelledby="tab-sobre">
    <div class="sobre-grid">
      <div class="card">
        <h2 class="card__title">Conheça o profissional</h2>
        <p class="card__body">
          {{ displayedBio || 'Este profissional ainda não escreveu uma apresentação.' }}
        </p>
        <button
          v-if="hasLongBio"
          class="show-more"
          :aria-expanded="bioExpanded"
          @click="bioExpanded = !bioExpanded"
        >
          {{ bioExpanded ? 'Mostrar menos' : 'Mostrar mais' }}
        </button>
      </div>

      <div class="card areas-card">
        <h2 class="card__title">
          <span class="areas-card__title-inner">
            <img :src="locationIcon" alt="" aria-hidden="true" width="33" height="33" />
            Áreas atendidas
          </span>
        </h2>
        <p class="areas-card__location">
          {{ prestador.area.cidade }} – {{ prestador.area.estado }}
        </p>
        <p class="areas-card__label">Atende:</p>
        <div class="bairro-tags">
          <span v-if="prestador.area.atendeCidadeToda" class="bairro-tag"> Toda a cidade </span>
          <span v-for="bairro in prestador.area.bairros" v-else :key="bairro" class="bairro-tag">
            {{ bairro }}
          </span>
        </div>
      </div>
    </div>

    <div class="divider"></div>

    <h2 class="section-title">Especialidade(s)</h2>

    <div class="especialidades-grid">
      <div v-for="esp in prestador.especialidades" :key="esp.id" class="especialidade-card">
        <div class="especialidade-card__header">
          <div class="especialidade-icon" aria-hidden="true">
            <img :src="specialtyIcon" alt="" width="35" height="35" />
          </div>
          <div>
            <div class="especialidade-card__name">{{ esp.nome }}</div>
            <div class="especialidade-card__sub">Serviços oferecidos</div>
          </div>
        </div>

        <div class="servico-tags">
          <span v-for="servico in esp.servicos" :key="servico.nome" class="servico-tag">
            {{ servico.nome }}
            <b v-if="servico.preco !== null" class="servico-tag__preco">
              {{ formatarMoeda(servico.preco) }}
            </b>
          </span>
          <span v-if="!esp.servicos.length" class="servico-tag servico-tag--vazio">
            Serviços combinados no orçamento
          </span>
        </div>

        <div class="especialidade-card__footer">
          <div>
            <div class="preco-label">A partir de:</div>
            <div class="preco-valor">
              {{ esp.precoBase !== null ? formatarMoeda(esp.precoBase) : 'Sob consulta' }}
            </div>
          </div>
          <button
            v-if="!ehProprio"
            class="btn-primario especialidade-botao"
            type="button"
            @click="emit('solicitar', esp.nome)"
          >
            Solicitar orçamento
          </button>
        </div>
      </div>
    </div>

    <template v-if="temCondicoes">
      <div class="divider divider--condicoes"></div>

      <h2 class="section-title">Preços e condições</h2>

      <div class="condicoes">
        <div v-if="precosReferencia.length" class="card condicoes__card">
          <h3 class="condicoes__titulo">Valores de referência</h3>
          <dl class="condicoes__precos">
            <div v-for="preco in precosReferencia" :key="preco.rotulo">
              <dt>{{ preco.rotulo }}</dt>
              <dd>{{ formatarMoeda(preco.valor) }}</dd>
            </div>
          </dl>
        </div>

        <div v-if="prestador.formasPagamento.length" class="card condicoes__card">
          <h3 class="condicoes__titulo">Formas de pagamento</h3>
          <div class="bairro-tags">
            <span v-for="forma in prestador.formasPagamento" :key="forma" class="bairro-tag">
              {{ forma }}
            </span>
          </div>
        </div>

        <div v-if="prestador.extras.length" class="card condicoes__card">
          <h3 class="condicoes__titulo">Adicionais</h3>
          <ul class="condicoes__extras">
            <li v-for="extra in prestador.extras" :key="extra.nome">
              <span>{{ extra.nome }}</span>
              <strong>{{
                extra.preco !== null ? formatarMoeda(extra.preco) : 'A combinar'
              }}</strong>
            </li>
          </ul>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
#panel-sobre {
  animation: surgir 0.5s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.sobre-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(16.25rem, 0.5fr);
  gap: 1.5rem;
  margin: 2rem 1.5rem;
  padding-bottom: 2rem;
}

.card {
  position: relative;
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--color-neutral-light-white) 97%, white) 0%,
    var(--color-neutral-light-white) 100%
  );
  border: 0.0625rem solid var(--color-neutral-light-light);
  border-radius: 1rem;
  padding: 1.5rem;
  box-shadow:
    0 0.0625rem 0.1875rem rgba(22, 29, 39, 0.07),
    0 0.75rem 1.75rem rgba(22, 29, 39, 0.04);
  min-width: 0;
  overflow: hidden;
  transition:
    transform 260ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 260ms cubic-bezier(0.22, 1, 0.36, 1),
    border-color 220ms ease,
    background 220ms ease;
}

.card::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    135deg,
    color-mix(in srgb, var(--color-primary-lightest) 14%, transparent) 0%,
    transparent 38%,
    color-mix(in srgb, var(--color-primary-lightest) 8%, transparent) 100%
  );
  opacity: 0;
  transition: opacity 260ms ease;
  pointer-events: none;
}

.card:hover {
  transform: translateY(-0.1875rem);
  border-color: color-mix(in srgb, var(--color-primary-lightest) 55%, white);
  box-shadow:
    0 0.25rem 0.75rem rgba(22, 29, 39, 0.08),
    0 1.25rem 2.5rem rgba(22, 29, 39, 0.08);
}

.card:hover::before {
  opacity: 1;
}

.card__title {
  font-size: 1.5625rem;
  font-weight: 600;
  color: var(--color-neutral-medium);
  margin-bottom: 1rem;
  line-height: 1.2;
}

.card__body {
  font-size: 0.875rem;
  color: var(--color-neutral-medium);
  line-height: 1.75;
}

.show-more {
  color: var(--color-primary-medium);
  font-weight: 600;
  font-size: 0.875rem;
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  margin-top: 0.5rem;
  transition:
    color 180ms ease,
    transform 180ms ease,
    opacity 180ms ease;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
}

.show-more:hover {
  color: var(--color-primary-dark);
  transform: translateX(0.125rem);
}

.areas-card__title-inner {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

.areas-card__title-inner img {
  flex-shrink: 0;
  transition: transform 220ms ease;
}

.areas-card:hover .areas-card__title-inner img {
  transform: scale(1.05) rotate(-4deg);
}

.areas-card__location {
  font-weight: 700;
  font-size: 0.875rem;
  color: var(--color-neutral-dark);
  margin-bottom: 0.25rem;
}

.areas-card__label {
  font-size: 0.75rem;
  color: var(--color-neutral-light);
  margin-bottom: 0.75rem;
}

.bairro-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.bairro-tag {
  padding: 0.25rem 0.75rem;
  background: var(--color-secondary-lightest);
  color: var(--color-secondary-dark);
  border-radius: 0.5rem;
  font-size: 0.75rem;
  font-weight: 600;
  transition:
    transform 180ms ease,
    box-shadow 220ms ease,
    background 220ms ease;
}

.bairro-tag:hover {
  transform: translateY(-0.0625rem);
  box-shadow: 0 0.5rem 1rem rgba(22, 29, 39, 0.06);
}

.section-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--color-neutral-dark);
  margin: 1.25rem 1.5rem;
  animation: section-fade 0.5s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.divider {
  height: 0.0625rem;
  background: var(--color-neutral-light-light);
  margin: 0 auto;
  width: 100%;
}

.especialidades-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 17.5rem), 1fr));
  gap: 1.5rem;
  margin: 0 1.5rem;
  align-items: stretch;
}

.especialidade-card {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  background: var(--color-neutral-light-white);
  border: 0.0625rem solid var(--color-neutral-light-light);
  border-radius: 1rem;
  box-shadow:
    0 0.0625rem 0.1875rem rgba(22, 29, 39, 0.07),
    0 0.75rem 1.75rem rgba(22, 29, 39, 0.04);
  min-width: 0;
  overflow: hidden;
  transition:
    transform 260ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 260ms cubic-bezier(0.22, 1, 0.36, 1),
    border-color 220ms ease;
}

.especialidade-card::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    145deg,
    color-mix(in srgb, var(--color-primary-lightest) 12%, transparent) 0%,
    transparent 45%,
    color-mix(in srgb, var(--color-primary-lightest) 8%, transparent) 100%
  );
  opacity: 0;
  transition: opacity 260ms ease;
  pointer-events: none;
}

.especialidade-card:hover {
  transform: translateY(-0.25rem);
  border-color: color-mix(in srgb, var(--color-primary-lightest) 55%, white);
  box-shadow:
    0 0.375rem 1rem rgba(22, 29, 39, 0.08),
    0 1.5rem 2.75rem rgba(22, 29, 39, 0.08);
}

.especialidade-card:hover::before {
  opacity: 1;
}

.especialidade-card__header {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  margin-bottom: 1rem;
  padding: 1.5rem 1.5rem 0;
}

.especialidade-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: transform 220ms ease;
}

.especialidade-card:hover .especialidade-icon {
  transform: translateY(-0.125rem) scale(1.04);
}

.especialidade-card__name {
  font-weight: 700;
  font-size: 1rem;
  color: var(--color-neutral-medium);
  word-break: break-word;
  line-height: 1.35;
}

.especialidade-card__sub {
  font-size: 0.75rem;
  color: var(--color-neutral-light-dark);
}

.servico-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
  padding: 0 1.5rem;
}

.servico-tag {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.3rem 0.75rem;
  background: var(--color-primary-lightest);
  border-radius: 0.5rem;
  font-size: 0.75rem;
  color: var(--color-neutral-dark);
  font-weight: 500;
  transition:
    transform 180ms ease,
    background 220ms ease,
    box-shadow 220ms ease;
}

.servico-tag:hover {
  transform: translateY(-0.0625rem);
  box-shadow: 0 0.5rem 1rem rgba(22, 29, 39, 0.05);
}

.especialidade-card__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.5rem;
  border-bottom-left-radius: 1rem;
  border-bottom-right-radius: 1rem;
  border-top: 0.0625rem solid var(--color-neutral-light-light);
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--color-neutral-light-light) 94%, white) 0%,
    var(--color-neutral-light-light) 100%
  );
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: auto;
}

.preco-label {
  font-size: 0.75rem;
  color: var(--color-neutral-medium);
  margin-bottom: 0.125rem;
}

.preco-valor {
  font-size: 1.125rem;
  font-weight: 700;
  color: var(--color-neutral-dark);
}

@keyframes section-fade {
  from {
    opacity: 0;
    transform: translateY(0.5rem);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.servico-tag__preco {
  padding: 0.1rem 0.45rem;
  border-radius: 0.35rem;
  background: var(--color-neutral-light-white);
  font-size: 0.7rem;
  font-weight: 700;
  color: var(--color-primary-darkest);
}

.servico-tag:has(.servico-tag__preco) {
  padding-right: 0.35rem;
}

.servico-tag--vazio {
  opacity: 0.7;
}

.divider--condicoes {
  margin-top: 2.5rem;
}

.condicoes {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
  gap: 1.25rem;
  margin: 0 1.5rem;
  align-items: start;
}

.condicoes__card {
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
}

.condicoes__titulo {
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--color-neutral-light-light);
  font-size: 1rem;
  font-weight: 600;
  color: var(--color-neutral-dark);
}

.condicoes__precos {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
}

.condicoes__precos div {
  padding: 0.75rem;
  border-radius: 0.75rem;
  background: var(--color-neutral-light-lightest);
}

.condicoes__precos dt {
  font-size: 0.72rem;
  color: var(--color-neutral-lightest);
}

.condicoes__precos dd {
  margin-top: 0.15rem;
  font-size: 1rem;
  font-weight: 700;
  color: var(--color-neutral-dark);
}

.condicoes__extras {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  list-style: none;
}

.condicoes__extras li {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px dashed var(--color-neutral-light-medium);
  font-size: 0.86rem;
  color: var(--color-neutral-medium);
}

.condicoes__extras li:last-child {
  border-bottom: none;
}

.condicoes__extras strong {
  color: var(--color-neutral-dark);
}

@media (max-width: 75rem) {
  .sobre-grid,
  .especialidades-grid,
  .condicoes,
  .section-title {
    margin-left: 1.25rem;
    margin-right: 1.25rem;
  }
}

@media (max-width: 56.25rem) {
  .sobre-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 42.5rem) {
  .especialidade-botao {
    width: 100%;
  }

  .sobre-grid {
    margin: 1.5rem 1rem;
    gap: 1rem;
    padding-bottom: 1.5rem;
  }

  .section-title {
    margin: 1.25rem 1rem 1rem;
    font-size: 1.125rem;
  }

  .condicoes {
    margin: 0 1rem;
  }

  .especialidades-grid {
    margin: 0 1rem;
    gap: 1rem;
    grid-template-columns: 1fr;
  }

  .card,
  .especialidade-card__header,
  .servico-tags,
  .especialidade-card__footer {
    padding-left: 1rem;
    padding-right: 1rem;
  }

  .card {
    padding-top: 1.25rem;
    padding-bottom: 1.25rem;
  }

  .card__title {
    font-size: 1.25rem;
  }

  .especialidade-card__footer {
    flex-direction: column;
    align-items: stretch;
  }
}

@media (max-width: 30rem) {
  .sobre-grid {
    margin: 1.25rem 0.875rem;
  }

  .section-title {
    margin: 1.125rem 0.875rem 0.875rem;
  }

  .especialidades-grid {
    margin: 0 0.875rem;
  }

  .card {
    border-radius: 0.875rem;
  }

  .especialidade-card {
    border-radius: 0.875rem;
  }

  .especialidade-card__footer {
    border-bottom-left-radius: 0.875rem;
    border-bottom-right-radius: 0.875rem;
  }

  .card__body,
  .areas-card__location,
  .show-more {
    font-size: 0.8125rem;
  }

  .bairro-tag,
  .servico-tag,
  .preco-label,
  .especialidade-card__sub,
  .areas-card__label {
    font-size: 0.75rem;
  }

  .preco-valor {
    font-size: 1rem;
  }
}

@media (hover: none) {
  .card:hover,
  .especialidade-card:hover,
  .bairro-tag:hover,
  .servico-tag:hover,
  .show-more:hover {
    transform: none;
  }

  .card:hover::before,
  .especialidade-card:hover::before {
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  #panel-sobre,
  .sobre-grid,
  .card,
  .card::before,
  .show-more,
  .bairro-tag,
  .section-title,
  .especialidade-card,
  .especialidade-card::before,
  .especialidade-icon,
  .servico-tag {
    animation: none !important;
    transition: none !important;
  }
}
</style>
