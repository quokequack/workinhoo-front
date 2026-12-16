# Mantenha este arquivo alinhado ao Dockerfile.vercel para execução local.

FROM node:24-alpine AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

ARG VITE_API_URL
ARG VITE_API_SIMULADA=false
ENV VITE_API_URL=${VITE_API_URL}
ENV VITE_API_SIMULADA=${VITE_API_SIMULADA}

RUN npm run build-only

FROM caddy:2-alpine

ENV PORT=8080

COPY --from=build /app/dist /app/dist
COPY Caddyfile /etc/caddy/Caddyfile

EXPOSE 8080
