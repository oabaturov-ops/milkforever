FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm install --legacy-peer-deps --no-audit --no-fund
COPY . .
RUN npm run build
EXPOSE 3000
ENV HOSTNAME=0.0.0.0
CMD ["node", ".next/standalone/server.js"]