<script setup lang="ts">
import BotaoAdicionar from '@/components/comum/BotaoAdicionar.vue'
import SecaoInicio from '@/components/inicio/SecaoInicio.vue'
import CabecalhoSecao from '@/components/inicio/CabecalhoSecao.vue'
import { useRouter } from 'vue-router'
import EstadoVazio from '@/components/comum/EstadoVazio.vue'
import { formatarMoeda } from '@/utils/formatos'
import type { Especialidade } from '@/types/prestador'
import specialtyIcon from '@/assets/icons/especialidade.svg'
import editPurpleIcon from '@/assets/icons/editar-roxo.svg'

defineProps<{ especialidades: Especialidade[] }>()

const router = useRouter()

function gerenciar() {
  router.push({ name: 'perfil', query: { aba: 'servicos' } })
}
</script>

<template>
  <SecaoInicio id="servicos">
    <CabecalhoSecao
      class="reveal"
      titulo="Serviços que você oferece"
      subtitulo="Cadastre e organize os serviços que você oferece para que os clientes encontrem exatamente o que procuram"
    />

    <EstadoVazio
      v-if="especialidades.length === 0"
      class="reveal reveal--delay-1"
      titulo="Nenhuma especialidade cadastrada"
      texto="Adicione suas especialidades e serviços para aparecer nas buscas dos clientes."
      compacto
    />

    <div v-else class="services-list reveal reveal--delay-1">
      <article v-for="servico in especialidades" :key="servico.id" class="service-card">
        <div class="service-card__header">
          <div class="service-card__identity">
            <img :src="specialtyIcon" alt="" />
            <div>
              <p class="service-card__type-label">Especialidade:</p>
              <h3 class="service-card__name">{{ servico.nome }}</h3>
              <p class="service-card__preco">
                {{
                  servico.precoBase
                    ? `A partir de ${formatarMoeda(servico.precoBase)}`
                    : 'Preço sob consulta'
                }}
              </p>
            </div>
          </div>

          <button type="button" class="edit-btn" @click="gerenciar">
            Editar
            <img :src="editPurpleIcon" alt="" class="edit-btn__icon" />
          </button>
        </div>

        <hr class="service-card__divider" />

        <div class="service-card__subservices">
          <p class="service-card__sublabel">Serviços oferecidos:</p>
          <div class="service-card__tags">
            <span v-for="sub in servico.servicos" :key="sub.nome" class="service-tag">
              {{ sub.nome }}
            </span>
            <span v-if="servico.servicos.length === 0" class="service-card__sem-servicos">
              Nenhum serviço específico cadastrado
            </span>
          </div>
        </div>
      </article>
    </div>

    <BotaoAdicionar class="reveal reveal--delay-2" @click="gerenciar"
      >Adicionar especialidade</BotaoAdicionar
    >
  </SecaoInicio>
</template>

<style scoped>
.service-card__divider {
  margin: 0;
  border: 0;
  height: 1px;
  background: rgba(62, 58, 168, 0.1);
  width: 100%;
}

.services-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.service-card {
  padding: 1.25rem;
  border: 1px solid rgba(201, 211, 227, 0.65);
  border-radius: 0.9rem;
  background: var(--color-neutral-light-white);
  display: flex;
  flex-direction: column;
  gap: 1rem;
  box-shadow: 0 0.125rem 0.5rem rgba(22, 29, 39, 0.04);
  transition:
    transform 260ms cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 260ms ease,
    border-color 220ms ease;
}

.service-card:hover {
  transform: translateY(-0.2rem);
  border-color: rgba(107, 104, 202, 0.28);
  box-shadow: 0 0.5rem 1.25rem rgba(22, 29, 39, 0.08);
}

.service-card__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
}

.service-card__identity {
  display: flex;
  align-items: center;
  gap: 0.875rem;
  min-width: 0;
}

.service-card__type-label {
  font-size: 0.6875rem;
  color: var(--color-neutral-lightest);
  font-weight: 500;
}

.service-card__preco {
  margin: 0.15rem 0 0;
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--color-success-dark);
}

.service-card__sem-servicos {
  font-size: 0.8125rem;
  color: var(--color-neutral-light);
}

.service-card__name {
  font-size: 1rem;
  font-weight: 600;
  color: var(--color-neutral-dark);
  margin: 0;
}

.edit-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.4rem 0.85rem;
  border: 0.125rem solid rgba(62, 58, 168, 0.5);
  border-radius: 0.55rem;
  background: transparent;
  color: var(--color-primary-medium);
  font-size: 0.8125rem;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  transition:
    transform 220ms cubic-bezier(0.22, 1, 0.36, 1),
    background 220ms ease,
    border-color 220ms ease;
}

.edit-btn:hover {
  transform: translateY(-0.1rem);
  background: rgba(62, 58, 168, 0.06);
  border-color: var(--color-primary-medium);
}

.edit-btn__icon {
  width: 0.8rem;
  height: 0.8rem;
}

.service-card__subservices {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.service-card__sublabel {
  font-size: 0.6875rem;
  color: var(--color-neutral-lightest);
  margin: 0;
  font-weight: 500;
}

.service-card__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
}

.service-tag {
  display: inline-flex;
  align-items: center;
  padding: 0.4rem 0.8rem;
  border: 1px solid color-mix(in srgb, var(--color-primary-lightest) 45%, white);
  border-radius: 999px;
  background: color-mix(in srgb, var(--color-primary-lightest) 18%, white);
  color: var(--color-primary-dark);
  font-size: 0.75rem;
  font-weight: 600;
  transition:
    background 220ms ease,
    border-color 220ms ease;
}

.service-tag:hover {
  border-color: var(--color-primary-lightest);
  background: color-mix(in srgb, var(--color-primary-lightest) 30%, white);
}

@media (min-width: 768px) {
  .service-card {
    padding: 1.5rem;
  }

  .service-card__preco {
    margin: 0.15rem 0 0;
    font-size: 0.75rem;
    font-weight: 500;
    color: var(--color-success-dark);
  }

  .service-card__sem-servicos {
    font-size: 0.8125rem;
    color: var(--color-neutral-light);
  }

  .service-card__name {
    font-size: 1.125rem;
  }
}

@media (hover: none) {
  .service-card:hover,
  .edit-btn:hover {
    transform: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .service-card,
  .edit-btn,
  .service-tag {
    animation: none !important;
    transition: none !important;
  }
}
</style>
