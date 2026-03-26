# TRIKOL ACADEMY - Setup Guide

## 🚀 Quick Start (One Command Setup)

### Prerequisites
- Node.js 18+ installed
- Supabase account (free tier works)

### Installation

```bash
# Clone and setup
npm run setup
```

This will:
1. Install all dependencies
2. Copy environment template
3. Guide you through Supabase configuration
4. Run database migrations
5. Start development server

### Manual Setup (if needed)

```bash
# 1. Install dependencies
npm install

# 2. Copy environment file
cp .env.example .env

# 3. Configure Supabase credentials in .env
# VITE_SUPABASE_URL=your_supabase_url
# VITE_SUPABASE_ANON_KEY=your_anon_key

# 4. Run database migrations
npm run db:migrate

# 5. Start development server
npm run dev
```

## 📁 Project Structure

```
src/
├── auth/                    # Authentication logic
│   ├── AuthProvider.tsx     # Auth context
│   ├── MobileLogin.tsx      # Student mobile login
│   ├── AdminLogin.tsx       # Admin secure login
│   └── StudentProfileForm.tsx # First-time profile collection
├── admin/                   # Admin-only features
│   ├── Dashboard.tsx
│   ├── StudentManagement.tsx
│   ├── FeaturePermissions.tsx
│   └── Settings.tsx
├── student/                 # Student features
│   ├── Dashboard.tsx
│   ├── Courses.tsx
│   └── Tests.tsx
├── components/              # Reusable components
│   ├── ui/                  # shadcn/ui components
│   ├── common/              # Shared components
│   └── calculator/          # Draggable calculator
├── contexts/                # Global state
│   ├── AuthContext.tsx
│   ├── ThemeContext.tsx
│   └── PermissionsContext.tsx
├── hooks/                   # Custom hooks
├── lib/                     # Utilities
│   ├── supabase.ts
│   ├── permissions.ts
│   └── theme.ts
├── types/                   # TypeScript types
└── db/                      # Database utilities
    ├── migrations/          # SQL migrations
    └── api.ts               # API functions
```

## 🔐 Default Admin Credentials

```
Username: avisekh_sir
Password: (set during first setup)
```

## 🎨 Features

### For Admin
- ✅ Full system access
- ✅ Student management
- ✅ Feature permission control
- ✅ Theme customization
- ✅ Analytics dashboard

### For Students
- ✅ Mobile number login (OTP optional)
- ✅ Profile management
- ✅ Access to enabled features only
- ✅ Draggable calculator (if enabled)
- ✅ Dark/Light mode support

## 🛠️ Development Commands

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run linter
npm run type-check   # TypeScript type checking
npm run db:migrate   # Run database migrations
npm run db:reset     # Reset database (caution!)
```

## 🌙 Dark Mode

Dark mode is fully supported with proper text contrast:
- Light mode: Dark text on light background
- Dark mode: Light text on dark background
- Automatic contrast adjustment for all UI elements

## 📱 Mobile Support

Fully responsive design optimized for:
- Desktop (1920x1080, 1366x768)
- Tablet (768x1024)
- Mobile (375x667, 414x896)

## 🔧 Configuration

### Environment Variables

```env
# Supabase Configuration
VITE_SUPABASE_URL=your_project_url
VITE_SUPABASE_ANON_KEY=your_anon_key

# App Configuration
VITE_APP_NAME=TRIKOL ACADEMY
VITE_ADMIN_USERNAME=avisekh_sir
```

## 📊 Database Schema

### Tables
- `users` - User authentication
- `student_profiles` - Student information
- `feature_permissions` - RBAC permissions
- `settings` - System settings

See `src/db/migrations/` for detailed schema.

## 🐛 Troubleshooting

### Issue: Dark mode text not visible
**Solution**: Clear browser cache and reload. Theme system uses CSS variables.

### Issue: Calculator not draggable
**Solution**: Ensure admin has enabled calculator in settings.

### Issue: Student can't login
**Solution**: Check if mobile number is registered and OTP is valid.

## 📝 License

Private project for TRIKOL ACADEMY internal use only.

## 👨‍💻 Support

For issues or questions, contact the development team.
