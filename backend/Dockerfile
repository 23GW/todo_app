FROM node:18-alpine
WORKDIR /app

# Copiar package.json e instalar dependencias primero (cache-friendly)
COPY package.json package-lock.json* ./
RUN npm install --production

# Copiar el resto del código
COPY . .

EXPOSE 3000
CMD ["node", "server.js"]
