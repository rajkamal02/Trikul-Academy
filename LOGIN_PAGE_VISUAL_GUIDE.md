# TRIKUL ACADEMY - New Login Page Visual Guide

## 🎨 Login Page Layout

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│                    🎓 TRIKUL ACADEMY                        │
│                  Study Strategy Success                     │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                                                     │   │
│  │  ┌──────────┬──────────┬──────────┐                │   │
│  │  │ STUDENT  │  ADMIN   │ CO-ADMIN │  ← 3 Tabs      │   │
│  │  └──────────┴──────────┴──────────┘                │   │
│  │                                                     │   │
│  │  ┌─────────────────────────────────────────────┐   │   │
│  │  │                                             │   │   │
│  │  │  [Tab Content Changes Based on Selection]  │   │   │
│  │  │                                             │   │   │
│  │  └─────────────────────────────────────────────┘   │   │
│  │                                                     │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 📱 Tab 1: STUDENT (Default)

```
┌─────────────────────────────────────────────────────────────┐
│  ┌──────────┬──────────┬──────────┐                        │
│  │ STUDENT  │  ADMIN   │ CO-ADMIN │                        │
│  └──────────┴──────────┴──────────┘                        │
│                                                             │
│  Your Name                                                  │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ Enter your name                                     │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ℹ️ No password required. Just enter your name to start    │
│     learning.                                               │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              [Start Learning]                       │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
└─────────────────────────────────────────────────────────────┘

Features:
✅ Name input only (no password)
✅ Simple one-click login
✅ Automatic temporary account creation
✅ Redirects to /student dashboard
✅ Chatbot will be visible
```

---

## 🛡️ Tab 2: ADMIN

```
┌─────────────────────────────────────────────────────────────┐
│  ┌──────────┬──────────┬──────────┐                        │
│  │  STUDENT │  ADMIN   │ CO-ADMIN │                        │
│  └──────────┴──────────┴──────────┘                        │
│                                                             │
│  Username                                                   │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ Enter admin username                                │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  Password                                                   │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ ••••••••                                            │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ℹ️ Admin accounts are created internally. No signup       │
│     available.                                              │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │            [Sign In as Admin]                       │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
└─────────────────────────────────────────────────────────────┘

Features:
✅ Username + Password required
✅ No signup option (security)
✅ Redirects to /admin dashboard
✅ Chatbot NOT visible
✅ Full admin access
```

---

## 🛡️ Tab 3: CO-ADMIN

```
┌─────────────────────────────────────────────────────────────┐
│  ┌──────────┬──────────┬──────────┐                        │
│  │  STUDENT │  ADMIN   │ CO-ADMIN │                        │
│  └──────────┴──────────┴──────────┘                        │
│                                                             │
│  Username                                                   │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ Enter co-admin username                             │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  Password                                                   │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ ••••••••                                            │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ℹ️ Co-admin accounts are created by admin. Contact admin  │
│     for credentials.                                        │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │          [Sign In as Co-Admin]                      │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
└─────────────────────────────────────────────────────────────┘

Features:
✅ Username + Password required
✅ No signup option (created by admin)
✅ Redirects to /admin dashboard
✅ Chatbot NOT visible
✅ Limited admin access
```

---

## 🔄 Login Flow Diagram

```
                    ┌─────────────────┐
                    │   LOGIN PAGE    │
                    └────────┬────────┘
                             │
              ┌──────────────┼──────────────┐
              │              │              │
              ▼              ▼              ▼
       ┌──────────┐   ┌──────────┐   ┌──────────┐
       │ STUDENT  │   │  ADMIN   │   │ CO-ADMIN │
       │   TAB    │   │   TAB    │   │   TAB    │
       └────┬─────┘   └────┬─────┘   └────┬─────┘
            │              │              │
            │              │              │
       Enter Name    Enter Username  Enter Username
            │         Enter Password  Enter Password
            │              │              │
            ▼              ▼              ▼
    ┌───────────────┐ ┌───────────────┐ ┌───────────────┐
    │ signInAsStudent│ │signInWithUsername│ │signInWithUsername│
    └───────┬───────┘ └───────┬───────┘ └───────┬───────┘
            │              │              │
            │              │              │
            ▼              ▼              ▼
    ┌───────────────┐ ┌───────────────┐ ┌───────────────┐
    │ Create Temp   │ │ Authenticate  │ │ Authenticate  │
    │   Account     │ │  with Supabase│ │  with Supabase│
    └───────┬───────┘ └───────┬───────┘ └───────┬───────┘
            │              │              │
            │              │              │
            ▼              ▼              ▼
    ┌───────────────┐ ┌───────────────┐ ┌───────────────┐
    │ Get Profile   │ │ Get Profile   │ │ Get Profile   │
    │ role='student'│ │ role='admin'  │ │role='co-admin'│
    └───────┬───────┘ └───────┬───────┘ └───────┬───────┘
            │              │              │
            │              │              │
            ▼              ▼              ▼
    ┌───────────────┐ ┌───────────────┐ ┌───────────────┐
    │   Redirect    │ │   Redirect    │ │   Redirect    │
    │  to /student  │ │   to /admin   │ │   to /admin   │
    └───────────────┘ └───────────────┘ └───────────────┘
            │              │              │
            ▼              ▼              ▼
    ┌───────────────┐ ┌───────────────┐ ┌───────────────┐
    │   STUDENT     │ │     ADMIN     │ │   CO-ADMIN    │
    │  DASHBOARD    │ │   DASHBOARD   │ │   DASHBOARD   │
    │               │ │               │ │               │
    │ ✅ Chatbot    │ │ ❌ No Chatbot │ │ ❌ No Chatbot │
    └───────────────┘ └───────────────┘ └───────────────┘
```

---

## 🤖 Chatbot Visibility

```
┌─────────────────────────────────────────────────────────────┐
│                    CHATBOT VISIBILITY                       │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  STUDENT Dashboard                                          │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                                                     │   │
│  │  [Dashboard Content]                                │   │
│  │                                                     │   │
│  │                                                     │   │
│  │                                          ┌────┐     │   │
│  │                                          │ 💬 │ ← Chatbot
│  │                                          └────┘     │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  ADMIN Dashboard                                            │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                                                     │   │
│  │  [Dashboard Content]                                │   │
│  │                                                     │   │
│  │                                                     │   │
│  │                                                     │   │
│  │                                          (No Icon)  │   │
│  │                                                     │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  CO-ADMIN Dashboard                                         │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                                                     │   │
│  │  [Dashboard Content]                                │   │
│  │                                                     │   │
│  │                                                     │   │
│  │                                                     │   │
│  │                                          (No Icon)  │   │
│  │                                                     │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 💬 Chatbot Help Command Flow

```
User: "help"
  │
  ▼
Bot: "Please choose the problem number:
      1. Study plan issue
      2. Login issue
      3. App not working
      4. Other"
  │
  │ [Input box ALWAYS visible]
  │
  ▼
User: "1"
  │
  ▼
Bot: "Study Plan Issue:

      ✓ Go to Dashboard
      ✓ Check subjects in 'Browse Content'
      ✓ Select topics you like
      ✓ Create a regular schedule

      If problem persists, ask in 'Ask Doubt' section."
  │
  │ [Input box ALWAYS visible]
  │
  ▼
User: Can type next command...
```

### Chatbot Window Structure

```
┌─────────────────────────────────────────────────────────┐
│  🤖 Help Bot                    🌐 🔄 ✕                 │ ← Header (fixed)
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌─────────────────────────────────────────────────┐   │
│  │ Bot: Hello! How can I help?                     │   │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
│                      ┌─────────────────────────────┐   │
│                      │ User: help                  │   │
│                      └─────────────────────────────┘   │
│                                                         │
│  ┌─────────────────────────────────────────────────┐   │
│  │ Bot: Please choose the problem number:          │   │ ← Scrollable
│  │      1. Study plan issue                        │   │   Area
│  │      2. Login issue                             │   │
│  │      3. App not working                         │   │
│  │      4. Other                                   │   │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
│                      ┌─────────────────────────────┐   │
│                      │ User: 1                     │   │
│                      └─────────────────────────────┘   │
│                                                         │
│  ┌─────────────────────────────────────────────────┐   │
│  │ Bot: Study Plan Issue:                          │   │
│  │      ✓ Go to Dashboard...                       │   │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
├─────────────────────────────────────────────────────────┤
│  ┌───────────────────────────────────────────┬─────┐   │
│  │ Ask your question...                      │ 📤  │   │ ← Input (fixed)
│  └───────────────────────────────────────────┴─────┘   │
│  Enter number (1-4)                                     │
└─────────────────────────────────────────────────────────┘
```

**Key Fix**: Input area has `shrink-0` class, preventing it from being pushed out of view.

---

## 🎯 Quick Reference

### Login Credentials Format

| Role      | Username Format | Password | Example                    |
|-----------|----------------|----------|----------------------------|
| Student   | Any name       | None     | "John Doe"                 |
| Admin     | username       | Required | admin / admin123           |
| Co-Admin  | username       | Required | coadmin1 / coadmin123      |

### Email Format (Internal)

| Role      | Email Format                                    |
|-----------|-------------------------------------------------|
| Student   | `student_{timestamp}_{randomId}@temp.miaoda.com`|
| Admin     | `{username}@miaoda.com`                         |
| Co-Admin  | `{username}@miaoda.com`                         |

### Route Access

| Role      | Can Access | Cannot Access | Redirects To |
|-----------|-----------|---------------|--------------|
| Student   | /student  | /admin        | /student     |
| Admin     | /admin    | /student      | /admin       |
| Co-Admin  | /admin    | /student      | /admin       |

### Chatbot Access

| Role      | Chatbot Visible | Reason                          |
|-----------|----------------|---------------------------------|
| Student   | ✅ Yes         | Needs help navigating platform  |
| Admin     | ❌ No          | Manages system, doesn't need help|
| Co-Admin  | ❌ No          | Has admin knowledge             |

---

## 📸 Visual Comparison

### Before (2 Roles)

```
Login Page:
┌─────────────────────┐
│  Sign In / Sign Up  │ ← Confusing
└─────────────────────┘
       │
       ▼
  Username + Password
       │
       ▼
  Admin or Student? (unclear)
```

### After (3 Roles)

```
Login Page:
┌─────────────────────────────────┐
│ [Student] [Admin] [Co-Admin]    │ ← Clear tabs
└─────────────────────────────────┘
       │
       ├─ Student: Name only
       ├─ Admin: Username + Password
       └─ Co-Admin: Username + Password
```

---

**© 2026 TRIKUL ACADEMY - All Rights Reserved**
