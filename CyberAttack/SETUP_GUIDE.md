# Vue.js Web Application Setup Guide

## Prerequisites

- Node.js 16+ installed
- npm or yarn package manager
- Git for version control
- Supabase account (free tier available at https://supabase.com)

## Installation Steps

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Supabase

1. Create a Supabase project at https://supabase.com
2. Copy your project URL and API key
3. Create `.env.local` file in project root:

```env
VITE_SUPABASE_URL=your_project_url
VITE_SUPABASE_KEY=your_project_anon_key
```

### 3. Set Up Supabase Database

Execute the following SQL in your Supabase SQL editor:

```sql
-- Users table (managed by Supabase Auth)
-- Additional user profiles table
CREATE TABLE user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  email TEXT UNIQUE,
  role TEXT DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Phase 1: Blue Team
CREATE TABLE risk_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  threats JSONB DEFAULT '[]',
  vulnerabilities JSONB DEFAULT '[]',
  risk_matrix JSONB DEFAULT '[]',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE asset_inventory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type TEXT,
  criticality TEXT,
  owner TEXT,
  location TEXT,
  status TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE security_controls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  status TEXT,
  implementation_date TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Phase 2: Red Team
CREATE TABLE penetration_tests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  target TEXT,
  test_type TEXT,
  status TEXT,
  progress INTEGER DEFAULT 0,
  findings JSONB DEFAULT '[]',
  started_at TIMESTAMP,
  completed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE vulnerabilities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  cve_id TEXT,
  name TEXT NOT NULL,
  description TEXT,
  cvss_score DECIMAL(3,1),
  affected_component TEXT,
  status TEXT,
  remediation TEXT,
  discovered_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Phase 3: Purple Team
CREATE TABLE incident_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  severity TEXT,
  status TEXT,
  detected_at TIMESTAMP,
  resolved_at TIMESTAMP,
  timeline JSONB DEFAULT '[]',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE compliance_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  framework TEXT NOT NULL,
  requirements INTEGER,
  compliant INTEGER,
  compliance_percentage DECIMAL(5,2),
  findings JSONB DEFAULT '[]',
  recommendations JSONB DEFAULT '[]',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Enable Row Level Security
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE risk_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE asset_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE security_controls ENABLE ROW LEVEL SECURITY;
ALTER TABLE penetration_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE vulnerabilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE incident_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_assessments ENABLE ROW LEVEL SECURITY;

-- Create RLS Policies (users can only see their own data)
CREATE POLICY "Users can view own profiles" ON user_profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can view own risk assessments" ON risk_assessments
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own risk assessments" ON risk_assessments
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Repeat similar policies for other tables...
```

### 4. Start Development Server

```bash
npm run dev
```

The application will open at `http://localhost:5173`

## Project Structure

```
Project-BlueRedPurpleTeam/
├── src/
│   ├── components/          # Reusable Vue components
│   ├── views/
│   │   ├── Home.vue        # Landing page
│   │   ├── Dashboard.vue   # User dashboard
│   │   ├── Phase1/         # Blue Team views
│   │   ├── Phase2/         # Red Team views
│   │   └── Phase3/         # Purple Team views
│   ├── stores/             # Pinia state management
│   │   └── authStore.js    # Authentication store
│   ├── config/
│   │   └── supabase.js     # Supabase client and helpers
│   ├── router/
│   │   └── index.js        # Vue Router configuration
│   ├── App.vue             # Root component
│   ├── main.js             # Application entry point
│   └── index.css           # Global styles
├── public/                 # Static assets
├── package.json            # Dependencies
├── vite.config.js          # Vite configuration
├── tailwind.config.js      # Tailwind CSS configuration
├── postcss.config.js       # PostCSS configuration
└── index.html              # HTML entry point
```

## Available Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint and fix code
npm run lint
```

## Features

### Phase 1: Blue Team (Defensive)
- **Risk Assessment**: Identify and assess security threats
- **Asset Inventory**: Document organizational assets
- **Security Controls**: Implement and track security measures

### Phase 2: Red Team (Offensive)
- **Penetration Testing**: Execute security tests
- **Vulnerability Scanner**: Identify security weaknesses
- **MITRE ATT&CK Coverage**: Track attack tactics

### Phase 3: Purple Team (Integrated Defense)
- **Incident Response**: Detect and respond to security incidents
- **Compliance Analysis**: Ensure framework compliance (NIST, CIS, OWASP, ISO 27001)
- **Recommendations Engine**: Generate actionable security improvements

## Authentication

The application uses Supabase Authentication:
- Sign up with email/password
- Secure JWT-based authentication
- Session management with Pinia
- Protected routes requiring authentication

## Technologies Used

- **Frontend**: Vue.js 3 with Composition API
- **State Management**: Pinia
- **Routing**: Vue Router 4
- **CSS**: Tailwind CSS 3
- **Backend**: Supabase (PostgreSQL)
- **Build Tool**: Vite
- **Authentication**: Supabase Auth

## Security Best Practices

1. **Environment Variables**: Never commit `.env.local` - use `.env.example` template
2. **API Keys**: Always use Supabase's anon key for frontend (not service role)
3. **Row-Level Security**: Implement RLS policies for data isolation
4. **HTTPS**: Always use HTTPS in production
5. **Content Security Policy**: Configure CSP headers

## Deployment

### Deploy to Vercel
```bash
npm install -g vercel
vercel
```

### Deploy to Netlify
```bash
npm install -g netlify-cli
netlify deploy --prod --dir=dist
```

### Deploy to GitHub Pages
```bash
npm run build
# Push dist/ folder to gh-pages branch
```

## Troubleshooting

### Port Already in Use
```bash
npm run dev -- --port 3000
```

### Supabase Connection Issues
- Verify `.env.local` credentials
- Check Supabase project is active
- Ensure API key has correct permissions

### Module Not Found
```bash
# Clear node_modules and reinstall
rm -r node_modules
npm install
```

## Support & Documentation

- [Vue.js Docs](https://vuejs.org)
- [Supabase Docs](https://supabase.com/docs)
- [Tailwind CSS Docs](https://tailwindcss.com)
- [Vite Docs](https://vitejs.dev)

## License

This project is part of the cybersecurity exercise platform.
