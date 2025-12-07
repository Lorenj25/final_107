# Scripts with Supabase Integration

All scripts in this folder have been converted to JavaScript and now use **Supabase** as the database instead of direct SQL.

## Scripts Overview

### 1. `01_system_hardening.js`
- **Purpose**: System Hardening and Security Controls Setup
- **Supabase Integration**: Stores security configurations and logs in the `security_configurations` table
- **Features**:
  - Generates security configuration templates
  - Creates firewall, SSH, password policy, and kernel hardening configs
  - Logs all activities to Supabase
  - Creates backup configurations locally

**Usage:**
```bash
node 01_system_hardening.js
```

**Supabase Table Structure:**
```sql
security_configurations (
  id: uuid (primary key),
  timestamp: timestamp,
  configuration_type: text,
  logs: text,
  hostname: text,
  platform: text,
  status: text
)
```

---

### 2. `02_red_team_recon.js`
- **Purpose**: Automated Reconnaissance and Vulnerability Scanning
- **Supabase Integration**: Stores penetration test reports in the `penetration_tests` table
- **Features**:
  - DNS resolution and reverse DNS lookups
  - Port scanning on common services
  - HTTP header analysis
  - Web directory enumeration
  - Saves reports locally and to Supabase

**Usage:**
```bash
# Full reconnaissance
node 02_red_team_recon.js example.com

# With custom output file
node 02_red_team_recon.js 192.168.1.1 -o report.json

# Scan specific ports
node 02_red_team_recon.js example.com --ports 22,80,443
```

**Supabase Table Structure:**
```sql
penetration_tests (
  id: uuid (primary key),
  target: text,
  timestamp: timestamp,
  port_scan: json,
  ip_address: text,
  reverse_dns: json,
  http_headers: json,
  directories: json,
  vulnerabilities: json,
  full_report: json
)
```

---

### 3. `03_sql_injection_education.js`
- **Purpose**: SQL Injection Vulnerability Education and Prevention
- **Supabase Integration**: Logs educational sessions in the `education_logs` table
- **Features**:
  - Demonstrates SQL injection attack vectors
  - Shows vulnerable vs secure code examples
  - Provides prevention strategies
  - Logs training sessions to Supabase

**Usage:**
```bash
node 03_sql_injection_education.js
```

**Supabase Table Structure:**
```sql
education_logs (
  id: uuid (primary key),
  session_type: text,
  timestamp: timestamp,
  content: text,
  topics_covered: json
)
```

---

## Supabase Setup

### Environment Variables
Create a `.env` file in the project root or set these system environment variables:

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your-anon-key
```

Or use the Vite environment variables:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_KEY=your-anon-key
```

### Installation
The scripts require the Supabase client library:

```bash
npm install @supabase/supabase-js
```

---

## Database Table Creation

Run these SQL commands in your Supabase SQL Editor to create the necessary tables:

### Security Configurations Table
```sql
CREATE TABLE security_configurations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  timestamp TIMESTAMP DEFAULT NOW(),
  configuration_type TEXT NOT NULL,
  logs TEXT,
  hostname TEXT,
  platform TEXT,
  status TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Enable RLS if needed
ALTER TABLE security_configurations ENABLE ROW LEVEL SECURITY;
```

### Penetration Tests Table
```sql
CREATE TABLE penetration_tests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  target TEXT NOT NULL,
  timestamp TIMESTAMP DEFAULT NOW(),
  port_scan JSONB,
  ip_address TEXT,
  reverse_dns JSONB,
  http_headers JSONB,
  directories JSONB,
  vulnerabilities JSONB,
  full_report JSONB,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Enable RLS if needed
ALTER TABLE penetration_tests ENABLE ROW LEVEL SECURITY;
```

### Education Logs Table
```sql
CREATE TABLE education_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_type TEXT NOT NULL,
  timestamp TIMESTAMP DEFAULT NOW(),
  content TEXT,
  topics_covered JSONB,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Enable RLS if needed
ALTER TABLE education_logs ENABLE ROW LEVEL SECURITY;
```

---

## Features Comparison

| Feature | Local Storage | Supabase |
|---------|---------------|----------|
| Data Persistence | ✓ File-based | ✓ Cloud Database |
| Data Backup | Manual | Automatic |
| Scalability | Limited | High |
| Real-time Sync | ✗ | ✓ |
| Access Control | OS-level | RLS/Auth |
| Concurrent Access | Limited | Full support |
| Data Analysis | Manual | Query-based |

---

## Security Considerations

1. **API Keys**: Keep your Supabase keys secure. Never commit them to version control.
2. **Row Level Security (RLS)**: Enable RLS on tables to control data access.
3. **Environment Variables**: Use `.env` files for credentials (add to `.gitignore`).
4. **Audit Logging**: All database operations are logged with timestamps.
5. **Data Encryption**: Supabase encrypts data in transit and at rest.

---

## Error Handling

If Supabase credentials are not found:
- Scripts run in **local-only mode**
- Reports and logs are saved locally only
- No data is sent to Supabase
- Warning message is displayed

---

## Examples

### Running System Hardening Script
```bash
node 01_system_hardening.js
# Output: Configuration templates + Supabase storage
```

### Running Reconnaissance with Custom Ports
```bash
node 02_red_team_recon.js target.com --ports 22,80,443,8080
# Output: Local JSON + Supabase penetration_tests table
```

### Running Education Script
```bash
node 03_sql_injection_education.js
# Output: Console training + Supabase education_logs table
```

---

## Dependencies

- `@supabase/supabase-js` - Supabase client library
- Node.js built-in modules: `fs`, `path`, `dns`, `net`, `child_process`

Install with:
```bash
npm install @supabase/supabase-js
```

---

## Support & Documentation

- [Supabase Documentation](https://supabase.com/docs)
- [Supabase JavaScript Client](https://supabase.com/docs/reference/javascript)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)

---

## Version History

- **v2.0** (Dec 2025): JavaScript + Supabase integration
- **v1.0** (Dec 2025): Original Bash/Python versions
