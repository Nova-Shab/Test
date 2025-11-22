# API Integration Guide

Detaillierte Dokumentation aller API-Integrationen im Content Creation Workflow.

## 📋 Inhaltsverzeichnis

1. [Webhook API](#webhook-api)
2. [OpenAI Integration](#openai-integration)
3. [Instagram Graph API](#instagram-graph-api)
4. [E-Mail Integration](#e-mail-integration)
5. [Erweiterte Integrationen](#erweiterte-integrationen)

---

## 1. Webhook API

### Form Submit Webhook

**Endpoint:** `POST /webhook/content-creation`

**Request Body:**
```json
{
  "thema": "Nachhaltigkeit im Büro",
  "tonalitaet": "professionell",
  "botschaft": "Einfache Tipps für mehr Nachhaltigkeit am Arbeitsplatz",
  "ziel": "Awareness",
  "format": "single-image",
  "keywords": "Nachhaltigkeit, Büro, Umwelt, Tipps, Green Office",
  "email": "user@example.com",
  "instagramUserId": "17841405793187218"
}
```

**Request Headers:**
```
Content-Type: application/json
```

**Validierung:**
- Alle Felder außer `email` sind erforderlich
- `format` muss einer der Werte sein: `single-image`, `carousel`, `reel`, `story`
- `email` muss valide E-Mail-Adresse sein
- `instagramUserId` muss numerisch sein

**Response (Success):**
```json
{
  "status": "success",
  "message": "Content wird erstellt. Sie erhalten eine E-Mail zur Freigabe.",
  "requestId": "2024-11-22T10:30:00.000Z_user@example.com"
}
```

**Response (Error):**
```json
{
  "status": "error",
  "message": "Validierung fehlgeschlagen",
  "errors": [
    "Thema ist erforderlich",
    "Ungültiges Format"
  ]
}
```

### Approval Webhook

**Endpoint:** `GET /webhook/content-approval`

**Query Parameters:**
```
?action=approve&requestId=2024-11-22T10:30:00.000Z_user@example.com
```

**Parameter:**
- `action`: `approve` oder `reject`
- `requestId`: Eindeutige ID aus dem Form Submit

**Response:**
HTML-Seite mit Bestätigung (siehe Workflow für Template)

---

## 2. OpenAI Integration

### 2.1 Text-Generierung (GPT-4)

**Node:** "OpenAI: Caption erstellen"

**API Endpoint:**
```
POST https://api.openai.com/v1/chat/completions
```

**Request:**
```json
{
  "model": "gpt-4-turbo-preview",
  "messages": [
    {
      "role": "system",
      "content": "Du bist ein Social Media Content Creator..."
    },
    {
      "role": "user",
      "content": "Erstelle eine Instagram Caption mit folgenden Parametern: ..."
    }
  ],
  "temperature": 0.8,
  "max_tokens": 1000
}
```

**Response:**
```json
{
  "id": "chatcmpl-123",
  "object": "chat.completion",
  "created": 1700000000,
  "model": "gpt-4-turbo-preview",
  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": "{\"caption\": \"...\", \"hashtags\": [...], \"firstComment\": \"...\"}"
      },
      "finish_reason": "stop"
    }
  ],
  "usage": {
    "prompt_tokens": 150,
    "completion_tokens": 200,
    "total_tokens": 350
  }
}
```

**Prompt Engineering Best Practices:**

```javascript
// System Prompt
const systemPrompt = `Du bist ein Social Media Content Creator mit 10 Jahren Erfahrung.

Deine Expertise:
- Instagram-Algorithmus Optimierung
- Engaging Hook-Lines
- Hashtag-Strategie
- Call-to-Action Formulierung

Erstelle Content, der:
- In den ersten 3 Sekunden aufmerksamkeitsstark ist
- Authentisch und nicht werblich klingt
- Mobile-optimiert ist (kurze Absätze)
- Emotionale Verbindung schafft`;

// User Prompt Template
const userPromptTemplate = (params) => `
Erstelle eine Instagram Caption mit folgenden Parametern:

Thema: ${params.thema}
Tonalität: ${params.tonalitaet}
Botschaft: ${params.botschaft}
Ziel: ${params.ziel}
Format: ${params.format}
Keywords: ${params.keywords}

Anforderungen:
1. Hook: Erste Zeile muss scrollstopper sein
2. Body: 3-5 kurze Absätze mit Mehrwert
3. CTA: Klare Handlungsaufforderung
4. Hashtags: 10-15 relevante Hashtags (Mix aus Popular/Niche)
5. First Comment: Ergänzende Frage für Engagement

Antworte AUSSCHLIESSLICH im folgenden JSON-Format:
{
  "caption": "Die komplette Caption mit Line Breaks...",
  "hashtags": ["#tag1", "#tag2", ...],
  "firstComment": "Eine engagierende Frage..."
}`;
```

**Kosten-Optimierung:**

```javascript
// GPT-4 Turbo vs GPT-3.5 Turbo
const modelPricing = {
  "gpt-4-turbo-preview": {
    input: 0.01 / 1000,  // $0.01 per 1K tokens
    output: 0.03 / 1000   // $0.03 per 1K tokens
  },
  "gpt-3.5-turbo": {
    input: 0.0005 / 1000, // $0.0005 per 1K tokens
    output: 0.0015 / 1000 // $0.0015 per 1K tokens
  }
};

// Für Produktions-Use-Case:
// - GPT-4 Turbo: ~$0.01 pro Caption (bessere Qualität)
// - GPT-3.5 Turbo: ~$0.0005 pro Caption (günstiger)
```

### 2.2 Bild-Generierung (DALL-E)

**Node:** "DALL-E: Bild generieren"

**API Endpoint:**
```
POST https://api.openai.com/v1/images/generations
```

**Request:**
```json
{
  "model": "dall-e-3",
  "prompt": "Create a high-quality, visually appealing Instagram single-image for the following concept:\n\nTheme: Nachhaltigkeit im Büro\nMessage: Einfache Tipps für mehr Nachhaltigkeit\nKeywords: Nachhaltigkeit, Büro, Umwelt\n\nStyle: Professional, modern, Instagram-optimized, professionell tone",
  "size": "1024x1024",
  "quality": "hd",
  "style": "vivid"
}
```

**Response:**
```json
{
  "created": 1700000000,
  "data": [
    {
      "url": "https://oaidalleapiprodscus.blob.core.windows.net/private/org-XXX/user-XXX/img-XXX.png?..."
    }
  ]
}
```

**Bildgrößen & Formate:**

| Format | DALL-E Size | Instagram Ratio | Use Case |
|--------|-------------|-----------------|----------|
| Square | 1024x1024 | 1:1 | Feed Post |
| Portrait | 1024x1792 | 4:5 | Feed Post (optimal) |
| Landscape | 1792x1024 | 1.91:1 | Landscape Post |
| Story | 1024x1792 | 9:16 | Stories/Reels |

**Prompt Engineering für Bilder:**

```javascript
const imagePromptTemplate = (params) => {
  const styleGuide = {
    "professional": "clean, minimalist, corporate, high-contrast",
    "locker": "colorful, dynamic, friendly, approachable",
    "humorvoll": "playful, fun, vibrant colors, whimsical"
  };

  const formatGuide = {
    "single-image": "single focused subject, clear composition",
    "carousel": "series-ready, consistent style, part 1 of sequence",
    "reel": "dynamic, motion-suggesting, cinematic",
    "story": "vertical composition, text-space at top and bottom"
  };

  return `Create a photorealistic, high-quality Instagram image:

Subject: ${params.thema}
Message: ${params.botschaft}
Keywords: ${params.keywords}

Visual Style: ${styleGuide[params.tonalitaet]}
Composition: ${formatGuide[params.format]}

Technical Requirements:
- Professional photography quality
- Instagram-optimized colors (vibrant but not oversaturated)
- Clear focal point
- Space for text overlay (if needed)
- ${params.format === 'story' ? 'Vertical 9:16 composition' : 'Square 1:1 composition'}

Do NOT include:
- Text or typography
- Watermarks
- Blurry or low-quality elements`;
};
```

**Alternative: Stable Diffusion**

Wenn du Stable Diffusion statt DALL-E nutzen möchtest:

```javascript
// Stability AI API
const stabilityRequest = {
  "text_prompts": [
    {
      "text": imagePrompt,
      "weight": 1
    }
  ],
  "cfg_scale": 7,
  "height": 1024,
  "width": 1024,
  "samples": 1,
  "steps": 50,
  "style_preset": "photographic"
};

// Kosten: ~$0.002 pro Bild (günstiger als DALL-E)
```

---

## 3. Instagram Graph API

### 3.1 Container erstellen

**Node:** "Instagram: Container erstellen"

**API Endpoint:**
```
POST https://graph.facebook.com/v18.0/{instagram-user-id}/media
```

**Request:**
```json
{
  "image_url": "https://your-cdn.com/generated-image.png",
  "caption": "Your caption text here...\n\n#hashtag1 #hashtag2",
  "access_token": "YOUR_ACCESS_TOKEN"
}
```

**Wichtig:**
- Bild muss öffentlich zugänglich sein (URL)
- Bild muss JPEG oder PNG sein
- Max. Dateigröße: 8 MB
- Caption max. 2200 Zeichen
- Max. 30 Hashtags

**Response:**
```json
{
  "id": "17895695668004550"
}
```

### 3.2 Container veröffentlichen

**Node:** "Instagram: Post veröffentlichen"

**API Endpoint:**
```
POST https://graph.facebook.com/v18.0/{instagram-user-id}/media_publish
```

**Request:**
```json
{
  "creation_id": "17895695668004550",
  "access_token": "YOUR_ACCESS_TOKEN"
}
```

**Response:**
```json
{
  "id": "17895695668004550"
}
```

### 3.3 Carousel Posts

Für mehrere Bilder (Carousel):

**Schritt 1: Container für jedes Bild**
```bash
# Bild 1
POST /{instagram-user-id}/media
{
  "image_url": "image1.jpg",
  "is_carousel_item": true
}
# Response: {"id": "CONTAINER_1"}

# Bild 2
POST /{instagram-user-id}/media
{
  "image_url": "image2.jpg",
  "is_carousel_item": true
}
# Response: {"id": "CONTAINER_2"}
```

**Schritt 2: Carousel Container erstellen**
```bash
POST /{instagram-user-id}/media
{
  "media_type": "CAROUSEL",
  "children": ["CONTAINER_1", "CONTAINER_2"],
  "caption": "Your caption..."
}
# Response: {"id": "CAROUSEL_CONTAINER"}
```

**Schritt 3: Veröffentlichen**
```bash
POST /{instagram-user-id}/media_publish
{
  "creation_id": "CAROUSEL_CONTAINER"
}
```

### 3.4 Reels (Video)

Für Reels/Videos:

```bash
# Container erstellen
POST /{instagram-user-id}/media
{
  "media_type": "REELS",
  "video_url": "https://your-cdn.com/video.mp4",
  "caption": "Your caption...",
  "share_to_feed": true
}

# Veröffentlichen (nach Processing)
POST /{instagram-user-id}/media_publish
{
  "creation_id": "VIDEO_CONTAINER_ID"
}
```

**Video-Anforderungen:**
- Format: MP4 oder MOV
- Codec: H.264
- Max. Größe: 1 GB
- Max. Länge: 90 Sekunden
- Aspect Ratio: 9:16 (vertikal)
- Min. Auflösung: 540x960

### 3.5 Rate Limits

Instagram API hat strenge Rate Limits:

| Limit | Wert |
|-------|------|
| Posts pro Tag | 25 |
| Posts pro Stunde | 5 |
| API Calls pro Stunde | 200 |
| API Calls pro User/Hour | 4800 |

**Rate Limit Handling im Workflow:**

```javascript
// n8n Code Node für Rate Limit Check
const now = new Date();
const hour = now.getHours();
const postsThisHour = await getPostCount(hour); // Custom DB Query

if (postsThisHour >= 5) {
  throw new Error('Instagram Rate Limit: Max 5 posts/hour erreicht');
}

return items;
```

### 3.6 Access Token Refresh

Long-Lived Tokens laufen nach 60 Tagen ab. Automatisches Refresh:

```bash
# Token Exchange
GET https://graph.facebook.com/v18.0/oauth/access_token
  ?grant_type=fb_exchange_token
  &client_id={app-id}
  &client_secret={app-secret}
  &fb_exchange_token={long-lived-token}
```

**Workflow-Integration:**

Erstelle separaten n8n Workflow für Token-Refresh:
- Trigger: Cron (alle 50 Tage)
- HTTP Request: Token Exchange
- Credential Update: Neues Token speichern
- Notification: E-Mail bei Erfolg/Fehler

---

## 4. E-Mail Integration

### 4.1 SMTP Konfiguration

**Gmail:**
```javascript
{
  host: 'smtp.gmail.com',
  port: 587,
  secure: false, // STARTTLS
  auth: {
    user: 'your-email@gmail.com',
    pass: 'app-specific-password'
  }
}
```

**Outlook/Microsoft:**
```javascript
{
  host: 'smtp-mail.outlook.com',
  port: 587,
  secure: false,
  auth: {
    user: 'your-email@outlook.com',
    pass: 'your-password'
  }
}
```

### 4.2 SendGrid API

**Vorteile:**
- Höhere Zustellrate
- Detaillierte Analytics
- Template-Management
- Webhook für Events

**Request:**
```bash
POST https://api.sendgrid.com/v3/mail/send
Authorization: Bearer YOUR_API_KEY
Content-Type: application/json

{
  "personalizations": [{
    "to": [{"email": "user@example.com"}],
    "subject": "Content-Freigabe erforderlich"
  }],
  "from": {"email": "noreply@your-domain.com"},
  "content": [{
    "type": "text/html",
    "value": "<html>...</html>"
  }]
}
```

### 4.3 E-Mail Templates

**Freigabe-E-Mail:**
- Inline CSS verwenden (viele E-Mail-Clients unterstützen kein `<style>`)
- Bilder als Attachments mit `cid:` einbinden
- Buttons sollten auch als Text-Links verfügbar sein
- Mobile-optimiert (max. 600px Breite)

---

## 5. Erweiterte Integrationen

### 5.1 Cloud Storage (AWS S3)

Für permanente Bild-Speicherung:

```javascript
// n8n AWS S3 Node
{
  "bucket": "your-content-bucket",
  "key": `images/${requestId}.png`,
  "body": "{{ $binary.data }}",
  "acl": "public-read"
}
```

**Vorteile:**
- DALL-E URLs laufen nach 1h ab
- S3 URLs sind permanent
- Instagram kann von S3 laden

### 5.2 Analytics Tracking

Integration mit Google Analytics oder Mixpanel:

```javascript
// Track Content Generation
POST https://www.google-analytics.com/collect
{
  v: '1',
  tid: 'UA-XXXXX-Y',
  cid: userId,
  t: 'event',
  ec: 'content',
  ea: 'generated',
  el: thema
}
```

### 5.3 CMS Integration

Verbindung mit Headless CMS (Contentful, Strapi):

```javascript
// Speichere generierten Content in CMS
POST https://api.contentful.com/spaces/{space}/entries
{
  fields: {
    title: { 'en-US': thema },
    caption: { 'en-US': generatedCaption },
    image: { 'en-US': imageUrl },
    status: { 'en-US': 'pending_approval' }
  }
}
```

---

## 6. Error Handling

### Best Practices

```javascript
// n8n Error Handler Node
try {
  // Main Workflow Logic
} catch (error) {
  // Log Error
  console.error('Workflow Error:', error);

  // Send Error Notification
  await sendEmail({
    to: adminEmail,
    subject: 'Workflow Error',
    body: `Error: ${error.message}\nStack: ${error.stack}`
  });

  // Store Error in Database (optional)
  await db.errors.insert({
    workflow: 'content-creation',
    error: error.message,
    timestamp: new Date(),
    requestId: requestId
  });

  // Graceful Failure Response
  return {
    status: 'error',
    message: 'Ein Fehler ist aufgetreten. Bitte versuchen Sie es später erneut.'
  };
}
```

---

## 7. Webhook-Sicherheit

### Signature Verification

```javascript
// Webhook Secret Verification
const crypto = require('crypto');

function verifyWebhookSignature(req) {
  const signature = req.headers['x-webhook-signature'];
  const payload = JSON.stringify(req.body);
  const secret = process.env.WEBHOOK_SECRET;

  const hash = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');

  return signature === hash;
}

// In n8n Workflow
if (!verifyWebhookSignature($request)) {
  throw new Error('Invalid webhook signature');
}
```

---

## Support

- **OpenAI Status:** https://status.openai.com
- **Instagram Platform Status:** https://developers.facebook.com/status
- **n8n Community:** https://community.n8n.io

---

**Letzte Aktualisierung:** November 2024
