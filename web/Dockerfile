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

# Copy web manifests and lockfiles for reliable install
COPY web/package.json ./package.json
COPY web/bun.lockb ./bun.lockb

# Copy application source
COPY web ./

# Bring in the built local packages for file: deps resolution at build time
COPY --from=build-packages /repo/packages ../packages

ENV NODE_ENV=production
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


