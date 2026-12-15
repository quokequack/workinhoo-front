<script setup lang="ts">
import LayoutAutenticacao from '@/components/autenticacao/LayoutAutenticacao.vue'
import CampoSenha from '@/components/comum/CampoSenha.vue'
import RequisitosSenha from '@/components/comum/RequisitosSenha.vue'
import ilustracaoRecuperarSenha from '@/assets/images/ilustracoes/recuperar-senha.svg'
import IndicadorEtapas from '@/components/comum/IndicadorEtapas.vue'
import ModalVerificarCodigo from '@/components/recuperar-senha/ModalVerificarCodigo.vue'
import ModalSucesso from '@/components/comum/ModalSucesso.vue'
import { useRecuperacaoSenha } from '@/composables/useRecuperacaoSenha'

const {
  stepAtual,
  form,
  enviado,
  tocado,
  agitando,
  modalCodigoAberto,
  modalSucessoAberto,
  carregando,
  erroEmailServidor,
  erroSenhaServidor,
  requisitos,
  senhaForte,
  mostrarRequisitos,
  senhasErro,
  emailValido,
  modalRef,
  enviarCodigo,
  confirmarCodigo,
  reenviarCodigo,
  redefinirSenha,
  voltarStep1,
  irParaLogin,
} = useRecuperacaoSenha()
</script>

<template>
  <LayoutAutenticacao
    titulo="Recupere sua conta"
    subtitulo="Siga os passos para redefinir sua senha."
    :imagem="ilustracaoRecuperarSenha"
    imagem-alt="Ilustração de recuperação de senha"
    botao-rotulo="Voltar"
    botao-para="/entrar"
    botao-voltar
    convite="Não tem conta?"
    link-rotulo="Cadastrar"
    link-para="/cadastrar"
    slogan="Vamos recuperar seu acesso 🔑"
  >
    <IndicadorEtapas :step-atual="stepAtual" :rotulos="['Verificar email', 'Nova senha']" />

    <div class="form-container">
      <Transition name="etapa" mode="out-in">
        <section v-if="stepAtual === 1" key="etapa-email">
          <div class="form-cabecalho">
            <h1 class="form-titulo">Verifique seu email</h1>
            <p class="form-subtitulo">Informe seu email para receber o código de verificação.</p>
          </div>

          <form
            class="form-campos"
            :class="{ 'form-agitando': agitando }"
            novalidate
            @submit.prevent="enviarCodigo"
          >
            <div class="form-grupo">
              <label class="form-rotulo">Email</label>
              <input
                v-model="form.email"
                type="email"
                class="form-input"
                placeholder="seu@email.com"
                autocomplete="email"
                :class="{
                  'input-erro':
                    !!erroEmailServidor ||
                    (enviado && !form.email) ||
                    ((enviado || tocado.email) && form.email && !emailValido(form.email)),
                }"
                @blur="tocado.email = true"
              />
              <p v-if="enviado && !form.email" class="erro-texto">Campo obrigatório</p>
              <p
                v-else-if="(enviado || tocado.email) && form.email && !emailValido(form.email)"
                class="erro-texto"
              >
                Email inválido
              </p>
              <p v-else-if="erroEmailServidor" class="erro-texto">{{ erroEmailServidor }}</p>
            </div>

            <div class="form-acoes">
              <button type="submit" class="btn-primario btn-bloco" :disabled="carregando">
                <span v-if="!carregando">Enviar código</span>
                <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" class="spinner">
                  <circle
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    stroke-width="3"
                    stroke-dasharray="31.4 31.4"
                    stroke-linecap="round"
                  />
                </svg>
              </button>
            </div>
          </form>
        </section>

        <section v-else key="etapa-senha">
          <div class="form-cabecalho">
            <h1 class="form-titulo">Nova senha</h1>
            <p class="form-subtitulo">Crie uma nova senha para acessar sua conta.</p>
          </div>

          <form
            class="form-campos"
            :class="{ 'form-agitando': agitando }"
            novalidate
            @submit.prevent="redefinirSenha"
          >
            <div class="form-grupo">
              <label class="form-rotulo">Senha</label>
              <CampoSenha
                v-model="form.senha"
                autocomplete="new-password"
                :erro="(enviado && !form.senha) || (enviado && !!form.senha && !senhaForte)"
                @blur="tocado.senha = true"
              />
              <p v-if="enviado && !form.senha" class="erro-texto">Campo obrigatório</p>
              <RequisitosSenha :visivel="mostrarRequisitos" :requisitos="requisitos" />
            </div>

            <div class="form-grupo">
              <label class="form-rotulo">Confirmar senha</label>
              <CampoSenha
                v-model="form.confirmarSenha"
                autocomplete="new-password"
                :erro="senhasErro || (enviado && !form.confirmarSenha)"
                @blur="tocado.confirmarSenha = true"
              />
              <p v-if="senhasErro" class="erro-texto">As senhas não coincidem</p>
              <p v-else-if="enviado && !form.confirmarSenha" class="erro-texto">
                Campo obrigatório
              </p>
            </div>

            <p v-if="erroSenhaServidor" class="erro-texto">{{ erroSenhaServidor }}</p>

            <div class="form-acoes">
              <button type="submit" class="btn-primario btn-bloco" :disabled="carregando">
                <span v-if="!carregando">Redefinir senha</span>
                <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" class="spinner">
                  <circle
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    stroke-width="3"
                    stroke-dasharray="31.4 31.4"
                    stroke-linecap="round"
                  />
                </svg>
              </button>
            </div>

            <div class="divisor">
              <span class="divisor-linha"></span>
              <span class="divisor-texto">ou</span>
              <span class="divisor-linha"></span>
            </div>

            <button type="button" class="btn-secundario btn-bloco" @click="voltarStep1">
              Voltar
            </button>
          </form>
        </section>
      </Transition>
    </div>

    <ModalVerificarCodigo
      ref="modalRef"
      :aberto="modalCodigoAberto"
      :email="form.email"
      :carregando="carregando"
      @fechar="modalCodigoAberto = false"
      @confirmar="confirmarCodigo"
      @reenviar="reenviarCodigo"
    />

    <ModalSucesso
      :aberto="modalSucessoAberto"
      titulo="Senha redefinida com sucesso!"
      subtitulo="Agora você já pode acessar sua conta normalmente."
      botao-texto="Ir para o login"
      fechavel
      @confirmar="irParaLogin"
      @fechar="modalSucessoAberto = false"
    />
  </LayoutAutenticacao>
</template>
