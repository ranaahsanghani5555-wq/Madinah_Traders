# Backend API — Node + Express
FROM node:20-alpine

WORKDIR /app

# Install production deps only (devDeps like mongodb-memory-server are dynamically
# imported and never loaded when USE_MEMORY_DB is unset).
COPY package*.json ./
RUN npm ci --omit=dev

COPY . .

ENV NODE_ENV=production
ENV PORT=5000
EXPOSE 5000

CMD ["node", "src/server.js"]
