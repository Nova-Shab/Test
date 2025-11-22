# Database Schema Documentation

## Overview

The EU AI Act Compliance Analyzer uses PostgreSQL as its database. This document describes the database schema, tables, and relationships.

## Database Setup

### Prerequisites
- PostgreSQL 12 or higher
- Database user with CREATE TABLE privileges

### Initial Setup

```sql
-- Create database
CREATE DATABASE eu_ai_act_compliance;

-- Connect to database
\c eu_ai_act_compliance;

-- Create extension for UUID support (if not already enabled)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
```

## Tables

### 1. `users` Table

Stores user account information.

```sql
CREATE TABLE users (
    user_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    organization VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    password_salt VARCHAR(255) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP WITH TIME ZONE,
    CONSTRAINT email_format CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
);

-- Indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_created_at ON users(created_at DESC);
CREATE INDEX idx_users_is_active ON users(is_active);

-- Comments
COMMENT ON TABLE users IS 'User accounts for the EU AI Act Compliance Analyzer';
COMMENT ON COLUMN users.user_id IS 'Unique identifier for the user';
COMMENT ON COLUMN users.email IS 'User email address (used for login)';
COMMENT ON COLUMN users.password_hash IS 'Hashed password using PBKDF2';
COMMENT ON COLUMN users.password_salt IS 'Salt used for password hashing';
COMMENT ON COLUMN users.is_active IS 'Whether the user account is active';
```

**Column Descriptions:**

| Column | Type | Description |
|--------|------|-------------|
| user_id | UUID | Primary key, auto-generated |
| email | VARCHAR(255) | Unique email address for login |
| first_name | VARCHAR(100) | User's first name |
| last_name | VARCHAR(100) | User's last name |
| organization | VARCHAR(255) | User's organization/company name |
| password_hash | VARCHAR(255) | Hashed password (PBKDF2) |
| password_salt | VARCHAR(255) | Salt for password hashing |
| is_active | BOOLEAN | Account active status |
| created_at | TIMESTAMP | Account creation timestamp |
| updated_at | TIMESTAMP | Last update timestamp |
| last_login | TIMESTAMP | Last successful login |

### 2. `compliance_reports` Table

Stores AI Act compliance analysis reports.

```sql
CREATE TABLE compliance_reports (
    id SERIAL PRIMARY KEY,
    session_id VARCHAR(255) UNIQUE NOT NULL,
    user_id UUID NOT NULL,
    email VARCHAR(255) NOT NULL,
    input_type VARCHAR(50) NOT NULL CHECK (input_type IN ('url', 'description')),
    input_data TEXT NOT NULL,
    original_url TEXT,
    risk_category VARCHAR(50) NOT NULL CHECK (risk_category IN ('UNACCEPTABLE_RISK', 'HIGH_RISK', 'LIMITED_RISK', 'MINIMAL_RISK')),
    risk_score INTEGER CHECK (risk_score BETWEEN 0 AND 100),
    compliance_score INTEGER CHECK (compliance_score BETWEEN 0 AND 100),
    non_conformities_count INTEGER DEFAULT 0,
    ai_system_type VARCHAR(255),
    ai_system_purpose TEXT,
    analysis_data JSONB NOT NULL,
    remediation_data JSONB NOT NULL,
    status VARCHAR(50) DEFAULT 'completed',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- Indexes
CREATE INDEX idx_reports_session_id ON compliance_reports(session_id);
CREATE INDEX idx_reports_user_id ON compliance_reports(user_id);
CREATE INDEX idx_reports_created_at ON compliance_reports(created_at DESC);
CREATE INDEX idx_reports_risk_category ON compliance_reports(risk_category);
CREATE INDEX idx_reports_status ON compliance_reports(status);
CREATE INDEX idx_reports_analysis_data ON compliance_reports USING gin(analysis_data);
CREATE INDEX idx_reports_remediation_data ON compliance_reports USING gin(remediation_data);

-- Comments
COMMENT ON TABLE compliance_reports IS 'EU AI Act compliance analysis reports';
COMMENT ON COLUMN compliance_reports.session_id IS 'Unique session identifier for the analysis';
COMMENT ON COLUMN compliance_reports.input_type IS 'Type of input: url or description';
COMMENT ON COLUMN compliance_reports.analysis_data IS 'Full analysis results in JSON format';
COMMENT ON COLUMN compliance_reports.remediation_data IS 'Remediation plan in JSON format';
```

**Column Descriptions:**

| Column | Type | Description |
|--------|------|-------------|
| id | SERIAL | Primary key, auto-increment |
| session_id | VARCHAR(255) | Unique session identifier |
| user_id | UUID | Foreign key to users table |
| email | VARCHAR(255) | User's email (denormalized for quick access) |
| input_type | VARCHAR(50) | 'url' or 'description' |
| input_data | TEXT | Original input (URL or description) |
| original_url | TEXT | URL if input_type is 'url' |
| risk_category | VARCHAR(50) | EU AI Act risk category |
| risk_score | INTEGER | Risk score (0-100) |
| compliance_score | INTEGER | Compliance score (0-100) |
| non_conformities_count | INTEGER | Number of non-conformities found |
| ai_system_type | VARCHAR(255) | Type of AI system identified |
| ai_system_purpose | TEXT | Purpose of the AI system |
| analysis_data | JSONB | Complete analysis results |
| remediation_data | JSONB | Complete remediation plan |
| status | VARCHAR(50) | Analysis status |
| created_at | TIMESTAMP | Report creation timestamp |
| updated_at | TIMESTAMP | Last update timestamp |

### 3. `analysis_data` JSONB Structure

The `analysis_data` column stores the complete analysis in JSON format:

```json
{
  "riskCategory": "HIGH_RISK",
  "riskCategoryReason": "This AI system...",
  "aiSystemType": "Resume Analysis System",
  "aiSystemPurpose": "Automated candidate screening",
  "applicableUseCases": [
    "Employment and worker management",
    "Automated decision-making"
  ],
  "riskScore": 75,
  "nonConformities": [
    {
      "id": "NC-001",
      "severity": "HIGH",
      "title": "Lack of Human Oversight",
      "description": "The system does not provide adequate human oversight...",
      "articleReference": "Article 14 - Human Oversight",
      "requirement": "High-risk AI systems must be designed to allow effective oversight by natural persons"
    }
  ],
  "complianceScore": 45,
  "overallAssessment": "The AI system falls under the HIGH_RISK category..."
}
```

### 4. `remediation_data` JSONB Structure

The `remediation_data` column stores the remediation plan:

```json
{
  "remediationPlan": [
    {
      "nonConformityId": "NC-001",
      "measures": [
        {
          "measureId": "M-001",
          "title": "Implement Human Review Process",
          "description": "Establish a human-in-the-loop system...",
          "priority": "HIGH",
          "timelineEstimate": "2-3 months",
          "requiredResources": [
            "UX Designer",
            "Backend Developer"
          ],
          "specificActions": [
            "Design review interface",
            "Implement review workflow",
            "Train reviewers"
          ],
          "successCriteria": [
            "100% of decisions reviewed by humans",
            "Average review time < 5 minutes"
          ],
          "estimatedCost": "€15,000 - €25,000",
          "responsibleRole": "Compliance Officer"
        }
      ]
    }
  ],
  "implementationStrategy": "Prioritize CRITICAL and HIGH severity measures...",
  "quickWins": [
    "Add transparency notice to UI",
    "Update privacy policy"
  ],
  "longTermInitiatives": [
    "Implement comprehensive audit logging",
    "Establish ongoing compliance monitoring"
  ]
}
```

## Triggers and Functions

### Auto-update timestamp trigger

```sql
-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to users table
CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Apply to compliance_reports table
CREATE TRIGGER update_reports_updated_at
    BEFORE UPDATE ON compliance_reports
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
```

## Sample Queries

### Get user's recent reports

```sql
SELECT
    session_id,
    input_type,
    risk_category,
    risk_score,
    compliance_score,
    non_conformities_count,
    created_at
FROM compliance_reports
WHERE user_id = 'your-user-uuid'
ORDER BY created_at DESC
LIMIT 10;
```

### Find high-risk systems

```sql
SELECT
    cr.session_id,
    u.email,
    u.organization,
    cr.ai_system_type,
    cr.risk_score,
    cr.compliance_score,
    cr.created_at
FROM compliance_reports cr
JOIN users u ON cr.user_id = u.user_id
WHERE cr.risk_category = 'HIGH_RISK'
  OR cr.risk_category = 'UNACCEPTABLE_RISK'
ORDER BY cr.risk_score DESC;
```

### Get non-conformities from JSON

```sql
SELECT
    session_id,
    ai_system_type,
    jsonb_array_elements(analysis_data->'nonConformities') AS non_conformity
FROM compliance_reports
WHERE session_id = 'your-session-id';
```

### Count reports by risk category

```sql
SELECT
    risk_category,
    COUNT(*) as count,
    AVG(risk_score) as avg_risk_score,
    AVG(compliance_score) as avg_compliance_score
FROM compliance_reports
GROUP BY risk_category
ORDER BY
    CASE risk_category
        WHEN 'UNACCEPTABLE_RISK' THEN 1
        WHEN 'HIGH_RISK' THEN 2
        WHEN 'LIMITED_RISK' THEN 3
        WHEN 'MINIMAL_RISK' THEN 4
    END;
```

### Get remediation measures for a report

```sql
SELECT
    session_id,
    ai_system_type,
    jsonb_array_elements(
        remediation_data->'remediationPlan'
    )->0->'measures' AS measures
FROM compliance_reports
WHERE session_id = 'your-session-id';
```

## Data Retention

### Archive old reports (example policy)

```sql
-- Create archive table
CREATE TABLE compliance_reports_archive (
    LIKE compliance_reports INCLUDING ALL
);

-- Move reports older than 2 years to archive
INSERT INTO compliance_reports_archive
SELECT * FROM compliance_reports
WHERE created_at < CURRENT_TIMESTAMP - INTERVAL '2 years';

-- Delete archived reports from main table
DELETE FROM compliance_reports
WHERE created_at < CURRENT_TIMESTAMP - INTERVAL '2 years';
```

## Backup and Maintenance

### Backup commands

```bash
# Full database backup
pg_dump -U postgres -d eu_ai_act_compliance -F c -b -v -f backup_$(date +%Y%m%d).dump

# Backup specific tables
pg_dump -U postgres -d eu_ai_act_compliance -t users -t compliance_reports -F c -f tables_backup.dump

# Restore from backup
pg_restore -U postgres -d eu_ai_act_compliance -v backup_20241122.dump
```

### Maintenance

```sql
-- Analyze tables for query optimization
ANALYZE users;
ANALYZE compliance_reports;

-- Vacuum to reclaim space
VACUUM ANALYZE users;
VACUUM ANALYZE compliance_reports;

-- Reindex
REINDEX TABLE users;
REINDEX TABLE compliance_reports;
```

## Security Best Practices

1. **Encryption at Rest:** Enable PostgreSQL encryption for sensitive data
2. **Connection Security:** Use SSL/TLS for database connections
3. **User Permissions:** Create separate database users for n8n with limited permissions
4. **Password Hashing:** Always use PBKDF2 or bcrypt for password hashing
5. **Audit Logging:** Enable PostgreSQL audit logging for compliance

### Create n8n database user with limited permissions

```sql
-- Create dedicated user for n8n
CREATE USER n8n_user WITH PASSWORD 'strong_password_here';

-- Grant necessary permissions
GRANT CONNECT ON DATABASE eu_ai_act_compliance TO n8n_user;
GRANT USAGE ON SCHEMA public TO n8n_user;
GRANT SELECT, INSERT, UPDATE ON users TO n8n_user;
GRANT SELECT, INSERT, UPDATE ON compliance_reports TO n8n_user;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO n8n_user;
```

## Performance Optimization

### Recommended indexes for large datasets

```sql
-- Composite index for common queries
CREATE INDEX idx_reports_user_created ON compliance_reports(user_id, created_at DESC);

-- Partial index for active users
CREATE INDEX idx_active_users ON users(email) WHERE is_active = TRUE;

-- Index for JSONB queries
CREATE INDEX idx_reports_risk_category_json
    ON compliance_reports((analysis_data->>'riskCategory'));
```

## Monitoring Queries

### Database size

```sql
SELECT
    pg_size_pretty(pg_database_size('eu_ai_act_compliance')) as db_size;
```

### Table sizes

```sql
SELECT
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

### Active connections

```sql
SELECT
    count(*) as active_connections,
    usename,
    application_name
FROM pg_stat_activity
WHERE state = 'active'
GROUP BY usename, application_name;
```

## Complete Setup Script

```sql
-- Complete database setup script
-- Run this to set up the database from scratch

-- Create database (run as superuser)
CREATE DATABASE eu_ai_act_compliance;
\c eu_ai_act_compliance;

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create users table
CREATE TABLE users (
    user_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    organization VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    password_salt VARCHAR(255) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP WITH TIME ZONE,
    CONSTRAINT email_format CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
);

-- Create compliance_reports table
CREATE TABLE compliance_reports (
    id SERIAL PRIMARY KEY,
    session_id VARCHAR(255) UNIQUE NOT NULL,
    user_id UUID NOT NULL,
    email VARCHAR(255) NOT NULL,
    input_type VARCHAR(50) NOT NULL CHECK (input_type IN ('url', 'description')),
    input_data TEXT NOT NULL,
    original_url TEXT,
    risk_category VARCHAR(50) NOT NULL CHECK (risk_category IN ('UNACCEPTABLE_RISK', 'HIGH_RISK', 'LIMITED_RISK', 'MINIMAL_RISK')),
    risk_score INTEGER CHECK (risk_score BETWEEN 0 AND 100),
    compliance_score INTEGER CHECK (compliance_score BETWEEN 0 AND 100),
    non_conformities_count INTEGER DEFAULT 0,
    ai_system_type VARCHAR(255),
    ai_system_purpose TEXT,
    analysis_data JSONB NOT NULL,
    remediation_data JSONB NOT NULL,
    status VARCHAR(50) DEFAULT 'completed',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- Create indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_created_at ON users(created_at DESC);
CREATE INDEX idx_users_is_active ON users(is_active);
CREATE INDEX idx_reports_session_id ON compliance_reports(session_id);
CREATE INDEX idx_reports_user_id ON compliance_reports(user_id);
CREATE INDEX idx_reports_created_at ON compliance_reports(created_at DESC);
CREATE INDEX idx_reports_risk_category ON compliance_reports(risk_category);
CREATE INDEX idx_reports_status ON compliance_reports(status);
CREATE INDEX idx_reports_analysis_data ON compliance_reports USING gin(analysis_data);
CREATE INDEX idx_reports_remediation_data ON compliance_reports USING gin(remediation_data);

-- Create update trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply triggers
CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_reports_updated_at
    BEFORE UPDATE ON compliance_reports
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Create n8n user (optional)
-- CREATE USER n8n_user WITH PASSWORD 'your_secure_password';
-- GRANT CONNECT ON DATABASE eu_ai_act_compliance TO n8n_user;
-- GRANT USAGE ON SCHEMA public TO n8n_user;
-- GRANT SELECT, INSERT, UPDATE ON users, compliance_reports TO n8n_user;
-- GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO n8n_user;

-- Done!
SELECT 'Database setup complete!' AS status;
```

## Next Steps

1. Run the complete setup script to create the database
2. Configure n8n PostgreSQL credentials with the database connection details
3. Test the connection from n8n
4. Import the n8n workflows
5. Run test analysis to verify database integration

## Troubleshooting

### Connection issues

```sql
-- Check if database exists
SELECT datname FROM pg_database WHERE datname = 'eu_ai_act_compliance';

-- Check user permissions
SELECT grantee, privilege_type
FROM information_schema.role_table_grants
WHERE table_name = 'users' OR table_name = 'compliance_reports';
```

### Query performance

```sql
-- Explain query plan
EXPLAIN ANALYZE
SELECT * FROM compliance_reports
WHERE user_id = 'your-uuid'
ORDER BY created_at DESC
LIMIT 10;
```
