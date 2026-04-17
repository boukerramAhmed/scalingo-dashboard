FROM node:22-alpine

WORKDIR /app

# Install dependencies first (cached layer)
COPY package.json package-lock.json ./
RUN npm ci

# Source code will be mounted as a volume for hot-reload
# COPY is only a fallback if no volume is mounted
COPY . .

EXPOSE 3000

CMD ["npm", "run", "dev"]
