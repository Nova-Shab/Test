const express = require('express');
const cors = require('cors');
const multer = require('multer');
const axios = require('axios');
const fs = require('fs').promises;
const path = require('path');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;
const N8N_WEBHOOK_URL = process.env.N8N_WEBHOOK_URL || 'http://localhost:5678/webhook/compliance-check';

// ============================================
// MIDDLEWARE CONFIGURATION
// ============================================

// Enable CORS for frontend communication
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  methods: ['GET', 'POST'],
  credentials: true
}));

// Parse JSON bodies
app.use(express.json());

// Configure multer for file uploads
// Files are stored temporarily in memory for processing
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max file size
  },
  fileFilter: (req, file, cb) => {
    // Accept only specific document types
    const allowedTypes = ['.pdf', '.docx', '.txt', '.html', '.htm'];
    const ext = path.extname(file.originalname).toLowerCase();

    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error(`Invalid file type. Allowed: ${allowedTypes.join(', ')}`));
    }
  }
});

// ============================================
// TEXT EXTRACTION FUNCTIONS
// ============================================

/**
 * Extract text from PDF file buffer
 * Uses pdf-parse library to extract text content
 * @param {Buffer} buffer - PDF file buffer
 * @returns {Promise<string>} - Extracted text
 */
async function extractTextFromPDF(buffer) {
  try {
    const data = await pdfParse(buffer);
    return data.text;
  } catch (error) {
    throw new Error(`PDF parsing failed: ${error.message}`);
  }
}

/**
 * Extract text from DOCX file buffer
 * Uses mammoth library to convert DOCX to plain text
 * @param {Buffer} buffer - DOCX file buffer
 * @returns {Promise<string>} - Extracted text
 */
async function extractTextFromDOCX(buffer) {
  try {
    const result = await mammoth.extractRawText({ buffer: buffer });
    return result.value;
  } catch (error) {
    throw new Error(`DOCX parsing failed: ${error.message}`);
  }
}

/**
 * Extract text from TXT or HTML file buffer
 * Simply converts buffer to UTF-8 string
 * @param {Buffer} buffer - File buffer
 * @returns {string} - Text content
 */
function extractTextFromPlainText(buffer) {
  return buffer.toString('utf-8');
}

/**
 * Main text extraction orchestrator
 * Routes to appropriate extraction function based on file extension
 * @param {Buffer} buffer - File buffer
 * @param {string} filename - Original filename
 * @returns {Promise<string>} - Extracted text
 */
async function extractText(buffer, filename) {
  const ext = path.extname(filename).toLowerCase();

  switch (ext) {
    case '.pdf':
      return await extractTextFromPDF(buffer);

    case '.docx':
      return await extractTextFromDOCX(buffer);

    case '.txt':
    case '.html':
    case '.htm':
      return extractTextFromPlainText(buffer);

    default:
      throw new Error(`Unsupported file type: ${ext}`);
  }
}

// ============================================
// API ROUTES
// ============================================

/**
 * Health check endpoint
 */
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    n8nWebhook: N8N_WEBHOOK_URL
  });
});

/**
 * Main document upload and compliance check endpoint
 *
 * Flow:
 * 1. Receive file upload + regulation selection
 * 2. Extract text from uploaded document
 * 3. Call n8n webhook with extracted text and metadata
 * 4. Return n8n's AI analysis to frontend
 *
 * Request: multipart/form-data
 *   - file: document file (PDF, DOCX, TXT, HTML)
 *   - regulation: selected regulatory framework
 *   - language: (optional) document language, default 'en'
 *
 * Response: JSON
 *   - overallSummary: string
 *   - complianceScore: number (0-100)
 *   - deviations: array of deviation objects
 */
app.post('/api/upload', upload.single('file'), async (req, res) => {
  try {
    // ========== VALIDATION ==========

    // Check if file was uploaded
    if (!req.file) {
      return res.status(400).json({
        error: 'No file uploaded',
        message: 'Please select a document file to upload'
      });
    }

    // Check if regulation was selected
    const regulation = req.body.regulation;
    if (!regulation) {
      return res.status(400).json({
        error: 'No regulation selected',
        message: 'Please select a regulatory framework'
      });
    }

    // Extract optional metadata
    const language = req.body.language || 'en';
    const fileName = req.file.originalname;

    console.log(`[UPLOAD] Processing file: ${fileName}, regulation: ${regulation}`);

    // ========== TEXT EXTRACTION ==========

    let documentText;
    try {
      documentText = await extractText(req.file.buffer, fileName);
      console.log(`[EXTRACT] Extracted ${documentText.length} characters from ${fileName}`);
    } catch (error) {
      console.error('[EXTRACT ERROR]', error);
      return res.status(500).json({
        error: 'Text extraction failed',
        message: error.message,
        details: 'Could not extract text from the uploaded document. Please ensure the file is not corrupted.'
      });
    }

    // Validate extracted text is not empty
    if (!documentText || documentText.trim().length === 0) {
      return res.status(400).json({
        error: 'Empty document',
        message: 'No text could be extracted from the document. Please check the file content.'
      });
    }

    // ========== N8N WEBHOOK CALL ==========

    // Prepare payload for n8n
    const n8nPayload = {
      documentText: documentText,
      regulation: regulation,
      fileName: fileName,
      language: language
    };

    console.log(`[N8N] Calling webhook: ${N8N_WEBHOOK_URL}`);

    let n8nResponse;
    try {
      // Call n8n webhook with timeout of 60 seconds
      // n8n will process the document with AI and return compliance analysis
      n8nResponse = await axios.post(N8N_WEBHOOK_URL, n8nPayload, {
        timeout: 60000, // 60 second timeout
        headers: {
          'Content-Type': 'application/json'
        }
      });

      console.log('[N8N] Received response:', n8nResponse.status);

    } catch (error) {
      console.error('[N8N ERROR]', error.message);

      // Handle different types of errors
      if (error.code === 'ECONNREFUSED') {
        return res.status(503).json({
          error: 'n8n service unavailable',
          message: 'Could not connect to n8n workflow. Please ensure n8n is running.',
          details: `Webhook URL: ${N8N_WEBHOOK_URL}`
        });
      }

      if (error.code === 'ETIMEDOUT' || error.code === 'ECONNABORTED') {
        return res.status(504).json({
          error: 'Request timeout',
          message: 'The compliance analysis took too long. Please try again or use a smaller document.'
        });
      }

      if (error.response) {
        // n8n returned an error response
        return res.status(error.response.status).json({
          error: 'n8n workflow error',
          message: error.response.data?.message || 'n8n workflow failed to process the request',
          details: error.response.data
        });
      }

      // Unknown error
      return res.status(500).json({
        error: 'Compliance check failed',
        message: error.message
      });
    }

    // ========== RESPONSE VALIDATION ==========

    const analysisResult = n8nResponse.data;

    // Validate n8n response structure
    if (!analysisResult.overallSummary ||
        typeof analysisResult.complianceScore !== 'number' ||
        !Array.isArray(analysisResult.deviations)) {
      console.error('[VALIDATION ERROR] Invalid n8n response:', analysisResult);
      return res.status(500).json({
        error: 'Invalid analysis result',
        message: 'The compliance analysis returned an unexpected format',
        details: analysisResult
      });
    }

    // ========== SUCCESS RESPONSE ==========

    console.log(`[SUCCESS] Compliance score: ${analysisResult.complianceScore}%, deviations: ${analysisResult.deviations.length}`);

    // Return the analysis result to frontend
    res.json({
      success: true,
      fileName: fileName,
      regulation: regulation,
      analysis: analysisResult
    });

  } catch (error) {
    // Catch-all error handler for unexpected errors
    console.error('[UNEXPECTED ERROR]', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

/**
 * Get list of available regulatory frameworks
 * This matches the rulesets defined in n8n workflow
 */
app.get('/api/regulations', (req, res) => {
  res.json({
    regulations: [
      {
        value: 'EU AI Act (demo)',
        label: 'EU AI Act (Demo)',
        description: 'European Union Artificial Intelligence Act requirements'
      },
      {
        value: 'GDPR (demo)',
        label: 'GDPR (Demo)',
        description: 'General Data Protection Regulation requirements'
      },
      {
        value: 'ISO 9001 (demo)',
        label: 'ISO 9001 (Demo)',
        description: 'Quality Management System standard'
      }
    ]
  });
});

// ============================================
// ERROR HANDLING MIDDLEWARE
// ============================================

// Handle multer errors (file upload errors)
app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        error: 'File too large',
        message: 'Maximum file size is 10MB'
      });
    }
    return res.status(400).json({
      error: 'Upload error',
      message: error.message
    });
  }

  // Pass to next error handler
  next(error);
});

// Generic error handler
app.use((error, req, res, next) => {
  console.error('[ERROR]', error);
  res.status(500).json({
    error: 'Server error',
    message: error.message
  });
});

// ============================================
// START SERVER
// ============================================

app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════════════╗
║  Compliance Checker Backend Server                        ║
╠════════════════════════════════════════════════════════════╣
║  Status: RUNNING                                           ║
║  Port: ${PORT}                                              ║
║  n8n Webhook: ${N8N_WEBHOOK_URL.padEnd(38)} ║
║                                                            ║
║  Endpoints:                                                ║
║    GET  /api/health       - Health check                  ║
║    GET  /api/regulations  - List available regulations    ║
║    POST /api/upload       - Upload & analyze document     ║
╚════════════════════════════════════════════════════════════╝
  `);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully...');
  process.exit(0);
});
