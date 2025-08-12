FROM node:18 AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install   # install all deps including devDeps
COPY . .
RUN npm run build