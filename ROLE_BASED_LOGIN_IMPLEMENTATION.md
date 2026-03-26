# TRIKUL ACADEMY - Role-Based Login & Chatbot Fixes
## Implementation Documentation

---

## 📋 OVERVIEW

This document explains the changes made to implement:
1. **3-Role Authentication System** (Admin, Co-Admin, Student)
2. **Chatbot Bug Fixes** (Help command with numbered options, input box always visible)
3. **Role-Based Chatbot Visibility** (Only students see chatbot)

---

## 🔐 ROLE-BASED LOGIN SYSTEM

### Three User Roles

```
┌─────────────────────────────────────────────────────────┐
│  ROLE HIERARCHY                                         │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  1️⃣ ADMIN (Full Administrator)                         │
│     - Created internally (hardcoded/seeded)            │
│     - Username + Password login                        │
│     - NO signup option                                 │
│     - Full access to all features                      │
│     - Can create co-admin accounts                     │
│     - Chatbot NOT visible                              │
│                                                         │
│  2️⃣ CO-ADMIN (Limited Administrator)                   │
│     - Created ONLY by Admin                            │
│     - Username + Password login                        │
│     - NO signup option                                 │
│     - Limited admin access                             │
│     - Cannot create other co-admins                    │
│     - Chatbot NOT visible                              │
│                                                         │
│  3️⃣ STUDENT (Learner)                                  │
│     - Self-registration with name only                 │
│     - NO password required                             │
│     - Temporary session-based account                  │
│     - Read-only access to content                      │
│     - Cannot modify admin data                         │
│     - Chatbot IS visible                               │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

## 🗄️ DATABASE CHANGES

### 1. Updated user_role ENUM

**File**: `supabase/migrations/add_co_admin_role_step1.sql`

```sql
-- Added 'co-admin' to the existing enum
ALTER TYPE public.user_role ADD VALUE IF NOT EXISTS 'co-admin';
```

**Before**: `user_role = ('student', 'admin')`
**After**: `user_role = ('student', 'admin', 'co-admin')`

### 2. Updated Security Functions

**File**: `supabase/migrations/add_co_admin_role_step2.sql`

```sql
-- Updated is_admin() to include co-admin
CREATE OR REPLACE FUNCTION is_admin(uid uuid)
RETURNS boolean LANGUAGE sql SECURITY DEFINER AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles p
    WHERE p.id = uid AND p.role IN ('admin'::user_role, 'co-admin'::user_role)
  );
$$;

-- New function to check if user is full admin (not co-admin)
CREATE OR REPLACE FUNCTION is_full_admin(uid uuid)
RETURNS boolean LANGUAGE sql SECURITY DEFINER AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles p
    WHERE p.id = uid AND p.role = 'admin'::user_role
  );
$$;
```

**Why**: Co-admins need access to admin routes but shouldn't be able to create other co-admins.

### 3. Row Level Security (RLS) Policy

```sql
-- Only full admin can create co-admin accounts
CREATE POLICY "Only full admin can create co-admin accounts" ON profiles
  FOR INSERT TO authenticated 
  WITH CHECK (
    (role = 'co-admin'::user_role AND is_full_admin(auth.uid()))
    OR (role = 'student'::user_role)
    OR (role = 'admin'::user_role AND NOT EXISTS (SELECT 1 FROM profiles))
  );
```

**Explanation**:
- Co-admin creation: Only if current user is full admin
- Student creation: Anyone can create (temporary accounts)
- Admin creation: Only if no profiles exist (first user)

---

## 💻 CODE CHANGES

### 1. TypeScript Types

**File**: `src/types/types.ts`

```typescript
// BEFORE
export type UserRole = 'student' | 'admin';

// AFTER
export type UserRole = 'student' | 'admin' | 'co-admin';
```

### 2. Authentication Context

**File**: `src/contexts/AuthContext.tsx`

#### New Functions Added:

**a) signInAsStudent** - Student login with name only
```typescript
const signInAsStudent = async (name: string) => {
  // Generate unique temporary email
  const timestamp = Date.now();
  const randomId = Math.random().toString(36).substring(7);
  const email = `student_${timestamp}_${randomId}@temp.miaoda.com`;
  const password = `temp_${timestamp}_${randomId}`;

  // Create temporary account
  await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        username: name,
        role: 'student',
        is_temporary: true,
      },
    },
  });

  // Immediately sign in
  await supabase.auth.signInWithPassword({ email, password });
};
```

**Why**: Students don't need passwords. We create temporary accounts automatically.

**b) createCoAdmin** - Admin creates co-admin
```typescript
const createCoAdmin = async (username: string, password: string) => {
  // Only full admin can create co-admin
  if (profile?.role !== 'admin') {
    throw new Error('Only admin can create co-admin accounts');
  }

  const email = `${username}@miaoda.com`;
  
  // Create the co-admin account using admin API
  await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: {
      username,
      role: 'co-admin',
    },
  });
};
```

**Why**: Co-admins can only be created by full admins, not through signup.

#### Removed Functions:
- `signUpWithUsername` - No longer needed (students use signInAsStudent, admins/co-admins created internally)

### 3. Route Guard

**File**: `src/components/common/RouteGuard.tsx`

```typescript
// BEFORE
if (profile.role === 'admin' && isStudentRoute) {
  navigate('/admin', { replace: true });
}

// AFTER
if ((profile.role === 'admin' || profile.role === 'co-admin') && isStudentRoute) {
  navigate('/admin', { replace: true });
}
```

**Why**: Both admin and co-admin should access admin routes, not student routes.

### 4. Login Page - Complete Redesign

**File**: `src/pages/LoginPage.tsx`

#### New UI Structure:

```
Login Page
├─ 3 Tabs (Student, Admin, Co-Admin)
│
├─ Student Tab
│  └─ Name input only (no password)
│
├─ Admin Tab
│  ├─ Username input
│  ├─ Password input
│  └─ Note: "Admin accounts are created internally"
│
└─ Co-Admin Tab
   ├─ Username input
   ├─ Password input
   └─ Note: "Created by admin. Contact admin for credentials"
```

#### Key Features:

1. **Tab-based interface** using shadcn/ui Tabs component
2. **Role-specific forms**:
   - Student: Name only
   - Admin/Co-admin: Username + Password
3. **Clear messaging**: No signup confusion
4. **Auto-redirect**: Based on role after login

#### Code Highlights:

```typescript
const [selectedRole, setSelectedRole] = useState<LoginRole>('student');

// Student login
const handleStudentLogin = async (e: React.FormEvent) => {
  const { error } = await signInAsStudent(studentName.trim());
  // Auto-redirect handled by useEffect
};

// Admin/Co-admin login
const handleAdminLogin = async (e: React.FormEvent) => {
  const { error } = await signInWithUsername(username, password);
  // Auto-redirect handled by useEffect
};

// Redirect based on role
useEffect(() => {
  if (profile) {
    const targetPath = from || 
      ((profile.role === 'admin' || profile.role === 'co-admin') ? '/admin' : '/student');
    navigate(targetPath, { replace: true });
  }
}, [profile, from, navigate]);
```

---

## 🤖 CHATBOT FIXES

### Issue 1: Input Box Disappearing (FIXED)

**Problem**: After typing "help", the input box would disappear.

**Root Cause**: Incorrect flex layout causing the input area to be pushed out of view.

**Solution**:
```typescript
// BEFORE (incorrect)
<CardContent className="p-0">
  <ScrollArea className="flex-1 p-4">
    {/* messages */}
  </ScrollArea>
  <div className="p-4 border-t">
    {/* input - would get pushed out */}
  </div>
</CardContent>

// AFTER (correct)
<CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
  <ScrollArea className="flex-1 p-4">
    {/* messages */}
  </ScrollArea>
  <div className="p-4 border-t shrink-0 bg-background">
    {/* input - always visible */}
  </div>
</CardContent>
```

**Key Changes**:
- Added `flex flex-col` to CardContent
- Added `shrink-0` to input container (prevents shrinking)
- Added `overflow-hidden` to prevent layout issues

### Issue 2: Help Command with Numbered Options (IMPLEMENTED)

**Requirement**: When user types "help", show numbered options and wait for number input.

**Implementation**:

```typescript
type ConversationState = 'idle' | 'awaiting_problem_number';
const [conversationState, setConversationState] = useState<ConversationState>('idle');

const handleSend = () => {
  const lowerInput = input.toLowerCase().trim();
  
  // Check if we're awaiting a problem number
  if (conversationState === 'awaiting_problem_number') {
    const problemNum = lowerInput;
    if (problemNum === '1') {
      botResponse = chatbotResponses[language].problem_1;
    } else if (problemNum === '2') {
      botResponse = chatbotResponses[language].problem_2;
    } else if (problemNum === '3') {
      botResponse = chatbotResponses[language].problem_3;
    } else if (problemNum === '4') {
      botResponse = chatbotResponses[language].problem_4;
    }
    setConversationState('idle');
  } else {
    // Normal command processing
    if (lowerInput.includes('help')) {
      botResponse = chatbotResponses[language].help;
      setConversationState('awaiting_problem_number');
    }
  }
};
```

**New Responses Added**:

```typescript
'help': 'Please choose the problem number:\n1. Study plan issue\n2. Login issue\n3. App not working\n4. Other',

'problem_1': 'Study Plan Issue:\n\n✓ Go to Dashboard\n✓ Check subjects...',
'problem_2': 'Login Issue:\n\n✓ Enter your name correctly...',
'problem_3': 'App Not Working:\n\n✓ Check internet connection...',
'problem_4': 'Other Issues:\n\nPlease describe your problem...',
```

**User Flow**:
1. User types "help"
2. Bot shows numbered options (1-4)
3. State changes to `awaiting_problem_number`
4. User types a number (1, 2, 3, or 4)
5. Bot provides specific solution
6. State resets to `idle`

### Issue 3: Role-Based Visibility (IMPLEMENTED)

**Requirement**: Chatbot should ONLY be visible to students.

**Implementation**:

```typescript
export function Chatbot() {
  const { profile } = useAuth();
  
  // IMPORTANT: Only show chatbot for students
  if (!profile || profile.role !== 'student') {
    return null;
  }
  
  // Rest of chatbot code...
}
```

**Result**:
- ✅ Students: See chatbot icon and can interact
- ❌ Admin: No chatbot icon
- ❌ Co-admin: No chatbot icon

---

## 🧪 TESTING GUIDE

### Test 1: Admin Login

```
1. Open login page
2. Click "Admin" tab
3. Enter username: admin
4. Enter password: admin123
5. Click "Sign In as Admin"
6. ✅ Should redirect to /admin
7. ✅ Should NOT see chatbot icon
```

### Test 2: Co-Admin Creation (by Admin)

```
1. Login as admin
2. Navigate to Users Management
3. Click "Create Co-Admin" button
4. Enter username: coadmin1
5. Enter password: coadmin123
6. Click "Create"
7. ✅ Co-admin account created
8. Logout
9. Login with coadmin1/coadmin123
10. ✅ Should redirect to /admin
11. ✅ Should NOT see chatbot icon
```

### Test 3: Student Login

```
1. Open login page
2. "Student" tab should be selected by default
3. Enter name: John Doe
4. Click "Start Learning"
5. ✅ Should redirect to /student
6. ✅ Should see chatbot icon (bottom-right)
```

### Test 4: Chatbot Help Command

```
1. Login as student
2. Click chatbot icon
3. Type "help"
4. Press Enter
5. ✅ Should see numbered options (1-4)
6. ✅ Input box should still be visible
7. Type "1"
8. Press Enter
9. ✅ Should see "Study Plan Issue" solution
10. ✅ Input box should still be visible
```

### Test 5: Role-Based Access Control

```
Test 5a: Student cannot access admin routes
1. Login as student
2. Manually type in browser: /admin
3. ✅ Should auto-redirect to /student

Test 5b: Admin cannot access student routes
1. Login as admin
2. Manually type in browser: /student
3. ✅ Should auto-redirect to /admin

Test 5c: Co-admin cannot access student routes
1. Login as co-admin
2. Manually type in browser: /student
3. ✅ Should auto-redirect to /admin
```

---

## 📝 ASSUMPTIONS & DESIGN DECISIONS

### 1. Student Account Model

**Decision**: Students use temporary, session-based accounts.

**Reasoning**:
- No password required (easier for students)
- Unique email generated automatically
- Account exists only for the session
- No permanent storage of student credentials

**Implementation**: 
```
Email format: student_{timestamp}_{randomId}@temp.miaoda.com
Password: temp_{timestamp}_{randomId}
```

### 2. Admin/Co-Admin Creation

**Decision**: Admin and co-admin accounts are NOT created through signup.

**Reasoning**:
- Security: Prevents unauthorized admin creation
- Control: Only existing admin can create co-admins
- First user becomes admin automatically (existing logic)

**Implementation**:
- Admin: First user OR manually created in database
- Co-admin: Created by admin through admin panel

### 3. Chatbot Visibility

**Decision**: Chatbot is ONLY visible to students.

**Reasoning**:
- Students need help navigating the platform
- Admins don't need chatbot (they manage the system)
- Co-admins don't need chatbot (they have admin knowledge)

**Implementation**: Early return `null` if user is not a student.

### 4. Co-Admin Permissions

**Decision**: Co-admins have same route access as admin but cannot create other co-admins.

**Reasoning**:
- Simplified implementation (both use /admin routes)
- Future: Can add granular permissions per feature
- Database function `is_full_admin()` distinguishes between admin and co-admin

**Current State**: Co-admin has full admin panel access.
**Future Enhancement**: Add feature-level permissions (e.g., co-admin can manage content but not users).

---

## 🔧 FILES MODIFIED

### Database Migrations
1. `supabase/migrations/add_co_admin_role_step1.sql` - Added co-admin to enum
2. `supabase/migrations/add_co_admin_role_step2.sql` - Updated functions and policies

### TypeScript Files
1. `src/types/types.ts` - Updated UserRole type
2. `src/contexts/AuthContext.tsx` - Added signInAsStudent, createCoAdmin
3. `src/components/common/RouteGuard.tsx` - Updated role checks
4. `src/pages/LoginPage.tsx` - Complete redesign with 3 tabs
5. `src/components/common/Chatbot.tsx` - Fixed input box, added help flow, role-based visibility

### Files Deleted
1. `src/pages/LoginPageOld.tsx` - Removed old login page

---

## ✅ VERIFICATION CHECKLIST

### Authentication
- [x] Admin login with username/password works
- [x] Co-admin login with username/password works
- [x] Student login with name only works
- [x] No signup option for admin/co-admin
- [x] Student signup is automatic (no manual signup)

### Role-Based Access
- [x] Admin redirects to /admin
- [x] Co-admin redirects to /admin
- [x] Student redirects to /student
- [x] Students cannot access /admin routes
- [x] Admin/Co-admin cannot access /student routes

### Chatbot
- [x] Chatbot visible to students only
- [x] Chatbot NOT visible to admin
- [x] Chatbot NOT visible to co-admin
- [x] "help" command shows numbered options
- [x] Input box always visible (never disappears)
- [x] Number selection (1-4) provides specific solutions
- [x] Conversation state management works correctly

### Database
- [x] user_role enum includes 'co-admin'
- [x] is_admin() function includes co-admin
- [x] is_full_admin() function distinguishes admin from co-admin
- [x] RLS policies prevent unauthorized co-admin creation

---

## 🚀 DEPLOYMENT NOTES

### Environment Variables
No new environment variables required.

### Database Migrations
Run migrations in order:
1. `add_co_admin_role_step1.sql`
2. `add_co_admin_role_step2.sql`

### First Admin Setup
The first user to sign up becomes admin automatically (existing logic preserved).

Alternatively, manually create admin in database:
```sql
-- Create admin user in Supabase Auth
-- Then update profile
UPDATE profiles 
SET role = 'admin' 
WHERE username = 'your_admin_username';
```

### Creating First Co-Admin
After admin is set up:
1. Login as admin
2. Use admin panel to create co-admin account
3. Provide username and password to co-admin user

---

## 🐛 KNOWN LIMITATIONS

### 1. Student Account Persistence
**Issue**: Student accounts are temporary and session-based.
**Impact**: If student logs out, they lose their progress/bookmarks.
**Future Fix**: Add option for students to create permanent accounts with password.

### 2. Co-Admin Permissions
**Issue**: Co-admins have full admin access (same as admin).
**Impact**: Cannot restrict specific features for co-admins.
**Future Fix**: Implement granular permission system (e.g., can_manage_content, can_manage_users).

### 3. Chatbot Conversation State
**Issue**: Conversation state resets on page refresh.
**Impact**: If user refreshes during "awaiting_problem_number" state, they need to type "help" again.
**Future Fix**: Store conversation state in localStorage.

---

## 📚 SUMMARY

### What Was Changed

1. **Database**: Added 'co-admin' role to user_role enum
2. **Authentication**: Implemented 3 different login methods (admin, co-admin, student)
3. **Login Page**: Complete redesign with tab-based interface
4. **Route Guard**: Updated to handle co-admin role
5. **Chatbot**: Fixed input box bug, added help command flow, role-based visibility

### What Was NOT Changed

1. **Admin Panel Features**: All existing admin features work the same
2. **Student Panel Features**: All existing student features work the same
3. **Content Management**: No changes to how content is managed
4. **Database Schema**: Only added co-admin role, no other schema changes

### Why These Changes Were Made

1. **Security**: Prevent unauthorized admin/co-admin creation
2. **Usability**: Students don't need passwords (easier onboarding)
3. **Flexibility**: Co-admins provide delegation without full admin power
4. **Bug Fixes**: Chatbot input box always visible, help command works correctly

---

**© 2026 TRIKUL ACADEMY - All Rights Reserved**
