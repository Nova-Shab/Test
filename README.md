# n8n Content Creation Workflow

Ein vollständiger Content Creation Workflow für Instagram mit n8n, der von der Ideenfindung bis zur Veröffentlichung reicht.

## 🎯 Überblick

Dieses Projekt bietet eine End-to-End-Lösung für die automatisierte Content-Erstellung und -Veröffentlichung auf Instagram:

1. **Formulareingabe** - Nutzer geben Content-Parameter ein (Thema, Tonalität, Botschaft, etc.)
2. **KI-Generierung** - LLM erstellt Texte, Bilder, Videos und Reels
3. **Freigabeprozess** - Nutzer prüfen und genehmigen den generierten Content
4. **Instagram-Posting** - Automatische Veröffentlichung nach Freigabe

## 📋 Features

- ✅ Webformular für Content-Parameter
- ✅ Instagram OAuth2 Authentifizierung
- ✅ KI-basierte Content-Generierung (Text)
- ✅ KI-basierte Bild/Video-Generierung
- ✅ Approval-Workflow mit E-Mail-Benachrichtigung
- ✅ Automatisches Posting auf Instagram
- ✅ Status-Tracking und Benachrichtigungen

## 🏗️ Architektur

```
┌─────────────┐     ┌──────────────┐     ┌─────────────┐
│   Formular  │────▶│  n8n Workflow│────▶│  Instagram  │
│  (Webhook)  │     │              │     │     API     │
└─────────────┘     └──────┬───────┘     └─────────────┘
                           │
                    ┌──────▼───────┐
                    │  LLM APIs    │
                    │ (Text/Bild)  │
                    └──────────────┘
```

## 📁 Projektstruktur

```
.
├── README.md                           # Diese Datei
├── n8n-workflows/
│   └── content-creation-workflow.json  # Hauptworkflow für n8n
├── docs/
│   ├── SETUP.md                        # Installations- und Setup-Anleitung
│   └── API-INTEGRATION.md              # API-Integrations-Details
├── config/
│   └── .env.example                    # Beispiel-Umgebungsvariablen
└── frontend/
    └── simple-form.html                # Einfaches HTML-Formular
```

## 🚀 Quick Start

### Voraussetzungen

- n8n installiert (self-hosted oder Cloud)
- OpenAI API Key (für GPT-4 Content-Generierung)
- DALL-E oder Stable Diffusion API Key (für Bildgenerierung)
- Instagram Business Account
- Meta Developer Account (für Instagram API)

### Installation

1. **n8n Workflow importieren:**
   ```bash
   # In n8n: Workflows → Import from File → content-creation-workflow.json
   ```

2. **Umgebungsvariablen konfigurieren:**
   ```bash
   cp config/.env.example config/.env
   # Editiere .env mit deinen API Keys
   ```

3. **Instagram OAuth konfigurieren:**
   - Siehe `docs/SETUP.md` für detaillierte Anleitung

4. **Workflow aktivieren:**
   - In n8n den importierten Workflow aktivieren
   - Webhook-URL notieren

## 🔧 Konfiguration

### Benötigte API Keys

| Service | Zweck | Link |
|---------|-------|------|
| OpenAI | Text-Generierung (GPT-4) | https://platform.openai.com |
| DALL-E / Stable Diffusion | Bild-Generierung | https://openai.com oder https://stability.ai |
| Instagram Graph API | Posting auf Instagram | https://developers.facebook.com |
| SendGrid / SMTP | E-Mail-Benachrichtigungen | https://sendgrid.com |

### Workflow-Parameter

Der Workflow erwartet folgende Eingabeparameter:

- **Thema** - Hauptthema des Contents
- **Tonalität** - z.B. professionell, locker, humorvoll
- **Botschaft** - Kernbotschaft die kommuniziert werden soll
- **Ziel** - z.B. Awareness, Engagement, Conversion
- **Format** - Single Image, Carousel, Reel, Story
- **Keywords** - Relevante Schlagwörter (kommasepariert)
- **Instagram User ID** - Verknüpfter Instagram Account

## 📖 Workflow-Schritte

1. **Form Submit** - Webhook empfängt Formulardaten
2. **Validate Input** - Prüfung der Eingabedaten
3. **Generate Text** - GPT-4 erstellt Caption und Hashtags
4. **Generate Visual** - DALL-E/SD erstellt Bild/Video
5. **Create Preview** - Zusammenstellung für Freigabe
6. **Send Approval Email** - E-Mail mit Vorschau an Nutzer
7. **Wait for Approval** - Workflow pausiert bis zur Freigabe
8. **Post to Instagram** - Automatisches Posting
9. **Send Confirmation** - Bestätigung an Nutzer

## 🔐 Sicherheit

- Alle API Keys als n8n Credentials speichern
- Instagram Access Tokens sicher in n8n Database
- HTTPS für alle Webhook-Endpunkte verwenden
- Rate Limiting für Instagram API beachten

## 📚 Dokumentation

- [Setup & Installation](docs/SETUP.md)
- [API Integration Guide](docs/API-INTEGRATION.md)

## 🤝 Support

Bei Fragen oder Problemen:
1. Dokumentation in `docs/` prüfen
2. n8n Community Forum konsultieren
3. GitHub Issues erstellen

## 📝 Lizenz

MIT License - siehe LICENSE Datei

## 🎨 Nächste Schritte

- [ ] Frontend-UI mit React/Vue entwickeln
- [ ] Multi-Account-Management
- [ ] Content-Kalender Integration
- [ ] Analytics Dashboard
- [ ] Template-Bibliothek
- [ ] A/B-Testing für Content-Varianten

---

**Hinweis:** Dieses Projekt befindet sich in aktiver Entwicklung. Der aktuelle Stand umfasst den vollständigen n8n Workflow. Das Frontend-UI ist optional und kann separat implementiert werden.
