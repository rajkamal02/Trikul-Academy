# 🚀 TRIKOL ACADEMY - QUICK REFERENCE

## ⚡ ONE-COMMAND SETUP

### Windows:
```powershell
.\setup.ps1
```

### Linux/Mac:
```bash
./setup.sh
```

**That's it!** Everything else is automatic.

---

## 🎯 QUICK START (After Setup)

### Windows:
```powershell
.\start.ps1
```

### Linux/Mac:
```bash
./start.sh
```

### Or:
```bash
npm run dev
```

---

## 📋 ESSENTIAL COMMANDS

```bash
# Development
npm run dev              # Start dev server
npm run build            # Build for production
npm run preview          # Preview production build

# Quality Checks
npm run lint             # Run linter
npm run type-check       # Check TypeScript
npm run check            # Run both lint and type-check

# Maintenance
npm install              # Install dependencies
npm run reinstall        # Clean install (removes node_modules)
npm run clean            # Clean build artifacts

# Docker
npm run docker:dev       # Start with Docker
npm run docker:build     # Build Docker image
npm run docker:prod      # Build production image
```

---

## 🔑 REQUIRED CREDENTIALS

### Supabase (Get from: https://supabase.com/dashboard)

1. **Project URL**
   - Settings → API → Project URL
   - Add to `.env` as `VITE_SUPABASE_URL`

2. **Anon Key**
   - Settings → API → anon/public key
   - Add to `.env` as `VITE_SUPABASE_ANON_KEY`

---

## 🗄️ DATABASE SETUP

### Run these SQL files in Supabase SQL Editor:

1. `src/db/migrations/001_initial_schema.sql`
2. `src/db/migrations/002_mock_test_system.sql`

**Order matters!** Run them in sequence.

---

## 🌐 ACCESS URLS

- **Development**: http://localhost:5173
- **Production Preview**: http://localhost:4173
- **Docker**: http://localhost:5173

---

## 👤 DEFAULT LOGIN

- **Username**: `avisekh_sir` (or check `.env`)
- **Password**: Set on first login

---

## 🎨 FEATURES

- ✅ 11 Theme Presets
- ✅ Dark/Light Mode
- ✅ Mock Test System
- ✅ Calculator Widget
- ✅ Formula Hub
- ✅ Current Affairs
- ✅ Course Management
- ✅ Content Protection

---

## 🐛 QUICK FIXES

### Port Already in Use:
```bash
# Windows
netstat -ano | findstr :5173
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:5173 | xargs kill -9
```

### Dependencies Issue:
```bash
npm run reinstall
```

### Environment Issue:
```bash
# Recreate .env
cp .env.example .env
# Edit and add credentials
```

### Chrome Not Opening:
- Install Google Chrome
- Or manually open: http://localhost:5173

---

## 📁 KEY FILES

- `.env` - Environment configuration
- `package.json` - Dependencies and scripts
- `src/db/api.ts` - Database API functions
- `src/routes.tsx` - Route configuration
- `src/index.css` - Theme configuration

---

## 🔧 VS CODE

### Quick Actions:
- `F5` - Start debugging
- `Ctrl+Shift+B` - Build
- `Ctrl+Shift+P` → "Tasks: Run Task" - Run tasks

### Recommended Extensions:
- ESLint
- Prettier
- Tailwind CSS IntelliSense
- Supabase

---

## 📚 DOCUMENTATION

- `README.md` - Main documentation
- `AUTOMATION_GUIDE.md` - Complete automation guide
- `SETUP.md` - Detailed setup instructions
- `ARCHITECTURE.md` - System architecture
- `MOCK_TEST_IMPLEMENTATION.md` - Mock test system

---

## 🚀 DEPLOYMENT

### Vercel:
```bash
npm i -g vercel
vercel
```

### Netlify:
```bash
npm i -g netlify-cli
netlify deploy --prod
```

### Docker:
```bash
docker-compose up -d
```

---

## 💡 PRO TIPS

1. **Always run setup.ps1/setup.sh first**
2. **Keep .env file secure (never commit)**
3. **Run database migrations before first use**
4. **Use VS Code for best experience**
5. **Check console for errors**

---

## 🆘 SUPPORT

1. Check `AUTOMATION_GUIDE.md` for detailed help
2. Review `README.md` for full documentation
3. Check Supabase dashboard for database issues
4. Verify `.env` has correct credentials

---

## ✅ SUCCESS CHECKLIST

- [ ] Node.js installed
- [ ] Dependencies installed (`node_modules` exists)
- [ ] `.env` file created with credentials
- [ ] Database migrations run
- [ ] Dev server starts without errors
- [ ] App opens in browser
- [ ] Can see login page

---

**🎓 TRIKOL ACADEMY - STUDY STRATEGY SUCCESS**

**Quick Start → `.\setup.ps1` → Done!**
