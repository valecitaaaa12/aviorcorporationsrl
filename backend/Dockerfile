# ============================================================
# AVIOR Corporation SRL — Imagen Docker del backend (API)
# ============================================================
FROM node:20-alpine

WORKDIR /app

# Dependencias de producción
COPY package*.json ./
RUN npm ci --omit=dev

# Código fuente
COPY src ./src

ENV NODE_ENV=production
ENV PORT=5000
EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=3s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:5000/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "src/server.js"]
