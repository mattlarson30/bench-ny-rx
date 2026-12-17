FROM node:22-alpine

WORKDIR /app

# Copy only runtime files needed for Bench PWA + /api/npi proxy
COPY package.json server.js index.html sw.js manifest.json ./
COPY icon-192.png icon-512.png apple-touch-icon.png bench-wordmark.png ./
COPY data/ ./data/
COPY netlify/functions/npi.js ./netlify/functions/npi.js

USER node
ENV NODE_ENV=production
ENV PORT=8080
EXPOSE 8080

CMD ["node", "server.js"]
