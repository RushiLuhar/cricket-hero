FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

ENV DOCKER_ENV=true

EXPOSE 5173

CMD ["npm", "run", "dev", "--", "--host"]
