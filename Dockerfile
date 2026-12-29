# Alternativa a Vercel: il gioco come server unico (qualsiasi hosting che accetti Docker).
FROM node:22-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY server ./server
COPY scripts ./scripts
COPY public ./public
RUN node scripts/build.mjs
ENV PORT=7860
EXPOSE 7860
CMD ["node", "server/index.js"]
