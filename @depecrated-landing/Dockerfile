FROM oven/bun:1.2.23-alpine AS base

FROM base AS builder
WORKDIR /build

COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

COPY src ./src
COPY public ./public
COPY astro.config.mjs ./
COPY tsconfig.json ./
COPY starwind.config.json ./

RUN bun run build

FROM base AS runtime
WORKDIR /app

RUN addgroup --system --gid 1001 app
RUN adduser --system --uid 1001 app

COPY --from=builder /build/dist ./dist
COPY --from=builder /build/node_modules ./node_modules
COPY --from=builder /build/package.json ./
COPY --from=builder /build/public ./public

USER app

ENV HOST=0.0.0.0
ENV PORT=8080

EXPOSE 8080

CMD ["bun", "dist/server/entry.mjs"]
