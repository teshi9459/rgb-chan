# Node.js 20 Debian (besser für canvas)
FROM node:20-slim

# Installiere Build-Dependencies für canvas
RUN apt-get update && apt-get install -y \
    build-essential \
    libcairo2-dev \
    libpango1.0-dev \
    libjpeg-dev \
    libgif-dev \
    librsvg2-dev \
    python3 \
    && rm -rf /var/lib/apt/lists/*

# Arbeitsverzeichnis erstellen
WORKDIR /app

# Package files kopieren
COPY package*.json ./

# Dependencies installieren
RUN npm ci --omit=dev

# App-Code kopieren
COPY . .

# User für Sicherheit (nicht als root laufen)
USER node

# Bot starten
CMD ["node", "index.js"]
