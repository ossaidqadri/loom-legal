FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy server file
COPY yjs-server.js ./

# Create non-root user
RUN addgroup -g 1001 -S yjs && \
    adduser -S yjs -u 1001

USER yjs

# Expose port
EXPOSE 1234

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "
    import http from 'http';
    const req = http.request('http://localhost:1234/health', res => {
      process.exit(res.statusCode === 200 ? 0 : 1);
    });
    req.on('error', () => process.exit(1));
    req.end();
  "

CMD ["node", "yjs-server.js"]