# 🤖 TRIKOL ACADEMY - COMPLETE AUTOMATION GUIDE

## 🎯 ZERO-SETUP SYSTEM OVERVIEW

This project is designed to run with **ZERO manual configuration**. Everything is automated!

---

## 📦 WHAT'S INCLUDED

### 1. **Automatic Setup Scripts**
- ✅ `setup.ps1` - Windows PowerShell script
- ✅ `setup.sh` - Linux/Mac bash script
- ✅ Auto-detects and installs Node.js
- ✅ Auto-installs all dependencies
- ✅ Creates .env file automatically
- ✅ Runs database checks
- ✅ Starts server and opens Chrome

### 2. **Quick Start Scripts**
- ✅ `start.ps1` - Windows quick start
- ✅ `start.sh` - Linux/Mac quick start
- ✅ One-command to run the app
- ✅ Auto-opens in Google Chrome

### 3. **VS Code Integration**
- ✅ `.vscode/tasks.json` - Auto-run tasks
- ✅ `.vscode/launch.json` - Debug configuration
- ✅ `.vscode/settings.json` - Editor settings
- ✅ `.vscode/extensions.json` - Recommended extensions
- ✅ Auto-format on save
- ✅ Auto-lint on save

### 4. **Docker Support**
- ✅ `Dockerfile` - Multi-stage build
- ✅ `docker-compose.yml` - One-command deployment
- ✅ Development and production modes
- ✅ Health checks included

### 5. **Environment Configuration**
- ✅ `.env.example` - Template with all variables
- ✅ Auto-creation of .env file
- ✅ Interactive credential input
- ✅ Validation and error handling

---

## 🚀 USAGE METHODS

### Method 1: Full Automatic Setup (First Time)

#### Windows:
```powershell
# 1. Open PowerShell as Administrator
# 2. Navigate to project folder
cd path\to\trikol-academy

# 3. Run setup script
.\setup.ps1

# That's it! Everything is automatic.
```

#### Linux/Mac:
```bash
# 1. Open Terminal
# 2. Navigate to project folder
cd path/to/trikol-academy

# 3. Make script executable and run
chmod +x setup.sh
./setup.sh

# That's it! Everything is automatic.
```

**What happens automatically:**
1. ✅ Checks Node.js (installs if missing)
2. ✅ Checks npm
3. ✅ Checks Chrome
4. ✅ Creates .env file
5. ✅ Asks for Supabase credentials (only 2 inputs!)
6. ✅ Installs all dependencies
7. ✅ Checks database migrations
8. ✅ Runs TypeScript check
9. ✅ Creates start.ps1/start.sh
10. ✅ Starts dev server
11. ✅ Opens in Chrome automatically

---

### Method 2: Quick Start (After Setup)

#### Windows:
```powershell
.\start.ps1
```

#### Linux/Mac:
```bash
./start.sh
```

**What happens:**
- ✅ Starts dev server
- ✅ Opens Chrome at http://localhost:5173
- ✅ Ready to use!

---

### Method 3: VS Code Auto-Run

1. **Open project in VS Code**
2. **Press F5** or click "Run and Debug"
3. **Select**: "🚀 Launch TRIKOL ACADEMY"

**What happens:**
- ✅ Starts dev server automatically
- ✅ Opens Chrome with debugger attached
- ✅ Hot reload enabled
- ✅ Breakpoints work

**Alternative - Run Task:**
1. Press `Ctrl+Shift+P` (or `Cmd+Shift+P` on Mac)
2. Type: "Tasks: Run Task"
3. Select: "🚀 Auto Setup & Start"

---

### Method 4: Docker One-Command

```bash
# 1. Create .env file (one time)
cp .env.example .env
# Edit .env with your Supabase credentials

# 2. Run with Docker Compose
docker-compose up

# Access at: http://localhost:5173
```

**What happens:**
- ✅ Builds Docker image
- ✅ Installs dependencies in container
- ✅ Starts dev server
- ✅ Maps port 5173
- ✅ Hot reload works with volumes

---

## 🔧 AUTOMATION FEATURES

### 1. **Self-Healing Dependencies**

The setup script automatically:
- Detects missing Node.js and installs it
- Checks npm version
- Installs all package dependencies
- Handles errors gracefully
- Provides clear error messages

### 2. **Smart Environment Configuration**

- Creates .env from template
- Asks only for essential credentials:
  - Supabase URL
  - Supabase Anon Key
- Validates input
- Saves configuration
- Reuses existing .env if present

### 3. **Chrome Auto-Launch**

- Detects Chrome installation
- Multiple path checking (Windows/Linux/Mac)
- Falls back to default browser if Chrome not found
- Opens correct URL automatically
- Works on all platforms

### 4. **Database Migration Guidance**

- Checks for migration files
- Provides clear instructions
- Opens Supabase dashboard
- Validates completion
- Prevents running without migrations

### 5. **TypeScript Validation**

- Runs type check automatically
- Reports errors (non-blocking)
- Continues even with warnings
- Provides clear feedback

---

## 📋 WHAT YOU NEED TO PROVIDE

### Minimal Input Required:

1. **Supabase URL** (one time)
   - Get from: https://supabase.com/dashboard
   - Settings → API → Project URL

2. **Supabase Anon Key** (one time)
   - Get from: https://supabase.com/dashboard
   - Settings → API → anon/public key

3. **Run Database Migrations** (one time)
   - Open Supabase SQL Editor
   - Run: `src/db/migrations/001_initial_schema.sql`
   - Run: `src/db/migrations/002_mock_test_system.sql`

**That's ALL you need to do manually!**

---

## 🎮 CONTROL COMMANDS

### Development:
```bash
npm run dev              # Start dev server
npm run build            # Build for production
npm run preview          # Preview production build
npm run lint             # Run linter
npm run type-check       # Check TypeScript
```

### Quick Start:
```bash
.\start.ps1              # Windows
./start.sh               # Linux/Mac
```

### Docker:
```bash
docker-compose up        # Start
docker-compose down      # Stop
docker-compose logs -f   # View logs
docker-compose up --build # Rebuild
```

### VS Code:
- `F5` - Start debugging
- `Ctrl+Shift+B` - Build
- `Ctrl+Shift+P` → "Tasks: Run Task" - Run any task

---

## 🔄 WORKFLOW EXAMPLES

### First Time Setup:
```bash
# 1. Download/clone project
git clone <repo-url>
cd trikol-academy

# 2. Run setup (Windows)
.\setup.ps1

# 3. Enter Supabase credentials when prompted
# 4. Run database migrations in Supabase
# 5. Confirm migrations complete
# 6. App starts automatically!
```

### Daily Development:
```bash
# Option 1: Quick start
.\start.ps1

# Option 2: Manual
npm run dev

# Option 3: VS Code
# Press F5
```

### After Pulling Updates:
```bash
# 1. Install new dependencies
npm install

# 2. Start app
.\start.ps1
```

### Deployment:
```bash
# Build production
npm run build

# Preview locally
npm run preview

# Deploy to Vercel/Netlify
vercel deploy
# or
netlify deploy --prod
```

---

## 🛠️ TROUBLESHOOTING AUTOMATION

### Setup Script Issues:

**Problem**: "Node.js not found"
**Solution**: 
- Windows: Install from https://nodejs.org/
- Mac: `brew install node`
- Linux: Script will auto-install

**Problem**: "Permission denied"
**Solution**:
- Windows: Run PowerShell as Administrator
- Linux/Mac: `chmod +x setup.sh`

**Problem**: "Chrome not found"
**Solution**:
- Install Google Chrome
- Or app will use default browser

### Environment Issues:

**Problem**: ".env file missing"
**Solution**: Run `setup.ps1` or `setup.sh` again

**Problem**: "Supabase connection error"
**Solution**:
- Check .env has correct credentials
- Verify Supabase project is active
- Check internet connection

### Port Issues:

**Problem**: "Port 5173 already in use"
**Solution**:
```bash
# Kill process on port 5173
# Windows:
netstat -ano | findstr :5173
taskkill /PID <PID> /F

# Linux/Mac:
lsof -ti:5173 | xargs kill -9
```

---

## 🎯 AUTOMATION CHECKLIST

Before running setup, ensure:
- [ ] You have a Supabase account
- [ ] You have Supabase URL and Anon Key ready
- [ ] You have internet connection
- [ ] You have admin/sudo access (for Node.js install)

After setup completes:
- [ ] .env file exists with credentials
- [ ] node_modules folder exists
- [ ] Database migrations are run
- [ ] App opens in Chrome
- [ ] No error messages in console

---

## 📚 ADDITIONAL RESOURCES

### Documentation:
- `README.md` - Main documentation
- `SETUP.md` - Detailed setup guide
- `ARCHITECTURE.md` - System architecture
- `MOCK_TEST_IMPLEMENTATION.md` - Mock test system
- `ALL_FIXES_COMPLETE.md` - Recent fixes

### Configuration Files:
- `.env.example` - Environment template
- `package.json` - Dependencies and scripts
- `tsconfig.json` - TypeScript configuration
- `vite.config.ts` - Vite configuration
- `tailwind.config.js` - Tailwind CSS configuration

### VS Code Files:
- `.vscode/tasks.json` - Task definitions
- `.vscode/launch.json` - Debug configurations
- `.vscode/settings.json` - Editor settings
- `.vscode/extensions.json` - Recommended extensions

---

## 🎉 SUCCESS INDICATORS

You'll know automation worked when:

1. ✅ Setup script completes without errors
2. ✅ .env file is created
3. ✅ node_modules folder exists
4. ✅ Dev server starts (shows "Local: http://localhost:5173")
5. ✅ Chrome opens automatically
6. ✅ App loads without errors
7. ✅ You can see the login page

---

## 🚀 NEXT STEPS AFTER SETUP

1. **Login as Admin**
   - Username: `avisekh_sir` (or from .env)
   - Set your password

2. **Explore Features**
   - Browse subjects and content
   - Try different themes
   - Test calculator widget
   - View mock test categories

3. **Customize**
   - Change theme in Settings
   - Update app name in .env
   - Add your content

4. **Deploy**
   - Build: `npm run build`
   - Deploy to Vercel/Netlify
   - Or use Docker for production

---

## 💡 PRO TIPS

1. **Use VS Code** for best experience
   - Auto-format on save
   - Integrated debugging
   - Task automation

2. **Keep .env secure**
   - Never commit to Git
   - Use different credentials for production
   - Backup your credentials

3. **Run migrations first**
   - App won't work without database tables
   - Run migrations in order
   - Check Supabase logs for errors

4. **Use Docker for consistency**
   - Same environment everywhere
   - Easy deployment
   - No dependency issues

5. **Update regularly**
   - Pull latest changes
   - Run `npm install`
   - Check for new migrations

---

**🎓 TRIKOL ACADEMY - STUDY STRATEGY SUCCESS**

**Made with ❤️ and ⚡ Automation**
