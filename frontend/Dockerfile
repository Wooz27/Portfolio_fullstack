FROM node:22-bookworm-slim

ARG FRONTEND_PORT=4321

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

ENV FRONTEND_PORT=${FRONTEND_PORT}
EXPOSE ${FRONTEND_PORT}

CMD ["npm", "run", "dev"]
