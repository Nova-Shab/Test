# Setup & Installation Guide

Dieser Guide führt dich Schritt für Schritt durch die Installation und Konfiguration des n8n Content Creation Workflows.

## 📋 Inhaltsverzeichnis

1. [Voraussetzungen](#voraussetzungen)
2. [n8n Installation](#n8n-installation)
3. [API-Konfiguration](#api-konfiguration)
4. [Workflow Import](#workflow-import)
5. [Instagram Setup](#instagram-setup)
6. [Testing](#testing)
7. [Troubleshooting](#troubleshooting)

---

## 1. Voraussetzungen

### Erforderliche Accounts

- [ ] n8n Account (Self-hosted oder Cloud)
- [ ] OpenAI Account mit API-Zugriff
- [ ] Instagram Business Account
- [ ] Meta Developer Account
- [ ] E-Mail-Service (Gmail, SendGrid, etc.)

### Technische Anforderungen

**Für Self-Hosted n8n:**
- Node.js 18.x oder höher
- 2 GB RAM minimum (4 GB empfohlen)
- PostgreSQL oder SQLite
- Domain mit SSL-Zertifikat (für Webhooks)

**Für n8n Cloud:**
- Nur Account erforderlich

---

## 2. n8n Installation

### Option A: n8n Cloud (Empfohlen für Anfänger)

1. **Account erstellen:**
   ```
   https://n8n.io/cloud
   ```

2. **Subscription auswählen:**
   - Starter: €20/Monat (ausreichend für dieses Projekt)
   - Pro: €50/Monat (für mehr Workflows)

3. **Domain notieren:**
   ```
   https://your-workspace.app.n8n.cloud
   ```

### Option B: Self-Hosted mit Docker

1. **Docker Compose erstellen:**
   ```yaml
   # docker-compose.yml
   version: '3.8'

   services:
     n8n:
       image: n8nio/n8n:latest
       restart: always
       ports:
         - "5678:5678"
       environment:
         - N8N_BASIC_AUTH_ACTIVE=true
         - N8N_BASIC_AUTH_USER=admin
         - N8N_BASIC_AUTH_PASSWORD=your-secure-password
         - N8N_HOST=https://your-domain.com
         - N8N_PROTOCOL=https
         - NODE_ENV=production
         - WEBHOOK_URL=https://your-domain.com/
       volumes:
         - n8n_data:/home/node/.n8n

   volumes:
     n8n_data:
   ```

2. **n8n starten:**
   ```bash
   docker-compose up -d
   ```

3. **Nginx Reverse Proxy (Optional aber empfohlen):**
   ```nginx
   server {
       listen 443 ssl;
       server_name your-domain.com;

       ssl_certificate /path/to/cert.pem;
       ssl_certificate_key /path/to/key.pem;

       location / {
           proxy_pass http://localhost:5678;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
       }
   }
   ```

### Option C: Self-Hosted mit npm

```bash
# n8n global installieren
npm install n8n -g

# n8n starten
n8n start

# Mit Umgebungsvariablen
N8N_HOST=https://your-domain.com \
N8N_PROTOCOL=https \
n8n start
```

---

## 3. API-Konfiguration

### 3.1 OpenAI API Setup

1. **API Key erstellen:**
   - Gehe zu https://platform.openai.com/api-keys
   - Klicke "Create new secret key"
   - Kopiere den Key (beginnt mit `sk-proj-...`)

2. **In n8n konfigurieren:**
   - Gehe zu **Settings → Credentials**
   - Klicke **Add Credential**
   - Wähle **OpenAI API**
   - Füge API Key ein
   - Speichere als "OpenAI API"

3. **Billing aktivieren:**
   - Gehe zu https://platform.openai.com/account/billing
   - Füge Zahlungsmethode hinzu
   - Setze Usage Limit (empfohlen: $50/Monat)

**Kosten-Schätzung:**
- GPT-4 Turbo: ~$0.01 pro Caption
- DALL-E 3: ~$0.04 pro Bild (1024x1024)
- **Pro Content:** ~$0.05
- **Pro Monat (100 Contents):** ~$5

### 3.2 E-Mail-Konfiguration

#### Option A: Gmail

1. **App-Passwort erstellen:**
   - Gehe zu https://myaccount.google.com/security
   - Aktiviere 2FA (falls noch nicht aktiv)
   - Gehe zu "App passwords"
   - Erstelle neues App-Passwort für "Mail"

2. **In n8n konfigurieren:**
   - Settings → Credentials → Add Credential
   - Wähle **SMTP**
   - Konfiguration:
     ```
     Host: smtp.gmail.com
     Port: 587
     User: your-email@gmail.com
     Password: [App-Passwort]
     ```

#### Option B: SendGrid (Empfohlen für Production)

1. **SendGrid Account:**
   - Registriere auf https://sendgrid.com
   - Free Tier: 100 E-Mails/Tag

2. **API Key erstellen:**
   - Settings → API Keys → Create API Key
   - Full Access auswählen

3. **In n8n konfigurieren:**
   - Installiere SendGrid Node (falls nicht vorhanden)
   - Füge API Key als Credential hinzu

---

## 4. Workflow Import

### 4.1 Workflow importieren

1. **In n8n einloggen**

2. **Workflow importieren:**
   - Klicke auf "+" (New Workflow)
   - Klicke "..." → "Import from File"
   - Wähle `n8n-workflows/content-creation-workflow.json`

3. **Workflow öffnen:**
   - Der Workflow sollte nun sichtbar sein

### 4.2 Credentials verknüpfen

Gehe durch jeden Node und verknüpfe die Credentials:

1. **"OpenAI: Caption erstellen"**
   - Credential: OpenAI API

2. **"DALL-E: Bild generieren"**
   - Credential: OpenAI API

3. **"Email: Freigabe-Anfrage"**
   - Credential: SMTP Account

4. **"Email: Erfolgsbestätigung"**
   - Credential: SMTP Account

5. **"Instagram: Container erstellen"**
   - Credential: Instagram Graph API (siehe nächster Schritt)

6. **"Instagram: Post veröffentlichen"**
   - Credential: Instagram Graph API

### 4.3 Webhook-URLs notieren

1. **Form Submit Webhook:**
   - Öffne Node "Webhook: Form Submit"
   - Kopiere "Production URL"
   - Beispiel: `https://your-n8n.com/webhook/content-creation`

2. **Approval Webhook:**
   - Öffne Node "Webhook: Freigabe-Antwort"
   - Kopiere "Production URL"
   - Beispiel: `https://your-n8n.com/webhook/content-approval`

3. **URLs in Email-Nodes eintragen:**
   - Öffne "Email: Freigabe-Anfrage"
   - Ersetze `{{ $json.approvalUrl }}` mit der echten Approval-URL

---

## 5. Instagram Setup

### 5.1 Meta Developer App erstellen

1. **Developer Account:**
   - Gehe zu https://developers.facebook.com
   - Erstelle Account oder logge dich ein

2. **Neue App erstellen:**
   - Klicke "My Apps" → "Create App"
   - Wähle "Business" als App Type
   - App Name: "Content Creator"
   - App Contact Email: deine E-Mail

3. **Instagram Graph API hinzufügen:**
   - Im Dashboard: "Add Product"
   - Wähle "Instagram Graph API"
   - Klicke "Set Up"

### 5.2 Instagram Business Account verknüpfen

1. **Facebook Page erstellen (falls nicht vorhanden):**
   - Gehe zu https://www.facebook.com/pages/create
   - Erstelle eine Business Page

2. **Instagram Business Account:**
   - Öffne Instagram App
   - Gehe zu Einstellungen → Account
   - "Switch to Professional Account"
   - Wähle "Business"
   - Verknüpfe mit Facebook Page

3. **Instagram Business Account ID ermitteln:**
   ```bash
   # Graph API Explorer nutzen
   https://developers.facebook.com/tools/explorer/

   # Query:
   GET /{page-id}?fields=instagram_business_account
   ```

### 5.3 Access Token generieren

1. **Graph API Explorer:**
   - Gehe zu https://developers.facebook.com/tools/explorer/
   - Wähle deine App
   - Klicke "Generate Access Token"

2. **Berechtigungen anfordern:**
   - `instagram_basic`
   - `instagram_content_publish`
   - `pages_read_engagement`
   - `pages_manage_posts`

3. **Long-Lived Token erstellen:**
   ```bash
   curl -i -X GET "https://graph.facebook.com/v18.0/oauth/access_token?grant_type=fb_exchange_token&client_id={app-id}&client_secret={app-secret}&fb_exchange_token={short-lived-token}"
   ```

4. **Token in n8n speichern:**
   - Settings → Credentials → Add Credential
   - Wähle "Instagram Graph API"
   - Füge Access Token ein

### 5.4 Webhook-Validierung (Optional)

Für erweiterte Features (z.B. Mention-Benachrichtigungen):

```bash
# Webhook Subscription erstellen
curl -i -X POST "https://graph.facebook.com/v18.0/{app-id}/subscriptions?object=instagram&callback_url={your-webhook-url}&verify_token={verify-token}&fields=mentions&access_token={access-token}"
```

---

## 6. Testing

### 6.1 Webhook testen

1. **Workflow aktivieren:**
   - Klicke "Active" Toggle oben rechts

2. **Test-Request senden:**
   ```bash
   curl -X POST https://your-n8n.com/webhook/content-creation \
     -H "Content-Type: application/json" \
     -d '{
       "thema": "Nachhaltigkeit im Büro",
       "tonalitaet": "professionell",
       "botschaft": "Einfache Tipps für mehr Nachhaltigkeit",
       "ziel": "Awareness",
       "format": "single-image",
       "keywords": "Nachhaltigkeit, Büro, Umwelt, Tipps",
       "email": "deine-email@example.com",
       "instagramUserId": "deine-instagram-id"
     }'
   ```

3. **Execution prüfen:**
   - Gehe zu "Executions" in n8n
   - Prüfe ob Workflow erfolgreich durchgelaufen ist

### 6.2 End-to-End Test

1. **Formular ausfüllen** (siehe frontend/simple-form.html)
2. **E-Mail empfangen** (Freigabe-Anfrage)
3. **Content freigeben** (auf Approve-Button klicken)
4. **Instagram prüfen** (Post sollte live sein)
5. **Bestätigungs-E-Mail** erhalten

---

## 7. Troubleshooting

### Häufige Probleme

#### Webhook nicht erreichbar

**Problem:** 404 oder 502 Fehler beim Webhook-Aufruf

**Lösung:**
- Prüfe ob Workflow aktiviert ist
- Prüfe Webhook-URL (Production URL verwenden)
- Prüfe Firewall/CORS-Einstellungen
- Teste mit `curl -v` für detaillierte Logs

#### OpenAI API Fehler

**Problem:** "Rate limit exceeded" oder "Insufficient quota"

**Lösung:**
- Prüfe Billing auf https://platform.openai.com/account/billing
- Erhöhe Usage Limit
- Warte 1 Minute (Rate Limit Reset)

#### Instagram API Fehler

**Problem:** "Invalid access token" oder "Permission denied"

**Lösung:**
- Generiere neuen Long-Lived Token
- Prüfe Berechtigungen (Scopes)
- Prüfe Instagram Business Account ID
- Stelle sicher, dass Instagram Account mit Facebook Page verknüpft ist

#### E-Mail wird nicht versendet

**Problem:** SMTP Fehler oder E-Mail kommt nicht an

**Lösung:**
- Prüfe SMTP Credentials
- Prüfe Spam-Ordner
- Bei Gmail: Prüfe App-Passwort
- Teste mit SendGrid (zuverlässiger)

#### Bild-Download schlägt fehl

**Problem:** DALL-E Bild kann nicht heruntergeladen werden

**Lösung:**
- DALL-E URLs laufen nach 1 Stunde ab
- Nutze Image-to-Base64 Conversion direkt nach Generierung
- Oder speichere Bilder in Cloud Storage (S3, Cloudinary)

---

## 8. Production Deployment Checklist

- [ ] n8n läuft hinter HTTPS (SSL-Zertifikat)
- [ ] Alle API Keys als n8n Credentials gespeichert (nicht in Nodes)
- [ ] E-Mail Versand funktioniert
- [ ] Instagram Access Token ist Long-Lived (60 Tage)
- [ ] Backup-Strategie für n8n Workflows
- [ ] Monitoring aktiviert (Sentry, LogDNA, etc.)
- [ ] Rate Limiting beachtet (OpenAI, Instagram)
- [ ] Fehlerbehandlung getestet
- [ ] Approval-Timeout konfiguriert
- [ ] Frontend deployed (optional)

---

## 9. Nächste Schritte

Nach erfolgreichem Setup:

1. **Frontend entwickeln** (siehe frontend/)
2. **User-Management** implementieren
3. **Multi-Account-Support** hinzufügen
4. **Analytics Dashboard** erstellen
5. **Content-Kalender** integrieren
6. **A/B-Testing** für Content-Varianten

---

## Support & Ressourcen

- **n8n Docs:** https://docs.n8n.io
- **OpenAI API Docs:** https://platform.openai.com/docs
- **Instagram Graph API:** https://developers.facebook.com/docs/instagram-api
- **n8n Community:** https://community.n8n.io

---

**Letzte Aktualisierung:** November 2024
