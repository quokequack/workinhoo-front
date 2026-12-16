# workinhoo-front

This template should help get you started developing with Vue 3 in Vite.

## Recommended IDE Setup

[VS Code](https://code.visualstudio.com/) + [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Recommended Browser Setup

- Chromium-based browsers (Chrome, Edge, Brave, etc.):
  - [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd)
  - [Turn on Custom Object Formatter in Chrome DevTools](http://bit.ly/object-formatters)
- Firefox:
  - [Vue.js devtools](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)
  - [Turn on Custom Object Formatter in Firefox DevTools](https://fxdx.dev/firefox-devtools-custom-object-formatters/)

## Type Support for `.vue` Imports in TS

TypeScript cannot handle type information for `.vue` imports by default, so we replace the `tsc` CLI with `vue-tsc` for type checking. In editors, we need [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) to make the TypeScript language service aware of `.vue` types.

## Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).

## Project Setup

```sh
npm install
```

### Compile and Hot-Reload for Development

```sh
npm run dev
```

### Type-Check, Compile and Minify for Production

```sh
npm run build
```

### Lint with [ESLint](https://eslint.org/)

```sh
npm run lint
```

## API Laravel real

Use no `.env` do frontend:

```dotenv
VITE_API_URL=http://localhost:8000/
VITE_API_SIMULADA=false
```

Na API, aplique as migrations e configure `FRONTEND_URL=http://localhost:5173` e `SANCTUM_STATEFUL_DOMAINS` incluindo `localhost:5173`. Mantenha o mesmo hostname nos dois projetos para os cookies de sessão e CSRF. A documentação da API descreve carga dos catálogos, geocodificação e fila de e-mails.

Os serviços normalizam os Resources Laravel para os tipos usados pelas telas: categorias por slug/ID, resultados paginados, perfis, preços e UUIDs do portfólio. Solicitações, recibos, avaliações e notificações usam o backend persistente. O modo simulado fica disponível somente quando `VITE_API_SIMULADA=true`.
