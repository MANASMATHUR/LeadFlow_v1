FROM node:22-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY tsconfig.json ./
COPY src ./src

RUN npm run build

EXPOSE 4000

# Run `npm run seed` once via Render Shell (paid) or locally — not on every boot.
CMD ["npm", "run", "start"]
