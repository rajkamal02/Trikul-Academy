# TRIKOL ACADEMY - Project Architecture

## 📁 Folder Structure

```
trikol-academy/
├── src/
│   ├── components/
│   │   ├── auth/                    # Authentication components
│   │   │   ├── MobileLogin.tsx      # Student mobile login
│   │   │   ├── AdminLogin.tsx       # Admin secure login
│   │   │   └── StudentProfileForm.tsx # First-time profile form
│   │   ├── calculator/              # Calculator components
│   │   │   ├── DraggableCalculator.tsx # Draggable calculator widget
│   │   │   └── ScientificCalculator.tsx # Advanced calculator
│   │   ├── common/                  # Shared components
│   │   │   ├── ContentFilter.tsx    # Global filter component
│   │   │   └── BackButton.tsx       # Navigation helper
│   │   ├── layouts/                 # Layout components
│   │   │   ├── AdminLayout.tsx      # Admin dashboard layout
│   │   │   └── StudentLayout.tsx    # Student dashboard layout
│   │   └── ui/                      # shadcn/ui components
│   ├── contexts/                    # React contexts
│   │   ├── AuthContext.tsx          # Authentication state
│   │   ├── ThemeContext.tsx         # Theme management
│   │   └── PermissionsContext.tsx   # RBAC permissions
│   ├── hooks/                       # Custom React hooks
│   │   ├── useMobileAuth.ts         # Mobile authentication
│   │   ├── usePermissions.ts        # Permission checking
│   │   └── useTheme.ts              # Theme utilities
│   ├── pages/
│   │   ├── admin/                   # Admin-only pages
│   │   │   ├── AdminDashboard.tsx
│   │   │   ├── StudentManagement.tsx
│   │   │   ├── FeaturePermissions.tsx
│   │   │   └── AppearanceSettings.tsx
│   │   └── student/                 # Student pages
│   │       ├── StudentDashboard.tsx
│   │       ├── StudentCourses.tsx
│   │       ├── BrowseContent.tsx
│   │       └── StudentFormulaHub.tsx
│   ├── db/                          # Database layer
│   │   ├── migrations/              # SQL migration files
│   │   │   └── 001_initial_schema.sql
│   │   ├── api.ts                   # API functions
│   │   └── supabase.ts              # Supabase client
│   ├── lib/                         # Utilities
│   │   ├── utils.ts                 # Helper functions
│   │   ├── permissions.ts           # RBAC utilities
│   │   └── theme.ts                 # Theme utilities
│   ├── types/                       # TypeScript types
│   │   └── index.ts                 # Type definitions
│   ├── routes.tsx                   # Route configuration
│   ├── App.tsx                      # Main app component
│   └── main.tsx                     # Entry point
├── scripts/
│   └── setup.js                     # Automated setup script
├── .env.example                     # Environment template
├── SETUP.md                         # Setup documentation
├── ARCHITECTURE.md                  # This file
└── package.json                     # Dependencies

```

## 🏗️ Architecture Principles

### 1. Single Responsibility
- Each component has one clear purpose
- Separation of concerns (UI, logic, data)
- Modular and reusable code

### 2. Clean Code
- Descriptive naming conventions
- Comprehensive comments
- Type safety with TypeScript
- Error handling at all levels

### 3. Scalability
- Modular structure for easy expansion
- Feature-based organization
- Reusable components and hooks
- Centralized state management

### 4. Security
- Row Level Security (RLS) in database
- Role-based access control (RBAC)
- Secure authentication flow
- Input validation and sanitization

## 🔐 Authentication Flow

### Student Login
```
1. Enter mobile number
2. (Optional) Receive and verify OTP
3. Check if user exists
   - Yes: Check profile completion
     - Complete: Redirect to dashboard
     - Incomplete: Show profile form
   - No: Create new user → Show profile form
4. Save session in localStorage
5. Redirect to appropriate page
```

### Admin Login
```
1. Enter username and password
2. Verify credentials (Supabase Auth)
3. Check role = 'admin'
4. Save session
5. Redirect to admin dashboard
```

## 🎨 Theme System

### Dark Mode Implementation
```css
/* Light Mode (default) */
:root {
  --foreground: dark color;  /* Dark text */
  --background: light color; /* Light background */
}

/* Dark Mode */
.dark {
  --foreground: light color; /* Light text */
  --background: dark color;  /* Dark background */
}
```

### Theme Variables
- All colors use HSL format
- CSS variables for dynamic theming
- Automatic contrast adjustment
- Persistent theme preference

## 🔒 RBAC (Role-Based Access Control)

### Permission Structure
```typescript
interface FeaturePermission {
  feature_key: string;
  feature_name: string;
  is_enabled_for_students: boolean;
}
```

### Permission Check
```typescript
// In component
const { hasPermission } = usePermissions();

if (hasPermission('calculator')) {
  // Show calculator
}
```

### Admin Control
- Admin can enable/disable features
- Changes apply immediately
- No code deployment needed

## 📊 Database Schema

### Core Tables
1. **users** - Authentication and roles
2. **student_profiles** - Extended student info
3. **feature_permissions** - RBAC configuration
4. **system_settings** - Global settings

### Relationships
```
users (1) ──── (1) student_profiles
users (many) ──── (many) feature_permissions
```

## 🚀 Performance Optimization

### Code Splitting
- Route-based code splitting
- Lazy loading for heavy components
- Dynamic imports for features

### Caching
- localStorage for user preferences
- React Query for API caching
- Memoization for expensive computations

### Bundle Size
- Tree shaking enabled
- Minimal dependencies
- Optimized builds

## 🧪 Testing Strategy

### Unit Tests
- Component testing
- Hook testing
- Utility function testing

### Integration Tests
- Authentication flow
- Permission system
- API interactions

### E2E Tests
- User journeys
- Critical paths
- Cross-browser testing

## 📝 Code Standards

### Naming Conventions
- Components: PascalCase (e.g., `MobileLogin`)
- Functions: camelCase (e.g., `handleSubmit`)
- Constants: UPPER_SNAKE_CASE (e.g., `API_URL`)
- Files: Match component name

### File Organization
```
ComponentName/
├── ComponentName.tsx      # Main component
├── ComponentName.test.tsx # Tests
├── ComponentName.types.ts # Types
└── index.ts               # Exports
```

### Comments
```typescript
/**
 * Component description
 * 
 * @param {Props} props - Component props
 * @returns {JSX.Element} Rendered component
 */
```

## 🔄 State Management

### Local State
- useState for component state
- useReducer for complex state

### Global State
- Context API for auth, theme, permissions
- No external state library needed

### Server State
- Supabase for data fetching
- Real-time subscriptions

## 🛠️ Development Workflow

### 1. Setup
```bash
npm run setup
```

### 2. Development
```bash
npm run dev
```

### 3. Type Check
```bash
npm run type-check
```

### 4. Lint
```bash
npm run lint
```

### 5. Build
```bash
npm run build
```

## 📦 Deployment

### Build Process
1. Run type check
2. Run linter
3. Build production bundle
4. Deploy to hosting

### Environment Variables
- Set in hosting platform
- Never commit .env file
- Use .env.example as template

## 🐛 Debugging

### Common Issues

**Issue**: Dark mode text not visible
**Solution**: Check CSS variables, clear cache

**Issue**: Calculator not showing
**Solution**: Check feature_permissions table

**Issue**: Login fails
**Solution**: Verify Supabase credentials

### Debug Tools
- React DevTools
- Supabase Dashboard
- Browser Console
- Network Tab

## 📚 Resources

### Documentation
- [React](https://react.dev)
- [TypeScript](https://www.typescriptlang.org)
- [Tailwind CSS](https://tailwindcss.com)
- [Supabase](https://supabase.com/docs)
- [shadcn/ui](https://ui.shadcn.com)

### Support
- Check SETUP.md for installation
- Review code comments
- Contact development team

---

**Last Updated**: 2026-01-19
**Version**: 1.0.0
**Maintainer**: TRIKOL ACADEMY Development Team
