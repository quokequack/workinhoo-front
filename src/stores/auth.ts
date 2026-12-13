import { defineStore } from 'pinia'
import { buscarUsuarioLogado, sair } from '@/services/autenticacao'
import type { AuthUser } from '@/types/usuario'

interface AuthState {
    user: AuthUser | null
    initialized: boolean
    loading: boolean
}

export const useAuthStore = defineStore('auth', {
    state: (): AuthState => ({
        user: null,
        initialized: false,
        loading: false,
    }),

    getters: {
        isAuthenticated: (state) => !!state.user,
        isPrestador: (state) => !!state.user?.is_prestador,
    },

    actions: {
        async fetchMe() {
            this.loading = true

            try {
                this.user = await buscarUsuarioLogado()
            } catch {
                this.user = null
            } finally {
                this.loading = false
                this.initialized = true
            }
        },

        async ensureUserLoaded() {
            if (!this.initialized) {
                await this.fetchMe()
            }
        },

        async logout() {
            try {
                await sair()
            } finally {
                this.user = null
                this.initialized = true
            }
        },

        clearAuth() {
            this.user = null
            this.initialized = true
        },
    },
})