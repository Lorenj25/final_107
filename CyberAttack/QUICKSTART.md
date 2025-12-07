# 🚀 Quick Start - 5 Minutes to Running

## Step 1: Prerequisites Check (30 seconds)

```bash
node --version  # Should be v16 or higher
npm --version   # Should be v8 or higher
```

Not installed? Get them at https://nodejs.org/

## Step 2: Install Dependencies (2 minutes)

```bash
cd Project-BlueRedPurpleTeam
npm install
```

This installs Vue.js, Supabase, Tailwind CSS, and all other tools.

## Step 3: Configure Supabase (1 minute)

### A) Create Supabase Account
1. Go to https://supabase.com
2. Click "Start your project" (free tier is fine)
3. Create a new project

### B) Add Credentials
1. In project settings, copy your project URL and API key
2. Create `.env.local` file in project root:

```bash
cp .env.example .env.local
```

3. Edit `.env.local` and add your credentials:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_KEY=your-anon-key
```

## Step 4: Start Development Server (30 seconds)

```bash
npm run dev
```

Output will show:
```
  VITE v4.5.0  ready in 123 ms

  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

## Step 5: Open in Browser

Click the link or navigate to: **http://localhost:5173/**

---

## 🎯 What You'll See

### Home Page
- Three colored cards: 🛡️ Blue Team, 🔴 Red Team, 📊 Purple Team
- "Sign In" and "Sign Up" buttons

### Sign Up
- Create account with email/password
- Password strength indicator

### Sign In
- Login with your credentials

### Dashboard
- "Blue Team", "Red Team", "Purple Team" cards
- Click each to explore features

---

## 📚 Explore Features

### Phase 1: Blue Team (Defensive)
```
/phase1/risk-assessment    → Assess security risks
/phase1/asset-inventory    → Track IT assets
/phase1/security-controls  → Monitor security measures
```

### Phase 2: Red Team (Offensive)
```
/phase2/penetration-test     → Run security tests
/phase2/vulnerability-scanner → Find weaknesses
```

### Phase 3: Purple Team (Integrated)
```
/phase3/incident-response    → Manage security incidents
/phase3/compliance-analysis  → Check compliance status
```

---

## 🛑 Troubleshooting

### Port Already in Use?
```bash
npm run dev -- --port 3000
```

### Module Errors?
```bash
rm -rf node_modules package-lock.json
npm install
```

### Supabase Not Connecting?
- Verify `.env.local` has correct URL and key
- Check project is active in Supabase dashboard
- Ensure API key is the "anon" key, not "service_role"

---

## 📖 Need More Help?

- **Setup**: [SETUP_GUIDE.md](./SETUP_GUIDE.md) (30 min read)
- **Features**: [README.md](./README.md) (15 min read)
- **Migration**: [MIGRATION.md](./MIGRATION.md) (10 min read)
- **Navigation**: [INDEX.md](./INDEX.md) (reference)

---

## 💡 Pro Tips

1. **Browser DevTools**: Press F12 to see console logs
2. **Hot Reload**: Save a file to auto-refresh browser
3. **Dark Theme**: Already enabled! (No need to toggle)
4. **Responsive**: Works great on mobile too!

---

## ✅ You're Done!

You now have a fully functional cybersecurity exercise platform running locally with:

- ✅ Modern Vue.js 3 interface
- ✅ User authentication
- ✅ Three exercise phases
- ✅ Security assessment tools
- ✅ Real-time data
- ✅ Dark minimalist design

**Total time**: ~5 minutes  
**Skills gained**: Full-stack web app setup  
**Next steps**: Explore each phase!

---

**Questions?** Check the documentation files listed above.  
**Ready to learn?** Start with Phase 1!

---

*Last Updated: December 8, 2025*
