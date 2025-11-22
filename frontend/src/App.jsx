import React, { useState } from 'react';
import axios from 'axios';
import './App.css';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

function App() {
  // ============================================
  // STATE MANAGEMENT
  // ============================================

  // Form state
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedRegulation, setSelectedRegulation] = useState('');
  const [language, setLanguage] = useState('en');

  // UI state
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Results state
  const [analysisResult, setAnalysisResult] = useState(null);

  // Available regulations (hardcoded, could be fetched from API)
  const regulations = [
    { value: 'EU AI Act (demo)', label: 'EU AI Act (Demo)' },
    { value: 'GDPR (demo)', label: 'GDPR (Demo)' },
    { value: 'ISO 9001 (demo)', label: 'ISO 9001 (Demo)' }
  ];

  // ============================================
  // EVENT HANDLERS
  // ============================================

  /**
   * Handle file selection
   */
  const handleFileChange = (e) => {
    const file = e.target.files[0];

    if (file) {
      // Validate file type
      const allowedTypes = ['.pdf', '.docx', '.txt', '.html', '.htm'];
      const fileName = file.name.toLowerCase();
      const isValidType = allowedTypes.some(type => fileName.endsWith(type));

      if (!isValidType) {
        setError(`Invalid file type. Allowed: ${allowedTypes.join(', ')}`);
        setSelectedFile(null);
        e.target.value = null;
        return;
      }

      // Validate file size (10MB max)
      const maxSize = 10 * 1024 * 1024; // 10MB
      if (file.size > maxSize) {
        setError('File too large. Maximum size is 10MB.');
        setSelectedFile(null);
        e.target.value = null;
        return;
      }

      setSelectedFile(file);
      setError(null);
    }
  };

  /**
   * Handle regulation selection
   */
  const handleRegulationChange = (e) => {
    setSelectedRegulation(e.target.value);
    setError(null);
  };

  /**
   * Handle form submission - upload and analyze document
   */
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate inputs
    if (!selectedFile) {
      setError('Please select a document file');
      return;
    }

    if (!selectedRegulation) {
      setError('Please select a regulatory framework');
      return;
    }

    // Reset previous results and errors
    setError(null);
    setAnalysisResult(null);
    setIsLoading(true);

    try {
      // Prepare form data
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('regulation', selectedRegulation);
      formData.append('language', language);

      console.log('Uploading document for analysis...');

      // Call backend API
      const response = await axios.post(`${API_BASE_URL}/api/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        timeout: 65000 // 65 second timeout (slightly longer than backend)
      });

      console.log('Analysis complete:', response.data);

      // Store analysis results
      setAnalysisResult(response.data.analysis);

    } catch (err) {
      console.error('Analysis error:', err);

      // Handle different error types
      if (err.response) {
        // Backend returned an error response
        const errorData = err.response.data;
        setError(errorData.message || errorData.error || 'Analysis failed');
      } else if (err.request) {
        // Request made but no response received
        setError('Could not connect to backend server. Please ensure the server is running.');
      } else {
        // Other errors
        setError(err.message || 'An unexpected error occurred');
      }
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Reset form and results
   */
  const handleReset = () => {
    setSelectedFile(null);
    setSelectedRegulation('');
    setLanguage('en');
    setAnalysisResult(null);
    setError(null);
    // Reset file input
    const fileInput = document.querySelector('input[type="file"]');
    if (fileInput) fileInput.value = null;
  };

  // ============================================
  // HELPER FUNCTIONS
  // ============================================

  /**
   * Get severity badge color
   */
  const getSeverityColor = (severity) => {
    switch (severity?.toLowerCase()) {
      case 'high':
        return 'severity-high';
      case 'medium':
        return 'severity-medium';
      case 'low':
        return 'severity-low';
      default:
        return 'severity-unknown';
    }
  };

  /**
   * Get status badge color
   */
  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'ok':
        return 'status-ok';
      case 'missing':
        return 'status-missing';
      case 'insufficient':
        return 'status-insufficient';
      default:
        return 'status-unknown';
    }
  };

  /**
   * Get compliance score color
   */
  const getScoreColor = (score) => {
    if (score >= 80) return 'score-high';
    if (score >= 50) return 'score-medium';
    return 'score-low';
  };

  // ============================================
  // RENDER
  // ============================================

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <h1>🔍 Regulatory Compliance Checker</h1>
          <p className="subtitle">
            AI-powered document analysis for regulatory frameworks
          </p>
        </header>

        {/* ========== UPLOAD FORM ========== */}
        <div className="card">
          <h2>Upload Document</h2>

          <form onSubmit={handleSubmit} className="upload-form">
            {/* File Upload */}
            <div className="form-group">
              <label htmlFor="file-upload" className="form-label">
                Document File *
              </label>
              <input
                id="file-upload"
                type="file"
                accept=".pdf,.docx,.txt,.html,.htm"
                onChange={handleFileChange}
                disabled={isLoading}
                className="file-input"
              />
              <p className="form-hint">
                Supported formats: PDF, DOCX, TXT, HTML (max 10MB)
              </p>
              {selectedFile && (
                <p className="selected-file">
                  Selected: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
                </p>
              )}
            </div>

            {/* Regulation Selector */}
            <div className="form-group">
              <label htmlFor="regulation-select" className="form-label">
                Regulatory Framework *
              </label>
              <select
                id="regulation-select"
                value={selectedRegulation}
                onChange={handleRegulationChange}
                disabled={isLoading}
                className="select-input"
              >
                <option value="">-- Select a framework --</option>
                {regulations.map((reg) => (
                  <option key={reg.value} value={reg.value}>
                    {reg.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Language (optional) */}
            <div className="form-group">
              <label htmlFor="language-select" className="form-label">
                Document Language
              </label>
              <select
                id="language-select"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                disabled={isLoading}
                className="select-input"
              >
                <option value="en">English</option>
                <option value="de">German</option>
                <option value="fr">French</option>
                <option value="es">Spanish</option>
              </select>
            </div>

            {/* Submit Buttons */}
            <div className="button-group">
              <button
                type="submit"
                disabled={isLoading || !selectedFile || !selectedRegulation}
                className="btn btn-primary"
              >
                {isLoading ? 'Analyzing...' : 'Analyze Document'}
              </button>

              {(selectedFile || analysisResult) && (
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={isLoading}
                  className="btn btn-secondary"
                >
                  Reset
                </button>
              )}
            </div>
          </form>
        </div>

        {/* ========== ERROR MESSAGE ========== */}
        {error && (
          <div className="card error-card">
            <h3>Error</h3>
            <p>{error}</p>
          </div>
        )}

        {/* ========== LOADING STATE ========== */}
        {isLoading && (
          <div className="card loading-card">
            <div className="loading-spinner"></div>
            <p>Analyzing document with AI... This may take up to 60 seconds.</p>
          </div>
        )}

        {/* ========== ANALYSIS RESULTS ========== */}
        {analysisResult && !isLoading && (
          <div className="results-section">
            {/* Overall Summary */}
            <div className="card summary-card">
              <h2>Analysis Summary</h2>
              <div className="summary-content">
                <div className={`compliance-score ${getScoreColor(analysisResult.complianceScore)}`}>
                  <div className="score-value">{analysisResult.complianceScore}%</div>
                  <div className="score-label">Compliance Score</div>
                </div>
                <div className="summary-text">
                  <p>{analysisResult.overallSummary}</p>
                </div>
              </div>
            </div>

            {/* Deviations List */}
            <div className="card deviations-card">
              <h2>
                Compliance Details
                <span className="count-badge">
                  {analysisResult.deviations.length} requirements checked
                </span>
              </h2>

              {analysisResult.deviations.length === 0 ? (
                <p className="no-deviations">No requirements checked. This may be an error.</p>
              ) : (
                <div className="deviations-table-wrapper">
                  <table className="deviations-table">
                    <thead>
                      <tr>
                        <th>Requirement ID</th>
                        <th>Requirement</th>
                        <th>Status</th>
                        <th>Severity</th>
                        <th>Explanation</th>
                        <th>Suggested Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {analysisResult.deviations.map((deviation, index) => (
                        <tr key={index} className={`deviation-row ${getStatusColor(deviation.status)}`}>
                          <td className="req-id">{deviation.requirementId}</td>
                          <td className="req-text">{deviation.requirementText}</td>
                          <td>
                            <span className={`badge ${getStatusColor(deviation.status)}`}>
                              {deviation.status}
                            </span>
                          </td>
                          <td>
                            <span className={`badge ${getSeverityColor(deviation.severity)}`}>
                              {deviation.severity}
                            </span>
                          </td>
                          <td className="explanation">{deviation.shortExplanation}</td>
                          <td className="action">{deviation.suggestedAction}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Footer */}
        <footer className="footer">
          <p>Powered by n8n AI Workflow + OpenAI</p>
        </footer>
      </div>
    </div>
  );
}

export default App;
