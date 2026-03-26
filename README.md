# Welcome to Your Miaoda Project
Miaoda Application Link URL
    URL:https://medo.dev/projects/app-915j0x0mrvup

# 🎓 TRIKOL ACADEMY - Management System

**STUDY STRATEGY SUCCESS**

A complete educational management platform for institutes with zero-setup automation.

---

## ✨ Features

- 📚 **Content Management** - Subjects, Chapters, Topics, Videos, PDFs
- 📝 **Mock Test System** - Category-based exams with premium UI
- 👥 **User Management** - Admin, Co-Admin, Student roles
- 🎨 **11 Theme Presets** - Beautiful dark/light modes
- 🧮 **Calculator Widget** - Draggable calculator for students
- 📊 **Formula Hub** - Organized formula library
- 📰 **Current Affairs** - Daily updates
- 🎓 **Course System** - Complete course management
- 🔒 **Content Protection** - Watermarks, anti-screenshot
- 📱 **Responsive Design** - Works on all devices

---

## 🚀 ZERO-SETUP INSTALLATION

### Method 1: Automatic Setup (Recommended)

#### Windows:
```powershell
# Right-click PowerShell and "Run as Administrator"
.\setup.ps1
```

#### Linux/Mac:
```bash
chmod +x setup.sh
./setup.sh
```

**That's it!** The script will:
- ✅ Check and install Node.js if needed
- ✅ Install all dependencies
- ✅ Create .env file (asks for Supabase credentials)
- ✅ Run type checks
- ✅ Start the dev server
- ✅ Open in Google Chrome automatically

---

### Method 2: Manual Setup

1. **Install Node.js** (v18 or higher)
   - Download from: https://nodejs.org/

2. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd trikol-academy
   ```

3. **Install dependencies**
   ```bash
   npm install
   ```

4. **Configure environment**
   ```bash
   cp .env.example .env
   # Edit .env and add your Supabase credentials
   ```

5. **Run database migrations**
   - Open Supabase SQL Editor
   - Run: `src/db/migrations/001_initial_schema.sql`
   - Run: `src/db/migrations/002_mock_test_system.sql`

6. **Start development server**
   ```bash
   npm run dev
   ```

7. **Open in browser**
   - Navigate to: http://localhost:5173

---

### Method 3: Docker Setup

```bash
# 1. Create .env file with Supabase credentials
cp .env.example .env

# 2. Start with Docker Compose
docker-compose up

# 3. Access the app
# http://localhost:5173
```

**Docker Commands:**
```bash
# Start in background
docker-compose up -d

# Stop
docker-compose down

# View logs
docker-compose logs -f

# Rebuild
docker-compose up --build
```

---

## 📋 Prerequisites

### Required:
- **Node.js** v18+ (auto-installed by setup script)
- **npm** v9+ (comes with Node.js)
- **Supabase Account** (free tier available)

### Optional:
- **Google Chrome** (for auto-launch feature)
- **Docker** (for containerized deployment)
- **Git** (for version control)

---

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the root directory:

```env
# Supabase Configuration (REQUIRED)
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# App Configuration
VITE_APP_NAME=TRIKOL ACADEMY
VITE_ADMIN_USERNAME=avisekh_sir

# Feature Flags
VITE_OTP_ENABLED=false
VITE_CALCULATOR_ENABLED=true
VITE_MOCK_TESTS_ENABLED=true
VITE_DARK_MODE_ENABLED=true

# Environment
NODE_ENV=development
```

### Getting Supabase Credentials:

1. Go to: https://supabase.com/dashboard
2. Create a new project (or select existing)
3. Go to: Settings → API
4. Copy:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon/public key** → `VITE_SUPABASE_ANON_KEY`

---

## 🗄️ Database Setup

### Automatic (via Supabase Dashboard):

1. Open Supabase SQL Editor
2. Run migrations in order:
   - `src/db/migrations/001_initial_schema.sql`
   - `src/db/migrations/002_mock_test_system.sql`

### What gets created:
- ✅ User profiles and authentication
- ✅ Content management tables
- ✅ Mock test system tables
- ✅ Course management tables
- ✅ Formula hub tables
- ✅ Row Level Security (RLS) policies
- ✅ Sample data for testing

---

## 📁 Project Structure

```
trikol-academy/
├── src/
│   ├── components/        # React components
│   │   ├── ui/           # shadcn/ui components
│   │   ├── auth/         # Authentication components
│   │   ├── calculator/   # Calculator widget
│   │   └── layouts/      # Layout components
│   ├── pages/            # Page components
│   │   ├── admin/        # Admin pages
│   │   └── student/      # Student pages
│   ├── contexts/         # React contexts
│   ├── hooks/            # Custom hooks
│   ├── db/               # Database API
│   │   ├── api.ts        # API functions
│   │   ├── supabase.ts   # Supabase client
│   │   └── migrations/   # SQL migrations
│   ├── types/            # TypeScript types
│   ├── lib/              # Utilities
│   └── routes.tsx        # Route configuration
├── .vscode/              # VS Code configuration
│   ├── tasks.json        # Auto-run tasks
│   ├── launch.json       # Debug configuration
│   └── settings.json     # Editor settings
├── scripts/              # Setup scripts
│   ├── setup.ps1         # Windows setup
│   └── setup.sh          # Linux/Mac setup
├── Dockerfile            # Docker configuration
├── docker-compose.yml    # Docker Compose
├── .env.example          # Environment template
└── package.json          # Dependencies
```

---

## 🎯 Quick Start Commands

```bash
# Development
npm run dev              # Start dev server
npm run build            # Build for production
npm run preview          # Preview production build

# Code Quality
npm run lint             # Run ESLint
npm run type-check       # Check TypeScript types

# Quick Start
./start.ps1              # Windows quick start
./start.sh               # Linux/Mac quick start
```

---

## 🌐 VS Code Integration

### Auto-run on folder open:

1. Open project in VS Code
2. Press `Ctrl+Shift+P` (or `Cmd+Shift+P` on Mac)
3. Type: "Tasks: Run Task"
4. Select: "🚀 Auto Setup & Start"

### Debug in Chrome:

1. Press `F5` or go to Run → Start Debugging
2. Select: "🚀 Launch TRIKOL ACADEMY"
3. Chrome will open with debugger attached

### Recommended Extensions:

The project includes `.vscode/extensions.json` with recommended extensions:
- ESLint
- Prettier
- Tailwind CSS IntelliSense
- React Snippets
- Supabase VS Code Extension

VS Code will prompt you to install these automatically.

---

## 👤 Default Login Credentials

### Admin:
- **Username**: `avisekh_sir`
- **Password**: Set during first login

### Creating Admin User:

1. Run the app
2. Go to login page
3. Use the admin username from `.env`
4. Set your password

---

## 🎨 Theme System

The app includes 11 beautiful theme presets:

1. **Default** - Professional blue
2. **Sunset** - Warm orange gradient
3. **Ocean** - Cool blue tones
4. **Forest** - Natural green
5. **Royal** - Deep purple
6. **Crimson** - Bold red
7. **Amber** - Golden yellow
8. **Emerald** - Vibrant green
9. **Sapphire** - Rich blue
10. **Rose** - Elegant pink
11. **Slate** - Modern gray

Switch themes from Settings → Appearance

---

## 🔒 Security Features

- ✅ Row Level Security (RLS) on all tables
- ✅ Role-based access control (RBAC)
- ✅ Content watermarking
- ✅ Anti-screenshot detection
- ✅ Secure video/PDF viewing
- ✅ Session management
- ✅ Input validation

---

## 📱 Responsive Design

- ✅ Desktop optimized (1920x1080, 1366x768)
- ✅ Laptop friendly (1280x720, 1536x864)
- ✅ Mobile responsive (375x667, 414x896)
- ✅ Tablet compatible
- ✅ Touch-friendly interface

---

## 🐛 Troubleshooting

### Port already in use:
```bash
# Change port in package.json or .env
PORT=3000 npm run dev
```

### Dependencies not installing:
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Supabase connection error:
- Check `.env` file has correct credentials
- Verify Supabase project is active
- Check internet connection

### Chrome not opening automatically:
- Install Google Chrome
- Or manually open: http://localhost:5173

### TypeScript errors:
```bash
# Run type check
npm run type-check

# Most errors are non-critical and won't affect runtime
```

---

## 📚 Documentation

- **Setup Guide**: `SETUP.md`
- **Architecture**: `ARCHITECTURE.md`
- **Mock Test System**: `MOCK_TEST_IMPLEMENTATION.md`
- **All Fixes**: `ALL_FIXES_COMPLETE.md`
- **API Documentation**: See `src/db/api.ts`

---

## 🤝 Support

For issues or questions:
1. Check the troubleshooting section above
2. Review documentation files
3. Check Supabase dashboard for database issues
4. Verify `.env` configuration

---

## 📄 License

This is a personal project for TRIKOL ACADEMY.

---

## 🎉 Features Roadmap

### Completed ✅
- [x] Content management system
- [x] User authentication
- [x] Theme system (11 presets)
- [x] Dark mode
- [x] Mock test foundation
- [x] Calculator widget
- [x] Formula hub
- [x] Current affairs
- [x] Course system
- [x] Zero-setup automation

### In Progress 🚧
- [ ] Complete mock test UI (4 admin + 5 student components)
- [ ] Enhanced calculator with admin controls
- [ ] Bulk question import
- [ ] Test analytics dashboard

### Planned 📋
- [ ] Mobile app (React Native)
- [ ] Offline mode
- [ ] Video streaming optimization
- [ ] Advanced analytics
- [ ] Payment integration
- [ ] Certificate generation

---

## 🚀 Deployment

### Vercel (Recommended):
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Netlify:
```bash
# Install Netlify CLI
npm i -g netlify-cli

# Deploy
netlify deploy --prod
```

### Docker Production:
```bash
# Build production image
docker build -t trikol-academy:prod --target production .

# Run
docker run -p 3000:3000 --env-file .env trikol-academy:prod
```

---

**Made with ❤️ for TRIKOL ACADEMY**

**STUDY STRATEGY SUCCESS**
