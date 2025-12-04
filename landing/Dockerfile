FROM node:20-slim AS builder

RUN npm install -g bun

WORKDIR /build

COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

COPY src ./src
COPY public ./public
COPY astro.config.mjs ./
COPY tsconfig.json ./
COPY starwind.config.json ./

RUN bun run build

FROM node:20-slim

RUN npm install -g bun

WORKDIR /app

COPY --from=builder /build/dist ./dist
COPY --from=builder /build/node_modules ./node_modules
COPY --from=builder /build/package.json ./

ENV HOST=0.0.0.0
ENV PORT=8080

EXPOSE 8080

CMD ["node", "dist/server/entry.mjs"]
