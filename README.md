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

```bash
# Dependencies installieren
npm install

# .env Datei erstellen
cp .env.example .env

# Token in .env eintragen
# DISCORD_TOKEN=dein_bot_token_hier
```

### 4. Bot starten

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

```
/changecolor hex:#FF0000  → Rote Farbe
/changecolor hex:00FF00   → Grüne Farbe
/changecolor hex:#3498db  → Blaue Farbe
```

## Technologie

- Node.js
- discord.js v14
- ES Modules