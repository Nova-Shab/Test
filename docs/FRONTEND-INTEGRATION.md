# Frontend Integration Guide for EU AI Act Compliance Analyzer

## Overview

This guide explains how to integrate your frontend application with the n8n workflow backend for the EU AI Act Compliance Analyzer. The system uses webhook-based APIs for all interactions.

## Architecture

```
┌─────────────┐         ┌──────────────┐         ┌─────────────┐
│   Frontend  │ ◄────► │ n8n Webhooks │ ◄────► │  Database   │
│  (HTML/JS)  │  HTTP  │   Workflows  │         │ (PostgreSQL)│
└─────────────┘         └──────────────┘         └─────────────┘
                              │
                              ▼
                        ┌──────────┐
                        │  OpenAI  │
                        │   API    │
                        └──────────┘
```

## Base URL Configuration

Replace `YOUR_N8N_INSTANCE` with your actual n8n instance URL:

```javascript
const API_BASE_URL = 'https://YOUR_N8N_INSTANCE.n8n.cloud/webhook';
// or for self-hosted: 'https://your-domain.com/webhook'
```

## API Endpoints

### 1. User Registration

**Endpoint:** `POST /webhook/auth/register`

**Request:**
```javascript
{
  "email": "user@example.com",
  "password": "securePassword123",
  "firstName": "John",
  "lastName": "Doe",
  "organization": "Acme Corp"
}
```

**Response:**
```javascript
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "userId": "uuid-here",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "token": "base64-encoded-token",
    "expiresIn": 86400
  }
}
```

**JavaScript Example:**
```javascript
async function registerUser(userData) {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(userData)
  });

  if (!response.ok) {
    throw new Error('Registration failed');
  }

  const data = await response.json();

  // Store token in localStorage
  localStorage.setItem('authToken', data.data.token);
  localStorage.setItem('userInfo', JSON.stringify({
    userId: data.data.userId,
    email: data.data.email,
    firstName: data.data.firstName,
    lastName: data.data.lastName
  }));

  return data;
}
```

### 2. User Login

**Endpoint:** `POST /webhook/auth/login`

**Request:**
```javascript
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response:**
```javascript
{
  "success": true,
  "message": "Login successful",
  "data": {
    "userId": "uuid-here",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "organization": "Acme Corp",
    "token": "base64-encoded-token",
    "expiresIn": 86400
  }
}
```

**JavaScript Example:**
```javascript
async function loginUser(email, password) {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ email, password })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Login failed');
  }

  const data = await response.json();

  // Store token
  localStorage.setItem('authToken', data.data.token);
  localStorage.setItem('userInfo', JSON.stringify(data.data));

  return data;
}
```

### 3. Submit AI System for Analysis

**Endpoint:** `POST /webhook/ai-act-analysis`

**Headers:**
```javascript
{
  "Authorization": "Bearer YOUR_TOKEN_HERE",
  "Content-Type": "application/json"
}
```

**Request (URL-based):**
```javascript
{
  "userId": "uuid-here",
  "email": "user@example.com",
  "inputType": "url",
  "inputData": "https://example.com/ai-product"
}
```

**Request (Description-based):**
```javascript
{
  "userId": "uuid-here",
  "email": "user@example.com",
  "inputType": "description",
  "inputData": "Our AI system uses machine learning to analyze resumes and recommend candidates for job positions. It processes personal data including names, education history, work experience, and skills to match candidates with job openings."
}
```

**Response:**
```javascript
{
  "status": "processing",
  "message": "Your AI system is being analyzed for EU AI Act compliance. You will receive an email with the report.",
  "sessionId": "timestamp_userid"
}
```

**JavaScript Example:**
```javascript
async function submitAnalysis(inputType, inputData) {
  const token = localStorage.getItem('authToken');
  const userInfo = JSON.parse(localStorage.getItem('userInfo'));

  const response = await fetch(`${API_BASE_URL}/ai-act-analysis`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      userId: userInfo.userId,
      email: userInfo.email,
      inputType: inputType, // 'url' or 'description'
      inputData: inputData
    })
  });

  if (!response.ok) {
    throw new Error('Analysis submission failed');
  }

  const data = await response.json();
  return data;
}
```

### 4. Check Analysis Status

**Endpoint:** `GET /webhook/status/{sessionId}`

**Headers:**
```javascript
{
  "Authorization": "Bearer YOUR_TOKEN_HERE"
}
```

**Response:**
```javascript
{
  "success": true,
  "data": {
    "sessionId": "timestamp_userid",
    "status": "completed",
    "createdAt": "2024-11-22T10:30:00.000Z",
    "analysis": {
      "inputType": "url",
      "riskCategory": "HIGH_RISK",
      "riskScore": 75,
      "complianceScore": 45,
      "nonConformitiesCount": 5
    }
  }
}
```

**JavaScript Example:**
```javascript
async function checkStatus(sessionId) {
  const token = localStorage.getItem('authToken');

  const response = await fetch(`${API_BASE_URL}/status/${sessionId}`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });

  if (!response.ok) {
    throw new Error('Failed to check status');
  }

  return await response.json();
}
```

### 5. List User Reports

**Endpoint:** `GET /webhook/reports?limit=10&offset=0`

**Headers:**
```javascript
{
  "Authorization": "Bearer YOUR_TOKEN_HERE"
}
```

**Response:**
```javascript
{
  "success": true,
  "data": {
    "reports": [
      {
        "sessionId": "timestamp_userid",
        "inputType": "url",
        "riskCategory": "HIGH_RISK",
        "riskScore": 75,
        "complianceScore": 45,
        "nonConformitiesCount": 5,
        "createdAt": "2024-11-22T10:30:00.000Z",
        "status": "completed"
      }
    ],
    "count": 1,
    "offset": 0,
    "limit": 10
  }
}
```

**JavaScript Example:**
```javascript
async function listReports(limit = 10, offset = 0) {
  const token = localStorage.getItem('authToken');

  const response = await fetch(
    `${API_BASE_URL}/reports?limit=${limit}&offset=${offset}`,
    {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    }
  );

  if (!response.ok) {
    throw new Error('Failed to fetch reports');
  }

  return await response.json();
}
```

### 6. Download Report Data

**Endpoint:** `GET /webhook/report/{sessionId}`

**Headers:**
```javascript
{
  "Authorization": "Bearer YOUR_TOKEN_HERE"
}
```

**Response:**
```javascript
{
  "success": true,
  "data": {
    "sessionId": "timestamp_userid",
    "createdAt": "2024-11-22T10:30:00.000Z",
    "analysis": {
      "riskCategory": "HIGH_RISK",
      "riskScore": 75,
      "complianceScore": 45,
      "aiSystemType": "Resume Analysis System",
      "aiSystemPurpose": "Automated candidate screening",
      "nonConformities": [...]
    },
    "remediation": {
      "remediationPlan": [...],
      "implementationStrategy": "...",
      "quickWins": [...],
      "longTermInitiatives": [...]
    }
  },
  "message": "Use this data to regenerate the PDF report or display in your frontend"
}
```

**JavaScript Example:**
```javascript
async function downloadReport(sessionId) {
  const token = localStorage.getItem('authToken');

  const response = await fetch(`${API_BASE_URL}/report/${sessionId}`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });

  if (!response.ok) {
    throw new Error('Failed to download report');
  }

  return await response.json();
}
```

## Authentication Flow

1. **Initial Load:**
   - Check if `authToken` exists in localStorage
   - If yes, validate token (check expiration)
   - If valid, load user dashboard
   - If invalid or missing, show login/register page

2. **Login/Register:**
   - User submits credentials
   - Receive token from API
   - Store token in localStorage
   - Redirect to dashboard

3. **Authenticated Requests:**
   - Include `Authorization: Bearer TOKEN` header in all requests
   - Handle 401 responses by redirecting to login

**Example Authentication Helper:**
```javascript
class AuthManager {
  static getToken() {
    return localStorage.getItem('authToken');
  }

  static getUserInfo() {
    const info = localStorage.getItem('userInfo');
    return info ? JSON.parse(info) : null;
  }

  static isAuthenticated() {
    const token = this.getToken();
    if (!token) return false;

    try {
      const payload = JSON.parse(atob(token));
      // Check if token is expired
      return payload.exp > Math.floor(Date.now() / 1000);
    } catch {
      return false;
    }
  }

  static logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userInfo');
    window.location.href = '/login.html';
  }

  static getAuthHeaders() {
    return {
      'Authorization': `Bearer ${this.getToken()}`,
      'Content-Type': 'application/json'
    };
  }
}
```

## Complete Frontend Application Flow

### Step 1: Landing Page
- Show information about the service
- Provide Login and Register buttons

### Step 2: Registration Form
```html
<form id="registerForm">
  <input type="email" name="email" placeholder="Email" required>
  <input type="password" name="password" placeholder="Password" required>
  <input type="text" name="firstName" placeholder="First Name" required>
  <input type="text" name="lastName" placeholder="Last Name" required>
  <input type="text" name="organization" placeholder="Organization" required>
  <button type="submit">Register</button>
</form>
```

### Step 3: Login Form
```html
<form id="loginForm">
  <input type="email" name="email" placeholder="Email" required>
  <input type="password" name="password" placeholder="Password" required>
  <button type="submit">Login</button>
</form>
```

### Step 4: Dashboard
- Show list of previous analyses
- Provide "New Analysis" button

### Step 5: Analysis Submission Form
```html
<form id="analysisForm">
  <div>
    <label>
      <input type="radio" name="inputType" value="url" checked>
      Website/App URL
    </label>
    <label>
      <input type="radio" name="inputType" value="description">
      AI System Description
    </label>
  </div>

  <div id="urlInput">
    <input type="url" name="url" placeholder="https://example.com/ai-product">
  </div>

  <div id="descriptionInput" style="display:none;">
    <textarea name="description" rows="10"
      placeholder="Describe your AI system..."></textarea>
  </div>

  <button type="submit">Analyze AI System</button>
</form>
```

### Step 6: Processing Status Page
```html
<div id="processingStatus">
  <h2>Analysis in Progress</h2>
  <p>Session ID: <span id="sessionId"></span></p>
  <div class="spinner"></div>
  <p>Your AI system is being analyzed. You will receive an email when complete.</p>
  <button onclick="checkStatus()">Check Status</button>
</div>
```

### Step 7: Results Page
```html
<div id="results">
  <h2>Analysis Complete</h2>
  <div class="risk-badge" id="riskCategory"></div>
  <div class="metrics">
    <div>Risk Score: <span id="riskScore"></span>/100</div>
    <div>Compliance Score: <span id="complianceScore"></span>/100</div>
    <div>Non-Conformities: <span id="nonConformitiesCount"></span></div>
  </div>
  <button onclick="viewFullReport()">View Full Report</button>
  <button onclick="downloadPDF()">Download PDF</button>
</div>
```

## Error Handling

**Standard Error Response:**
```javascript
{
  "success": false,
  "error": {
    "message": "Error description",
    "code": "ERROR_CODE"
  }
}
```

**Common Error Codes:**
- `AUTH_REQUIRED` - Missing authentication token
- `TOKEN_EXPIRED` - Authentication token expired
- `INVALID_CREDENTIALS` - Wrong email/password
- `VALIDATION_ERROR` - Input validation failed
- `NOT_FOUND` - Resource not found
- `SERVER_ERROR` - Internal server error

**Error Handling Example:**
```javascript
async function handleApiCall(apiFunction) {
  try {
    return await apiFunction();
  } catch (error) {
    if (error.message.includes('401') || error.message.includes('TOKEN_EXPIRED')) {
      AuthManager.logout();
      return;
    }

    // Show error to user
    showNotification('Error: ' + error.message, 'error');
    console.error('API Error:', error);
  }
}
```

## Real-time Updates

For real-time status updates, implement polling:

```javascript
class StatusPoller {
  constructor(sessionId, onUpdate, onComplete) {
    this.sessionId = sessionId;
    this.onUpdate = onUpdate;
    this.onComplete = onComplete;
    this.intervalId = null;
  }

  start() {
    this.intervalId = setInterval(async () => {
      try {
        const status = await checkStatus(this.sessionId);
        this.onUpdate(status);

        if (status.data.status === 'completed') {
          this.stop();
          this.onComplete(status);
        }
      } catch (error) {
        console.error('Polling error:', error);
      }
    }, 5000); // Poll every 5 seconds
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }
}

// Usage:
const poller = new StatusPoller(
  sessionId,
  (status) => {
    console.log('Status update:', status);
    updateUI(status);
  },
  (finalStatus) => {
    console.log('Analysis complete:', finalStatus);
    showResults(finalStatus);
  }
);
poller.start();
```

## Email Notifications

Users automatically receive emails for:
1. **Registration confirmation** - Welcome email with account details
2. **Analysis completion** - Email with PDF report attached

The PDF report is sent as an attachment and includes:
- Risk category classification
- Compliance scores
- Detailed non-conformities
- Remediation action plan
- Implementation timeline

## Security Considerations

1. **HTTPS Only:** Always use HTTPS for API calls
2. **Token Storage:** Store tokens in localStorage (or sessionStorage for higher security)
3. **Token Expiration:** Tokens expire after 24 hours
4. **Input Validation:** Validate all user inputs on frontend before submission
5. **CORS:** Configure n8n webhook CORS settings to allow your frontend domain
6. **Rate Limiting:** Implement rate limiting on your frontend to prevent abuse

## Next Steps

1. Set up your n8n instance and import the workflows
2. Configure credentials (OpenAI API, SMTP, Database)
3. Update webhook URLs in your frontend code
4. Test the complete flow
5. Deploy your frontend application

## Support

For issues or questions:
- Check the workflow logs in n8n
- Review the database records
- Verify API credentials are configured correctly
- Test webhooks using tools like Postman or curl
