# Secure PDF Viewer - Visual Guide

## 🎨 User Interface Changes

### Before vs After

#### BEFORE ❌
```
┌─────────────────────────────────────────┐
│  Topic: Mathematics Chapter 1           │
├─────────────────────────────────────────┤
│  [Videos] [PDFs] [Tests]                │
├─────────────────────────────────────────┤
│                                         │
│  ⚠️ Unable to load PDF.                 │
│     Please try again later.             │
│                                         │
│  (No retry button)                      │
│  (No clear reason)                      │
│                                         │
└─────────────────────────────────────────┘
```

#### AFTER ✅
```
┌─────────────────────────────────────────┐
│  Topic: Mathematics Chapter 1           │
├─────────────────────────────────────────┤
│  [Videos] [PDFs] [Tests]                │
├─────────────────────────────────────────┤
│  ⚠️ This PDF is protected. Downloading, │
│     sharing, or screen recording is     │
│     strictly prohibited.                │
├─────────────────────────────────────────┤
│  ┌───────────────────────────────────┐  │
│  │                                   │  │
│  │   [PDF Content Displayed Here]    │  │
│  │                                   │  │
│  │   • Can scroll                    │  │
│  │   • Cannot download               │  │
│  │   • Cannot print                  │  │
│  │   • Cannot copy                   │  │
│  │                                   │  │
│  │   [Watermark: User Name/Email]    │  │
│  │                                   │  │
│  └───────────────────────────────────┘  │
│                                         │
│         [Back to Content]               │
└─────────────────────────────────────────┘
```

## 🔐 Access Control Flow

### Enrolled Student ✅
```
Student Login
    ↓
Navigate to Topic
    ↓
Click "PDFs" Tab
    ↓
┌─────────────────────────┐
│ Loading secure PDF...   │
│ Verifying access...     │
└─────────────────────────┘
    ↓
Check Enrollment ✅
    ↓
┌─────────────────────────┐
│ ⚠️ Warning Banner       │
├─────────────────────────┤
│ [PDF Viewer]            │
│ • Inline display        │
│ • All protections ON    │
│ • Watermark visible     │
└─────────────────────────┘
```

### Non-Enrolled Student ❌
```
Student Login
    ↓
Navigate to Topic
    ↓
Click "PDFs" Tab
    ↓
┌─────────────────────────┐
│ Loading secure PDF...   │
│ Verifying access...     │
└─────────────────────────┘
    ↓
Check Enrollment ❌
    ↓
┌─────────────────────────┐
│ ❌ Access Denied        │
│                         │
│ You need to be enrolled │
│ in a course to access   │
│ this content.           │
│                         │
│ [Try Again]             │
└─────────────────────────┘
```

### Admin/Co-Admin ✅
```
Admin Login
    ↓
Navigate to Topic
    ↓
Click "PDFs" Tab
    ↓
┌─────────────────────────┐
│ Loading secure PDF...   │
└─────────────────────────┘
    ↓
Skip Enrollment Check ✅
    ↓
┌─────────────────────────┐
│ ⚠️ Warning Banner       │
├─────────────────────────┤
│ [PDF Viewer]            │
│ • Full access           │
│ • All protections ON    │
└─────────────────────────┘
```

## 🛡️ Security Layers

### Layer 1: Database (RLS Policies)
```
┌──────────────────────────────────────┐
│  Storage Policy: "Enrolled users     │
│  can view PDFs"                      │
│                                      │
│  ✓ Check user authentication         │
│  ✓ Check user role                   │
│  ✓ Check enrollment status           │
│  ✓ Check is_active = true            │
└──────────────────────────────────────┘
```

### Layer 2: Application (API Functions)
```
┌──────────────────────────────────────┐
│  checkUserPDFAccess(userId)          │
│                                      │
│  ✓ Verify user exists                │
│  ✓ Check role (admin/co-admin/student)│
│  ✓ Query course_enrollments          │
│  ✓ Return access decision            │
└──────────────────────────────────────┘
```

### Layer 3: Client (Event Listeners)
```
┌──────────────────────────────────────┐
│  SecurePDFViewer Component           │
│                                      │
│  ✓ Disable right-click               │
│  ✓ Disable text selection            │
│  ✓ Disable copy/paste                │
│  ✓ Disable print (Ctrl+P)            │
│  ✓ Disable save (Ctrl+S)             │
│  ✓ Disable view source (Ctrl+U)      │
│  ✓ Disable PrintScreen               │
│  ✓ Add watermark overlay             │
└──────────────────────────────────────┘
```

## 📱 Responsive Design

### Desktop View (≥1280px)
```
┌────────────────────────────────────────────────┐
│  ⚠️ This PDF is protected. Downloading,        │
│     sharing, or screen recording is strictly   │
│     prohibited.                                │
├────────────────────────────────────────────────┤
│  ┌──────────────────────────────────────────┐  │
│  │                                          │  │
│  │                                          │  │
│  │         PDF Content (800px height)       │  │
│  │                                          │  │
│  │                                          │  │
│  │         [Watermark Overlay]              │  │
│  │                                          │  │
│  └──────────────────────────────────────────┘  │
│                                                │
│              [Back to Content]                 │
└────────────────────────────────────────────────┘
```

### Mobile View (<1280px)
```
┌──────────────────────────┐
│  ⚠️ This PDF is          │
│     protected...         │
├──────────────────────────┤
│  ┌────────────────────┐  │
│  │                    │  │
│  │  PDF Content       │  │
│  │  (600px height)    │  │
│  │                    │  │
│  │  [Watermark]       │  │
│  │                    │  │
│  └────────────────────┘  │
│                          │
│   [Back to Content]      │
└──────────────────────────┘
```

## 🎯 Key Features Visualization

### Warning Banner (Sticky)
```
┌────────────────────────────────────────┐
│  🛡️ ⚠️ This PDF is protected.         │  ← Sticky (stays on scroll)
│     Downloading, sharing, or screen    │  ← Red border
│     recording is strictly prohibited.  │  ← Prominent background
└────────────────────────────────────────┘
         ↓ Scrolls with page
┌────────────────────────────────────────┐
│  [PDF Content]                         │
│  [PDF Content]                         │
│  [PDF Content]                         │
└────────────────────────────────────────┘
```

### Loading States
```
State 1: Initial Load
┌────────────────────────────┐
│  ⏳ Loading secure PDF...  │
│     Verifying access       │
│     permissions...         │
└────────────────────────────┘

State 2: Success
┌────────────────────────────┐
│  ⚠️ Warning Banner         │
├────────────────────────────┤
│  [PDF Viewer]              │
└────────────────────────────┘

State 3: Error
┌────────────────────────────┐
│  ❌ Access Denied          │
│                            │
│  [Error Message]           │
│                            │
│  [🔄 Try Again]            │
└────────────────────────────┘
```

### Watermark Overlay
```
┌────────────────────────────────────────┐
│  PDF Content                           │
│                                        │
│         ╔════════════════════╗         │
│         ║  John Doe          ║         │
│         ║  john@example.com  ║         │
│         ║  2026-01-27        ║         │
│         ╚════════════════════╝         │
│                                        │
│  More PDF Content                      │
└────────────────────────────────────────┘
```

## 🔄 Error Handling Flow

### Scenario: Network Error
```
User clicks PDF
    ↓
Loading...
    ↓
Network Error ❌
    ↓
┌────────────────────────────┐
│  ❌ Content is temporarily │
│     unavailable.           │
│                            │
│  Please contact support.   │
│                            │
│  [🔄 Try Again]            │
└────────────────────────────┘
    ↓
User clicks "Try Again"
    ↓
Retry loading...
```

### Scenario: Access Denied
```
User clicks PDF
    ↓
Loading...
    ↓
Check Enrollment ❌
    ↓
┌────────────────────────────┐
│  ❌ Access Denied          │
│                            │
│  You need to be enrolled   │
│  in a course to access     │
│  this content.             │
│                            │
│  Please contact your       │
│  administrator.            │
│                            │
│  [🔄 Try Again]            │
└────────────────────────────┘
```

## 🎓 User Journey Map

### Happy Path (Enrolled Student)
```
1. Login ✅
   ↓
2. Browse Content ✅
   ↓
3. Select Topic ✅
   ↓
4. Click PDFs Tab ✅
   ↓
5. See Loading Message ✅
   ↓
6. Access Verified ✅
   ↓
7. See Warning Banner ✅
   ↓
8. View PDF Inline ✅
   ↓
9. Scroll Through Content ✅
   ↓
10. Back to Dashboard ✅
```

### Blocked Path (Non-Enrolled Student)
```
1. Login ✅
   ↓
2. Browse Content ✅
   ↓
3. Select Topic ✅
   ↓
4. Click PDFs Tab ✅
   ↓
5. See Loading Message ✅
   ↓
6. Access Denied ❌
   ↓
7. See Error Message ❌
   ↓
8. Contact Admin 📞
   ↓
9. Get Enrolled ✅
   ↓
10. Try Again ✅
```

## 📊 Database Schema Visualization

### Enrollment Check Flow
```
┌─────────────┐
│   profiles  │
│  ┌────────┐ │
│  │ id     │ │
│  │ role   │ │
│  └────────┘ │
└──────┬──────┘
       │
       ↓
┌──────────────────┐
│ course_enrollments│
│  ┌──────────────┐│
│  │ user_id      ││
│  │ course_id    ││
│  │ is_active ✓  ││
│  └──────────────┘│
└──────────────────┘
       │
       ↓
┌──────────────────┐
│  Access Decision │
│  ✅ or ❌        │
└──────────────────┘
```

## 🎉 Success Indicators

### For Students
```
✅ PDF loads quickly
✅ Warning banner is clear
✅ Can read content easily
✅ No download prompts
✅ Smooth scrolling
✅ Works on mobile
```

### For Admins
```
✅ Can upload PDFs
✅ Can manage access
✅ Can view all PDFs
✅ Enrollment tracking works
✅ Security protections active
```

### For System
```
✅ No errors in console
✅ Database policies enforced
✅ API functions working
✅ Storage access controlled
✅ Signed URLs generated
✅ Watermarks displayed
```

---

**Visual Guide Complete** ✨

This guide provides a visual representation of:
- User interface changes
- Access control flows
- Security layers
- Responsive design
- Error handling
- User journeys
- Database schema
- Success indicators
