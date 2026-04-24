# Используем Node.js 20
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY tsconfig.json .
COPY prisma.config.ts .
COPY prisma ./prisma
COPY lib ./lib
COPY pages ./pages
COPY scripts ./scripts

# Генерируем Prisma Client
RUN npx prisma generate

RUN npm run build

EXPOSE 3000

# CMD с db pull (runtime)
CMD sh -c "npx prisma db pull && npm start"