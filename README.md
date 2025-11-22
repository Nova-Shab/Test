# n8n Workflow Collection

A comprehensive collection of n8n workflows for content creation and EU AI Act compliance analysis.

## 📦 Projects in This Repository

### 1. Instagram Content Creation Workflow
Ein vollständiger Content Creation Workflow für Instagram mit n8n, der von der Ideenfindung bis zur Veröffentlichung reicht.

### 2. 🇪🇺 EU AI Act Compliance Analyzer (NEW!)
A complete system for analyzing AI systems against EU AI Act requirements, providing risk classification, compliance reports, and remediation plans.

---

## 🇪🇺 EU AI Act Compliance Analyzer

### Overview

The EU AI Act Compliance Analyzer is a comprehensive n8n-based system that helps organizations assess their AI systems for compliance with the European Union's AI Act. The system provides automated risk classification, identifies non-conformities, and generates detailed remediation plans.

### Features

- ✅ **User Authentication** - Secure registration and login system
- ✅ **Dual Input Methods** - Accept website URLs or text descriptions
- ✅ **AI-Powered Analysis** - Automated risk classification using GPT-4
- ✅ **Compliance Checking** - Identifies non-conformities with EU AI Act
- ✅ **Risk Categorization** - Classifies systems into 4 risk categories
- ✅ **Remediation Plans** - Generates actionable compliance measures
- ✅ **PDF Reports** - Comprehensive PDF reports with findings
- ✅ **Email Delivery** - Automated report delivery via email
- ✅ **Report History** - Track and retrieve past analyses
- ✅ **Status Tracking** - Real-time analysis status updates

### Architecture

```
┌─────────────┐         ┌──────────────┐         ┌─────────────┐
│   Frontend  │ ◄────► │ n8n Webhooks │ ◄────► │  Database   │
│  (HTML/JS)  │  HTTP  │   Workflows  │         │ (PostgreSQL)│
└─────────────┘         └──────┬───────┘         └─────────────┘
                              │
                              ▼
                        ┌──────────┐
                        │  OpenAI  │
                        │   GPT-4  │
                        └──────────┘
```

### Risk Categories

The system classifies AI systems according to EU AI Act requirements:

1. **🔴 UNACCEPTABLE RISK** - AI systems posing threats to safety, livelihoods, and rights
2. **🟠 HIGH RISK** - Systems used in critical areas (healthcare, employment, law enforcement)
3. **🟡 LIMITED RISK** - Systems with transparency obligations (chatbots, emotion recognition)
4. **🟢 MINIMAL RISK** - Systems with no specific restrictions (games, spam filters)

### Workflows

The system consists of three main n8n workflows:

#### 1. Authentication Workflow (`authentication-workflow.json`)

Handles user registration and login:
- User registration with validation
- Password hashing (PBKDF2)
- JWT token generation
- Welcome email notifications
- Login authentication
- Session management

**Endpoints:**
- `POST /webhook/auth/register` - User registration
- `POST /webhook/auth/login` - User login

#### 2. Main Compliance Workflow (`eu-ai-act-compliance-workflow.json`)

Core analysis workflow:
- Authentication validation
- Website content fetching
- AI system analysis using GPT-4
- Risk classification
- Non-conformity identification
- Remediation plan generation
- HTML report generation
- PDF conversion
- Email delivery
- Database storage

**Endpoints:**
- `POST /webhook/ai-act-analysis` - Submit AI system for analysis

#### 3. Status & Retrieval Workflow (`status-and-retrieval-workflow.json`)

Report management:
- Analysis status checking
- Report listing
- Report retrieval
- Historical data access

**Endpoints:**
- `GET /webhook/status/{sessionId}` - Check analysis status
- `GET /webhook/reports` - List user's reports
- `GET /webhook/report/{sessionId}` - Download specific report

### Database Schema

PostgreSQL database with two main tables:

#### `users` Table
- User accounts
- Authentication credentials
- Organization information
- Activity tracking

#### `compliance_reports` Table
- Analysis results
- Risk classifications
- JSON data storage (analysis + remediation)
- Report metadata
- Status tracking

See [`docs/DATABASE-SCHEMA.md`](docs/DATABASE-SCHEMA.md) for complete schema.

### Quick Start

#### Prerequisites

1. **n8n** - Self-hosted or n8n Cloud
2. **PostgreSQL** - Version 12 or higher
3. **OpenAI API Key** - For GPT-4 analysis
4. **SMTP Server** - For email notifications
5. **HTML2PDF Service** - For PDF generation (or use Puppeteer)

#### Installation Steps

1. **Set up PostgreSQL Database:**
   ```bash
   psql -U postgres
   ```
   ```sql
   CREATE DATABASE eu_ai_act_compliance;
   \c eu_ai_act_compliance;
   -- Run the complete setup script from docs/DATABASE-SCHEMA.md
   ```

2. **Import n8n Workflows:**
   - In n8n: Workflows → Import from File
   - Import all three workflows:
     - `authentication-workflow.json`
     - `eu-ai-act-compliance-workflow.json`
     - `status-and-retrieval-workflow.json`

3. **Configure Credentials in n8n:**

   Create the following credentials:

   **OpenAI API:**
   - Type: OpenAI API
   - Name: `openai-credentials`
   - API Key: Your OpenAI API key

   **PostgreSQL:**
   - Type: Postgres
   - Name: `postgres-db`
   - Host: Your PostgreSQL host
   - Database: `eu_ai_act_compliance`
   - User: `n8n_user` (or your DB user)
   - Password: Your DB password

   **SMTP:**
   - Type: SMTP
   - Name: `smtp-credentials`
   - Host: Your SMTP server
   - Port: 587 or 465
   - User: Your email
   - Password: Your email password

   **HTML2PDF API (optional):**
   - Type: HTTP Header Auth
   - Name: `html2pdf-api`
   - Header Name: `Authorization`
   - Header Value: `Bearer YOUR_API_KEY`

4. **Activate Workflows:**
   - Open each workflow in n8n
   - Click "Active" toggle to activate

5. **Deploy Frontend:**
   - Edit `frontend/eu-ai-act-app.html`
   - Update `API_BASE_URL` with your n8n webhook URL
   - Deploy to your web server or open locally

#### Testing the System

1. **Test Registration:**
   ```bash
   curl -X POST https://your-n8n-instance/webhook/auth/register \
     -H "Content-Type: application/json" \
     -d '{
       "email": "test@example.com",
       "password": "password123",
       "firstName": "John",
       "lastName": "Doe",
       "organization": "Test Corp"
     }'
   ```

2. **Test Login:**
   ```bash
   curl -X POST https://your-n8n-instance/webhook/auth/login \
     -H "Content-Type: application/json" \
     -d '{
       "email": "test@example.com",
       "password": "password123"
     }'
   ```

3. **Test Analysis:**
   ```bash
   curl -X POST https://your-n8n-instance/webhook/ai-act-analysis \
     -H "Authorization: Bearer YOUR_TOKEN" \
     -H "Content-Type: application/json" \
     -d '{
       "userId": "your-user-id",
       "email": "test@example.com",
       "inputType": "description",
       "inputData": "An AI system that analyzes resumes and ranks candidates for job positions."
     }'
   ```

### Frontend Integration

The repository includes a complete single-page application (`frontend/eu-ai-act-app.html`) with:

- Registration and login forms
- Dashboard with report history
- Analysis submission form
- Real-time status tracking
- Results visualization
- Report management

**Configuration:**
```javascript
const API_BASE_URL = 'https://YOUR_N8N_INSTANCE/webhook';
```

See [`docs/FRONTEND-INTEGRATION.md`](docs/FRONTEND-INTEGRATION.md) for detailed API documentation.

### Generated PDF Report Contents

Each analysis produces a comprehensive PDF report including:

1. **Executive Summary**
   - Risk category with visual badge
   - Overall assessment
   - Key findings

2. **Compliance Metrics**
   - Risk score (0-100)
   - Compliance score (0-100)
   - Number of non-conformities

3. **AI System Analysis**
   - System type identification
   - Purpose and use cases
   - Risk category rationale
   - Applicable EU AI Act provisions

4. **Non-Conformities**
   - Detailed list of violations
   - Severity levels (Critical, High, Medium, Low)
   - Article references from EU AI Act
   - Specific requirements not met

5. **Remediation Action Plan**
   - Prioritized measures
   - Implementation strategy
   - Quick wins
   - Long-term initiatives
   - For each measure:
     - Specific actions to take
     - Timeline estimates
     - Required resources
     - Success criteria
     - Estimated costs
     - Responsible roles

### Sample Analysis Output

**Input:**
> "An AI-powered resume screening system that automatically ranks candidates based on their CVs and recommends the top 10 candidates to HR managers."

**Output:**
- **Risk Category:** HIGH_RISK
- **Risk Score:** 78/100
- **Compliance Score:** 42/100
- **Non-Conformities:** 7

**Key Findings:**
- Missing human oversight mechanisms
- Inadequate transparency disclosures
- No bias testing documentation
- Incomplete data governance
- Missing accuracy metrics
- Lack of user notification system

### Security Considerations

1. **Authentication:** JWT-based token authentication
2. **Password Security:** PBKDF2 hashing with salt
3. **Database Security:** Parameterized queries to prevent SQL injection
4. **HTTPS:** All webhook endpoints should use HTTPS
5. **Token Expiration:** 24-hour token validity
6. **Input Validation:** All inputs validated before processing
7. **Rate Limiting:** Recommended for production deployment

### Cost Estimation

Per analysis (approximate):
- **GPT-4 API:** ~$0.30 - $0.50 (for risk analysis + remediation)
- **Database:** Negligible for PostgreSQL
- **Email:** Free (with most SMTP providers up to limits)
- **PDF Generation:** Free (Puppeteer) or ~$0.01 (cloud service)

**Total per analysis:** ~$0.30 - $0.51

### Limitations

1. **Analysis Quality:** Depends on OpenAI GPT-4 capabilities
2. **Legal Accuracy:** Should be reviewed by legal experts
3. **Website Scanning:** Limited to publicly accessible content
4. **Language:** Currently optimized for English
5. **EU AI Act:** Based on current version (may need updates)

### Troubleshooting

#### Common Issues

**1. Database Connection Failed**
- Check PostgreSQL is running
- Verify credentials in n8n
- Ensure database exists
- Check network connectivity

**2. Email Not Sending**
- Verify SMTP credentials
- Check spam folder
- Test SMTP connection
- Review n8n execution logs

**3. Analysis Failing**
- Check OpenAI API key validity
- Verify API quota/limits
- Review n8n error logs
- Check input data format

**4. PDF Generation Issues**
- Verify HTML2PDF API credentials
- Check Puppeteer installation (if self-hosted)
- Review HTML template for errors

See [`docs/FRONTEND-INTEGRATION.md`](docs/FRONTEND-INTEGRATION.md) for API troubleshooting.

---

## 🎨 Instagram Content Creation Workflow

### Overview

Ein vollständiger Content Creation Workflow für Instagram mit n8n, der von der Ideenfindung bis zur Veröffentlichung reicht.

### Features

- ✅ Webformular für Content-Parameter
- ✅ Instagram OAuth2 Authentifizierung
- ✅ KI-basierte Content-Generierung (Text)
- ✅ KI-basierte Bild/Video-Generierung
- ✅ Approval-Workflow mit E-Mail-Benachrichtigung
- ✅ Automatisches Posting auf Instagram
- ✅ Status-Tracking und Benachrichtigungen

### Quick Start

See existing documentation in `docs/SETUP.md` and `docs/API-INTEGRATION.md`.

---

## 📁 Project Structure

```
.
├── README.md                                    # This file
├── n8n-workflows/
│   ├── content-creation-workflow.json          # Instagram content workflow
│   ├── authentication-workflow.json            # EU AI Act: Authentication
│   ├── eu-ai-act-compliance-workflow.json      # EU AI Act: Main analysis
│   └── status-and-retrieval-workflow.json      # EU AI Act: Status & reports
├── docs/
│   ├── SETUP.md                                # Instagram workflow setup
│   ├── API-INTEGRATION.md                      # Instagram API integration
│   ├── FRONTEND-INTEGRATION.md                 # EU AI Act API documentation
│   └── DATABASE-SCHEMA.md                      # Database schema & setup
├── config/
│   └── .env.example                            # Environment variables
└── frontend/
    ├── simple-form.html                        # Instagram form
    └── eu-ai-act-app.html                      # EU AI Act frontend app
```

## 🔧 Configuration

### Environment Variables

Create a `.env` file based on `.env.example`:

```env
# OpenAI
OPENAI_API_KEY=your_openai_api_key

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=eu_ai_act_compliance
DB_USER=n8n_user
DB_PASSWORD=your_db_password

# SMTP
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_password

# Instagram (for content workflow)
INSTAGRAM_ACCESS_TOKEN=your_token
INSTAGRAM_USER_ID=your_user_id
```

## 📚 Documentation

### EU AI Act Compliance
- [Frontend Integration Guide](docs/FRONTEND-INTEGRATION.md) - Complete API documentation
- [Database Schema](docs/DATABASE-SCHEMA.md) - Database setup and schema

### Instagram Content Creation
- [Setup & Installation](docs/SETUP.md) - Instagram workflow setup
- [API Integration Guide](docs/API-INTEGRATION.md) - Instagram API details

## 🤝 Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📝 License

MIT License - see LICENSE file

## 🎯 Roadmap

### EU AI Act Compliance
- [ ] Multi-language support
- [ ] Advanced bias detection
- [ ] Automated compliance monitoring
- [ ] Integration with compliance management systems
- [ ] Batch analysis for multiple systems
- [ ] Custom risk assessment templates
- [ ] Compliance dashboard

### Instagram Content
- [ ] Frontend-UI mit React/Vue
- [ ] Multi-Account-Management
- [ ] Content-Kalender Integration
- [ ] Analytics Dashboard

## ⚖️ Legal Disclaimer

**Important:** The EU AI Act Compliance Analyzer provides automated analysis based on AI interpretation of the EU AI Act. This tool is intended to assist with compliance assessment but should not be considered legal advice.

- Always consult qualified legal counsel for compliance decisions
- The analysis is based on current understanding of the EU AI Act
- Regulations may change; keep the system updated
- Final compliance responsibility rests with the organization

## 🆘 Support

For questions or issues:
1. Check the documentation in `docs/`
2. Review n8n workflow execution logs
3. Check database logs
4. Create a GitHub issue
5. Consult the n8n community forum

## 🙏 Acknowledgments

- **n8n** - Workflow automation platform
- **OpenAI** - GPT-4 for AI analysis
- **European Commission** - EU AI Act framework
- **PostgreSQL** - Database system

---

**Status:**
- ✅ Instagram Content Creation - Fully functional
- ✅ EU AI Act Compliance - Complete and ready for deployment

**Last Updated:** November 2024
