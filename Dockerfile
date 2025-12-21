# Node.js 20 Alpine für kleinere Image-Größe
FROM node:20-alpine

# Installiere Build-Dependencies für canvas
RUN apk add --no-cache \
    cairo-dev \
    jpeg-dev \
    pango-dev \
    giflib-dev \
    pixman-dev \
    pangomm-dev \
    libjpeg-turbo-dev \
    freetype-dev \
    build-base \
    g++ \
    make \
    python3

# Arbeitsverzeichnis erstellen
WORKDIR /app

# Package files kopieren
COPY package*.json ./

# Dependencies installieren
RUN npm ci --only=production

# App-Code kopieren
COPY . .

# User für Sicherheit (nicht als root laufen)
USER node

# Bot starten
CMD ["node", "index.js"]
