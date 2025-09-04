FROM oven/bun:1 AS build-packages
WORKDIR /repo
# Install and build local packages (packages are provided as a tarball by Cloud Build)
ADD packages.tar /repo
RUN cd packages/tiptap-collaboration-caret-plus \
    && bun install \
    && bun run build \
    && cd - >/dev/null \
    && cd packages/tiptap-pagination-plus \
    && bun install \
    && bun run build

FROM oven/bun:1 AS build-web
WORKDIR /repo/web

# Build arguments for environment configuration
ARG NODE_ENV=production
ARG PUBLIC_ENVIRONMENT=production
ARG PUBLIC_BACKEND_BASE_URL
ARG PUBLIC_AI_BASE_URL
ARG PUBLIC_API_URL
ARG PUBLIC_ENABLE_AI_CHAT=true
ARG PUBLIC_ENABLE_COLLABORATION=true
ARG PUBLIC_ENABLE_FILE_UPLOAD=true
ARG PUBLIC_DEBUG_MODE=false
ARG PUBLIC_ENABLE_REACT_SCAN=false

# Set environment variables from build args
ENV NODE_ENV=$NODE_ENV
ENV PUBLIC_ENVIRONMENT=$PUBLIC_ENVIRONMENT
ENV PUBLIC_BACKEND_BASE_URL=$PUBLIC_BACKEND_BASE_URL
ENV PUBLIC_AI_BASE_URL=$PUBLIC_AI_BASE_URL
ENV PUBLIC_API_URL=$PUBLIC_API_URL
ENV PUBLIC_ENABLE_AI_CHAT=$PUBLIC_ENABLE_AI_CHAT
ENV PUBLIC_ENABLE_COLLABORATION=$PUBLIC_ENABLE_COLLABORATION
ENV PUBLIC_ENABLE_FILE_UPLOAD=$PUBLIC_ENABLE_FILE_UPLOAD
ENV PUBLIC_DEBUG_MODE=$PUBLIC_DEBUG_MODE
ENV PUBLIC_ENABLE_REACT_SCAN=$PUBLIC_ENABLE_REACT_SCAN

# Copy web manifests and lockfiles for reliable install
COPY web/package.json ./package.json
COPY web/bun.lockb ./bun.lockb

# Copy application source
COPY web ./

# Bring in the built local packages for file: deps resolution at build time
COPY --from=build-packages /repo/packages ../packages

RUN bun install \
  && bunx astro build

FROM oven/bun:1-slim AS runner
WORKDIR /app

# Copy build artifacts and minimal runtime files
COPY --from=build-web /repo/web/dist ./dist
COPY --from=build-web /repo/web/package.json ./package.json
COPY --from=build-web /repo/web/node_modules ./node_modules
ENV HOST=0.0.0.0
ENV PORT=8080
EXPOSE 8080
CMD ["bun", "./dist/server/entry.mjs"]


