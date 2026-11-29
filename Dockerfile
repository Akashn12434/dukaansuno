FROM node:20-alpine

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install --production

# Copy application files
COPY . .

# Expose web & API port
EXPOSE 3000

ENV PORT=3000
ENV NODE_ENV=production

# Run with zero secret keys required out of the box
CMD ["node", "server.js"]
