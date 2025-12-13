FROM oven/bun:1-alpine AS base

FROM base AS deps
WORKDIR /app

RUN apk add --no-cache python3 make g++ cairo-dev jpeg-dev giflib-dev pixman-dev vips-dev

COPY package.json bun.lockb ./

RUN --mount=type=cache,target=/root/.bun/install/cache \
    bun install --frozen-lockfile

FROM base AS builder
WORKDIR /app

RUN apk add --no-cache python3 make g++ cairo-dev jpeg-dev giflib-dev pixman-dev vips-dev

COPY --from=deps /app/node_modules ./node_modules

ARG CACHE_BUST
RUN echo "Source cache bust: $CACHE_BUST"

COPY . .

ARG NEXT_PUBLIC_BACKEND_BASE_URL
ARG NEXT_PUBLIC_BACKEND_WEBSOCKET_URL
ARG NEXT_PUBLIC_AI_BASE_URL
ARG NEXT_PUBLIC_AI_WEBSOCKET_URL
ARG NEXT_PUBLIC_CLOUDSTORE_SERVER_URL
ARG NEXT_PUBLIC_AUTH_BASE_URL
ARG NEXT_PUBLIC_ALLOWED_ORIGINS
ARG NEXT_PUBLIC_ENABLE_AI_CHAT
ARG NEXT_PUBLIC_ENABLE_COLLABORATION
ARG NEXT_PUBLIC_ENABLE_FILE_UPLOAD
ARG NEXT_PUBLIC_DEBUG_MODE
ARG NEXT_PUBLIC_ENABLE_REACT_SCAN
ARG NEXT_PUBLIC_ENABLE_PWA
ARG NEXT_PUBLIC_ENVIRONMENT
ARG DOCLING_SERVICE_URL

ENV NEXT_PUBLIC_BACKEND_BASE_URL=$NEXT_PUBLIC_BACKEND_BASE_URL
ENV NEXT_PUBLIC_BACKEND_WEBSOCKET_URL=$NEXT_PUBLIC_BACKEND_WEBSOCKET_URL
ENV NEXT_PUBLIC_AI_BASE_URL=$NEXT_PUBLIC_AI_BASE_URL
ENV NEXT_PUBLIC_AI_WEBSOCKET_URL=$NEXT_PUBLIC_AI_WEBSOCKET_URL
ENV NEXT_PUBLIC_CLOUDSTORE_SERVER_URL=$NEXT_PUBLIC_CLOUDSTORE_SERVER_URL
ENV NEXT_PUBLIC_AUTH_BASE_URL=$NEXT_PUBLIC_AUTH_BASE_URL
ENV NEXT_PUBLIC_ALLOWED_ORIGINS=$NEXT_PUBLIC_ALLOWED_ORIGINS
ENV NEXT_PUBLIC_ENABLE_AI_CHAT=$NEXT_PUBLIC_ENABLE_AI_CHAT
ENV NEXT_PUBLIC_ENABLE_COLLABORATION=$NEXT_PUBLIC_ENABLE_COLLABORATION
ENV NEXT_PUBLIC_ENABLE_FILE_UPLOAD=$NEXT_PUBLIC_ENABLE_FILE_UPLOAD
ENV NEXT_PUBLIC_DEBUG_MODE=$NEXT_PUBLIC_DEBUG_MODE
ENV NEXT_PUBLIC_ENABLE_REACT_SCAN=$NEXT_PUBLIC_ENABLE_REACT_SCAN
ENV NEXT_PUBLIC_ENABLE_PWA=$NEXT_PUBLIC_ENABLE_PWA
ENV NEXT_PUBLIC_ENVIRONMENT=$NEXT_PUBLIC_ENVIRONMENT
ENV DOCLING_SERVICE_URL=$DOCLING_SERVICE_URL
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production

RUN bun run build:dependencies && bun run build

FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV NEXT_PUBLIC_ENABLE_PWA=true

# Runtime dependencies for Chromium (PDF generation), Sharp (image conversion), and native modules
RUN apk add --no-cache \
    chromium \
    nss \
    freetype \
    harfbuzz \
    ca-certificates \
    ttf-freefont \
    cairo \
    jpeg \
    giflib \
    pixman \
    vips

# Tell @sparticuz/chromium to use system chromium
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true
ENV CHROMIUM_PATH=/usr/bin/chromium-browser

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/public ./public

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["bun", "server.js"]
