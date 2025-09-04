FROM oven/bun:1 as runner
WORKDIR /app
COPY package.json ./package.json
RUN bun install --production --no-save
COPY . .
ENV HOST=0.0.0.0
ENV PORT=8080
EXPOSE 8080
CMD ["bun", "index.ts"]


