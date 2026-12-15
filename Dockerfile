# syntax=docker/dockerfile:1

FROM node:22.19.0-bookworm-slim AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run check:types && npm run build

FROM node:22.19.0-bookworm-slim AS runtime

ENV NODE_ENV=production \
    PORT=3000

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev \
    && npm cache clean --force

COPY --from=build --chown=node:node /app/dist ./dist

RUN mkdir -p /app/data \
    && chown node:node /app/data

USER node

EXPOSE 3000

CMD ["node", "dist/server.mjs"]
