# RGB-Chan Discord Bot

Ein Discord Bot, der jedem User eine personalisierte Farbrolle erstellt und verwaltet.

## Features

- `/changecolor` - Erstelle oder ändere deine persönliche Farbrolle
- Die Rolle hat automatisch deinen Username als Namen
- Einfache Farbänderung per Hex-Code

## Setup

### 1. Bot erstellen

1. Gehe zu [Discord Developer Portal](https://discord.com/developers/applications)
2. Klicke auf "New Application"
3. Gib dem Bot einen Namen (z.B. "RGB-Chan")
4. Gehe zu "Bot" im Menü links
5. Klicke auf "Reset Token" und kopiere den Token

### 2. Bot einladen

1. Gehe zu "OAuth2" > "URL Generator"
2. Wähle unter "Scopes":
   - `bot`
   - `applications.commands`
3. Wähle unter "Bot Permissions":
   - `Manage Roles`
4. Kopiere die generierte URL und öffne sie im Browser
5. Wähle deinen Server aus und authorisiere den Bot

### 3. Projekt einrichten

#### Option A: Mit Docker (Empfohlen)

```bash
# .env Datei erstellen
cp .env.example .env

# Token in .env eintragen
# DISCORD_TOKEN=dein_bot_token_hier

# Bot mit Docker Compose starten
docker-compose up -d

# Logs anzeigen
docker-compose logs -f

# Bot stoppen
docker-compose down
```

#### Option B: Ohne Docker

```bash
# Dependencies installieren
npm install

# .env Datei erstellen
cp .env.example .env

# Token in .env eintragen
# DISCORD_TOKEN=dein_bot_token_hier
```

### 4. Bot starten

#### Mit Docker

```bash
docker-compose up -d
```

#### Ohne Docker

```bash
npm start
```

Für Entwicklung mit Auto-Reload:

```bash
npm run dev
```

## Verwendung

1. Verwende `/changecolor` in deinem Discord Server
2. Gib einen Hex-Farbcode ein (z.B. `#FF5733` oder `FF5733`)
3. Der Bot erstellt automatisch eine Rolle mit deinem Username und der gewählten Farbe
4. Die Rolle wird dir zugewiesen

## Wichtige Hinweise

- Die Bot-Rolle muss in der Rollenhierarchie über den User-Rollen stehen
- Der Bot benötigt die Berechtigung "Rollen verwalten"
- Jeder User bekommt eine Rolle mit seinem Username

## Beispiele

```bash
/changecolor hex:#FF0000  → Rote Farbe
/changecolor hex:00FF00   → Grüne Farbe
/changecolor hex:#3498db  → Blaue Farbe
```

## Docker Commands

```bash
# Bot starten
docker-compose up -d

# Logs live anzeigen
docker-compose logs -f rgb-chan-bot

# Bot neustarten
docker-compose restart

# Bot stoppen
docker-compose down

# Image neu bauen nach Code-Änderungen
docker-compose build
docker-compose up -d
```

## Technologie

- Node.js
- discord.js v14
- ES Modules
- Canvas (für Bild-Generierung)
- Docker & Docker Compose
