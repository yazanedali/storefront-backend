FROM node:lts-alpine

WORKDIR /app

# Copy package files first for better caching
COPY package*.json ./
RUN npm install

# Copy source code
COPY . .

# Build the project
RUN npm run build

# Check if dist folder and server.js exist
RUN ls -la dist/

CMD ["node", "dist/server.js"]
EXPOSE 3000