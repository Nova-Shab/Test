# Regulatory Compliance Checker

AI-powered platform for analyzing documents against regulatory frameworks using n8n workflows and OpenAI.

## 🏗️ Architecture Overview

```
┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐
│                 │         │                 │         │                 │
│  React Frontend │────────▶│  Express.js     │────────▶│  n8n Workflow   │
│  (Port 3000)    │         │  Backend        │         │  (Webhook)      │
│                 │◀────────│  (Port 3001)    │◀────────│                 │
│                 │         │                 │         │       │         │
└─────────────────┘         └─────────────────┘         └───────┼─────────┘
                                                                 │
                                                                 ▼
                                                         ┌─────────────────┐
                                                         │   OpenAI API    │
                                                         │  (GPT-4/3.5)    │
                                                         └─────────────────┘
```

### Flow:
1. **User** uploads document and selects regulatory framework
2. **Frontend** sends file to backend via REST API
3. **Backend** extracts text from document (PDF/DOCX/TXT/HTML)
4. **Backend** calls n8n webhook with text + regulation
5. **n8n** loads regulation ruleset and sends to OpenAI
6. **OpenAI** analyzes compliance and returns structured JSON
7. **n8n** returns results to backend
8. **Backend** forwards results to frontend
9. **Frontend** displays compliance score and deviations

---

## 📋 Prerequisites

- **Node.js** 18+ and npm
- **n8n** instance (cloud or self-hosted)
- **OpenAI API key** (for GPT-4 or GPT-3.5-turbo)

---

## 🚀 Setup Instructions

### 1. Clone or Download This Repository

```bash
# Navigate to the project directory
cd /path/to/Test
```

### 2. Set Up n8n Workflow

#### Option A: Import Workflow JSON
1. Open your n8n instance
2. Go to **Workflows** → **Import from File**
3. Select `n8n-workflow-compliance-checker.json`
4. Configure OpenAI credentials:
   - Go to **Credentials** → **Add New**
   - Select **OpenAI API**
   - Enter your OpenAI API key
   - Assign this credential to the "Analyze Compliance with AI" node
5. Activate the workflow
6. Copy the webhook URL (e.g., `http://localhost:5678/webhook/compliance-check`)

#### Option B: Manual Workflow Creation
Follow the workflow design in the n8n documentation section above to manually create:
- Webhook node (trigger)
- Function node (load rulesets)
- OpenAI node (AI analysis)
- Parse response node (validate JSON)
- Respond to Webhook node

### 3. Set Up Backend

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Copy environment template
cp .env.example .env

# Edit .env and configure:
# - N8N_WEBHOOK_URL=http://your-n8n-instance:5678/webhook/compliance-check
# - PORT=3001
# - FRONTEND_URL=http://localhost:3000
nano .env  # or use your preferred editor

# Start the server
npm start

# For development with auto-reload:
npm run dev
```

The backend will start on **http://localhost:3001**

### 4. Set Up Frontend

```bash
# Navigate to frontend directory (in a new terminal)
cd frontend

# Install dependencies
npm install

# Copy environment template
cp .env.example .env

# Edit .env if needed (default: http://localhost:3001)
nano .env

# Start development server
npm run dev
```

The frontend will open automatically at **http://localhost:3000**

---

## 🧪 Testing the System

### 1. Create a Test Document

Create a simple test document (e.g., `test-policy.txt`):

```
Our organization has implemented the following measures:

1. We have established a quality management system with documented procedures.
2. All processes are monitored and measured regularly.
3. We maintain technical documentation for all our systems.
4. Data is collected and processed according to our privacy policy.

However, we do not have a formal risk management system in place yet.
We are working on improving our security measures.
```

### 2. Upload and Analyze

1. Open http://localhost:3000
2. Click "Choose File" and select your test document
3. Select a regulation (e.g., "EU AI Act (Demo)")
4. Click "Analyze Document"
5. Wait 10-30 seconds for AI analysis
6. Review the compliance score and deviations

### 3. Expected Results

You should see:
- **Overall Summary**: Brief compliance assessment
- **Compliance Score**: 0-100 percentage
- **Deviations Table**: List of requirements with:
  - Requirement ID (e.g., AI-ACT-1)
  - Status (ok, missing, insufficient)
  - Severity (low, medium, high)
  - Explanation and suggested actions

---

## 📁 Project Structure

```
Test/
├── backend/
│   ├── server.js              # Express server with upload & n8n integration
│   ├── package.json           # Backend dependencies
│   ├── .env.example           # Environment variables template
│   └── .env                   # Your configuration (gitignored)
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx           # Main React component
│   │   ├── App.css           # Styles
│   │   └── main.jsx          # React entry point
│   ├── index.html            # HTML template
│   ├── vite.config.js        # Vite configuration
│   ├── package.json          # Frontend dependencies
│   ├── .env.example          # Environment variables template
│   └── .env                  # Your configuration (gitignored)
│
├── n8n-workflow-compliance-checker.json  # Import this into n8n
└── README.md                 # This file
```

---

## 🛠️ Technology Stack

### Backend
- **Express.js**: Web framework
- **multer**: File upload handling
- **pdf-parse**: PDF text extraction
- **mammoth**: DOCX text extraction
- **axios**: HTTP client for n8n communication
- **dotenv**: Environment configuration

### Frontend
- **React 18**: UI framework
- **Vite**: Build tool and dev server
- **axios**: API communication

### Workflow
- **n8n**: Workflow automation platform
- **OpenAI API**: GPT-4/3.5-turbo for compliance analysis

---

## 🔧 Configuration

### Backend Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Backend server port | `3001` |
| `N8N_WEBHOOK_URL` | n8n webhook endpoint | `http://localhost:5678/webhook/compliance-check` |
| `FRONTEND_URL` | Frontend URL (for CORS) | `http://localhost:3000` |
| `NODE_ENV` | Environment mode | `development` |

### Frontend Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_BASE_URL` | Backend API URL | `http://localhost:3001` |

---

## 📝 Supported File Formats

- **PDF** (`.pdf`) - Extracted via pdf-parse
- **DOCX** (`.docx`) - Extracted via mammoth
- **TXT** (`.txt`) - Plain text
- **HTML** (`.html`, `.htm`) - HTML content

**File size limit**: 10MB

---

## 🎯 Regulatory Frameworks (Demo)

The system includes demo rulesets for:

1. **EU AI Act**
   - Risk management requirements
   - Data governance
   - Technical documentation
   - Transparency obligations
   - Human oversight

2. **GDPR**
   - Lawful processing
   - Purpose limitation
   - Information provision
   - Data protection by design
   - Security measures

3. **ISO 9001**
   - Context understanding
   - Quality policy
   - Documented information
   - Operational control
   - Monitoring & measurement

**Note**: These are simplified demo rulesets. For production use, implement complete regulatory requirements.

---

## 🔍 API Endpoints

### Backend API

#### `GET /api/health`
Health check endpoint
- **Response**: `{ status: "ok", timestamp: "...", n8nWebhook: "..." }`

#### `GET /api/regulations`
Get list of available regulatory frameworks
- **Response**: `{ regulations: [...] }`

#### `POST /api/upload`
Upload and analyze document
- **Content-Type**: `multipart/form-data`
- **Body**:
  - `file`: Document file (required)
  - `regulation`: Selected framework (required)
  - `language`: Document language (optional, default: "en")
- **Response**:
```json
{
  "success": true,
  "fileName": "test.pdf",
  "regulation": "EU AI Act (demo)",
  "analysis": {
    "overallSummary": "...",
    "complianceScore": 75,
    "deviations": [...]
  }
}
```

### n8n Webhook

#### `POST /webhook/compliance-check`
n8n workflow webhook (called by backend)
- **Content-Type**: `application/json`
- **Body**:
```json
{
  "documentText": "extracted text...",
  "regulation": "EU AI Act (demo)",
  "fileName": "document.pdf",
  "language": "en"
}
```
- **Response**: Same as analysis structure above

---

## ⚠️ Error Handling

The system handles:
- **Invalid file types**: Returns 400 error
- **File too large** (>10MB): Returns 400 error
- **Empty documents**: Returns 400 error
- **n8n unavailable**: Returns 503 error
- **Timeout** (>60s): Returns 504 error
- **Invalid AI response**: Returns 500 error

Errors are displayed in the frontend with user-friendly messages.

---

## 🔐 Security Considerations

**For Production Deployment:**
1. Add authentication/authorization
2. Implement rate limiting
3. Validate and sanitize all inputs
4. Use HTTPS for all communications
5. Securely store OpenAI API keys (use environment variables or secrets manager)
6. Implement file scanning (antivirus)
7. Add audit logging
8. Set proper CORS policies

---

## 🚧 Known Limitations & TODOs

### Current Implementation
- ✅ PDF, DOCX, TXT, HTML support
- ✅ Three demo regulatory frameworks
- ✅ OpenAI integration
- ✅ Clean responsive UI
- ✅ Error handling

### TODOs for Production
- [ ] Add user authentication
- [ ] Implement database for storing analysis results
- [ ] Add support for more file formats (Excel, PowerPoint, images with OCR)
- [ ] Expand regulatory frameworks with complete requirements
- [ ] Add batch document processing
- [ ] Implement document comparison (versions)
- [ ] Add export to PDF/Excel for compliance reports
- [ ] Create admin dashboard for managing rulesets
- [ ] Add multi-language support for UI
- [ ] Implement caching for faster repeated analyses
- [ ] Add webhook notifications for async processing
- [ ] Create API documentation (Swagger/OpenAPI)

---

## 🐛 Troubleshooting

### Backend won't start
- Check if port 3001 is available: `lsof -i :3001`
- Verify all dependencies are installed: `npm install`
- Check `.env` configuration

### Frontend can't connect to backend
- Verify backend is running on port 3001
- Check `VITE_API_BASE_URL` in frontend `.env`
- Check browser console for CORS errors

### n8n webhook not responding
- Verify n8n workflow is activated
- Check webhook URL in backend `.env`
- Test webhook directly with curl:
```bash
curl -X POST http://localhost:5678/webhook/compliance-check \
  -H "Content-Type: application/json" \
  -d '{"documentText":"test","regulation":"EU AI Act (demo)","fileName":"test.txt"}'
```

### AI returns invalid JSON
- Check OpenAI API key is valid
- Verify OpenAI account has credits
- Check system prompt in n8n workflow
- Review n8n execution logs

### File upload fails
- Check file size (<10MB)
- Verify file format is supported
- Check server logs for detailed error

---

## 📄 License

MIT License - feel free to use and modify for your needs.

---

## 🤝 Contributing

To extend this system:
1. Add new regulatory frameworks in n8n Function node
2. Improve text extraction (OCR for images, table extraction)
3. Enhance AI prompts for better accuracy
4. Add more comprehensive error handling
5. Implement suggested features from TODOs

---

## 📞 Support

For issues or questions:
1. Check the troubleshooting section above
2. Review n8n workflow execution logs
3. Check backend console logs
4. Review browser console (F12) for frontend errors

---

## 🎉 Quick Start Checklist

- [ ] n8n instance running and workflow imported
- [ ] OpenAI API key configured in n8n
- [ ] Backend `.env` configured with n8n webhook URL
- [ ] Backend dependencies installed (`npm install`)
- [ ] Backend server running (`npm start`)
- [ ] Frontend `.env` configured with backend URL
- [ ] Frontend dependencies installed (`npm install`)
- [ ] Frontend dev server running (`npm run dev`)
- [ ] Test document uploaded successfully
- [ ] Compliance analysis completes without errors

**You're ready to go! 🚀**
