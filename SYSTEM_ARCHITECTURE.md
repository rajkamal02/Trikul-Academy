# TRIKUL ACADEMY - System Architecture
# सिस्टम आर्किटेक्चर

## 🏗️ Complete System Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                     TRIKUL ACADEMY SYSTEM                       │
│                     स्टडी प्लेटफॉर्म                            │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
                    ┌─────────────────┐
                    │   LOGIN PAGE    │
                    │   /login        │
                    └─────────────────┘
                              │
                    ┌─────────┴─────────┐
                    │                   │
              Sign In              Sign Up
                    │                   │
                    ▼                   ▼
            ┌───────────────┐   ┌───────────────┐
            │ Authenticate  │   │ Create Account│
            │ with Supabase │   │ in Supabase   │
            └───────────────┘   └───────────────┘
                    │                   │
                    │                   │
                    └─────────┬─────────┘
                              │
                              ▼
                    ┌─────────────────┐
                    │  Get Profile    │
                    │  Check Role     │
                    └─────────────────┘
                              │
                    ┌─────────┴─────────┐
                    │                   │
              role='admin'        role='student'
                    │                   │
                    ▼                   ▼
        ┌───────────────────┐   ┌───────────────────┐
        │  ADMIN DASHBOARD  │   │ STUDENT DASHBOARD │
        │     /admin        │   │    /student       │
        └───────────────────┘   └───────────────────┘
```

---

## 🔐 Authentication Flow

```
START
  │
  ▼
User opens app
  │
  ├─ Not logged in? → Redirect to /login
  │
  └─ Logged in?
      │
      ├─ Check profile.role
      │
      ├─ role = 'admin'
      │   │
      │   ├─ On /student route? → Redirect to /admin
      │   ├─ On /admin route? → Allow access
      │   └─ On / route? → Redirect to /admin
      │
      └─ role = 'student'
          │
          ├─ On /admin route? → Redirect to /student
          ├─ On /student route? → Allow access
          └─ On / route? → Redirect to /student
```

---

## 👨‍💼 Admin Panel Structure

```
/admin (Admin Dashboard)
│
├─ Statistics Section
│  ├─ Total Subjects
│  ├─ Total Chapters
│  ├─ Total Topics
│  ├─ Total Videos
│  ├─ Total PDFs
│  └─ Total Students
│
├─ Quick Start Guide
│  └─ Step-by-step content upload instructions
│
├─ Quick Actions
│  ├─ [Button] Subjects Manage करें → /admin/subjects
│  ├─ [Button] Users देखें → /admin/users
│  ├─ [Button] Doubts का जवाब दें → /admin/doubts
│  └─ [Button] Motivational Content → /admin/motivational
│
└─ Recent Activity
   └─ Last 10 activity logs

/admin/subjects (Subjects Management)
│
├─ [+ Add Subject] Button
│
└─ Subject Cards
   ├─ [Edit] Button
   ├─ [Manage Chapters] Button → /admin/subjects/:id/chapters
   └─ [Delete] Button

/admin/subjects/:subjectId/chapters (Chapters Management)
│
├─ [← Back to Subjects] Button
├─ [+ Add Chapter] Button
│
└─ Chapter Cards
   ├─ [Edit] Button
   ├─ [Manage Topics] Button → /admin/chapters/:id/topics
   └─ [Delete] Button

/admin/chapters/:chapterId/topics (Topics Management)
│
├─ [← Back to Chapters] Button
├─ [+ Add Topic] Button
│
├─ Left Sidebar: Topics List
│  └─ [Click to select topic]
│
└─ Right Panel: Selected Topic Content
   ├─ [+ Add Content] Button
   │  │
   │  └─ Opens Dialog
   │     ├─ [Video] Tab
   │     │  ├─ Title
   │     │  ├─ YouTube URL
   │     │  ├─ Description
   │     │  ├─ Duration
   │     │  └─ [Add Video] Button
   │     │
   │     └─ [PDF] Tab
   │        ├─ Title
   │        ├─ PDF URL
   │        ├─ Description
   │        └─ [Add PDF] Button
   │
   ├─ Videos List
   │  └─ [Delete] Button per video
   │
   └─ PDFs List
      └─ [Delete] Button per PDF

/admin/users (Users Management)
│
└─ Users Table
   ├─ Username
   ├─ Email
   ├─ Role
   └─ Created At

/admin/doubts (Doubts Management)
│
├─ Tabs
│  ├─ [Pending] - Unanswered doubts
│  └─ [Answered] - Answered doubts
│
└─ Doubts List
   ├─ Question
   ├─ Student Name
   ├─ Subject
   ├─ Created At
   └─ [Answer] Button (for pending)
      │
      └─ Opens Dialog
         ├─ Question Display
         ├─ Answer Textarea
         └─ [Submit Answer] Button

/admin/motivational (Motivational Content)
│
├─ [+ Add Content] Button
│
└─ Content List
   ├─ Title
   ├─ Content
   ├─ Status (Enabled/Disabled)
   ├─ [Edit] Button
   └─ [Delete] Button
```

---

## 👨‍🎓 Student Panel Structure

```
/student (Student Dashboard)
│
├─ Statistics Section
│  ├─ Available Subjects
│  ├─ Total Videos
│  ├─ Total PDFs
│  ├─ Completed Topics
│  └─ Bookmarked Topics
│
├─ Motivational Content
│  └─ Active motivational messages
│
└─ Recently Accessed Topics
   └─ Last 5 topics with quick access

/student/browse (Browse Content)
│
└─ Subjects List
   └─ Subject Card
      └─ Chapters List (Accordion)
         └─ Chapter
            └─ Topics List
               └─ Topic Link → /student/topic/:id

/student/topic/:topicId (Topic Viewer)
│
├─ Topic Header
│  ├─ Title
│  ├─ Description
│  ├─ [Bookmark] Button
│  └─ [Mark Complete] Button
│
├─ Tabs
│  ├─ [Videos] Tab
│  │  └─ Videos List
│  │     └─ Video Card
│  │        ├─ Title
│  │        ├─ Description
│  │        ├─ Duration
│  │        └─ [Watch] Button
│  │           │
│  │           └─ Opens Video Player
│  │              ├─ YouTube Embed
│  │              ├─ Watermark Overlay
│  │              │  ├─ Username
│  │              │  ├─ Email
│  │              │  └─ Date/Time
│  │              └─ Security Features
│  │                 ├─ Right-click disabled
│  │                 ├─ DevTools detection
│  │                 └─ Screen recording detection
│  │
│  └─ [PDFs] Tab
│     └─ PDFs List
│        └─ PDF Card
│           ├─ Title
│           ├─ Description
│           └─ [Read] Button
│              │
│              └─ Opens PDF Viewer
│                 ├─ PDF Embed
│                 ├─ Watermark on each page
│                 │  ├─ Username
│                 │  ├─ Email
│                 │  ├─ IP Address
│                 │  └─ Date
│                 └─ Security Features
│                    ├─ Download disabled
│                    ├─ Print disabled
│                    └─ Copy disabled

/student/bookmarks (Bookmarks)
│
└─ Bookmarked Topics List
   └─ Topic Card
      ├─ Title
      ├─ Subject → Chapter
      ├─ [View] Button → /student/topic/:id
      └─ [Remove Bookmark] Button

/student/ask-doubt (Ask Doubt)
│
├─ Submit Doubt Form
│  ├─ Question Textarea
│  ├─ Subject Select (optional)
│  └─ [Submit Doubt] Button
│
└─ My Doubts List
   ├─ Tabs
   │  ├─ [Pending] - Waiting for answer
   │  └─ [Answered] - Admin answered
   │
   └─ Doubt Card
      ├─ Question
      ├─ Subject
      ├─ Status
      ├─ Created At
      └─ Answer (if answered)
```

---

## 🤖 Chatbot Structure

```
Chatbot (Floating Button - Bottom Right)
│
└─ Click to Open
   │
   └─ Chatbot Window
      │
      ├─ Header
      │  ├─ 🤖 सहायक (Help Bot)
      │  ├─ [🌐] Language Toggle
      │  │  └─ Dropdown
      │  │     ├─ हिंदी (Hindi)
      │  │     └─ English
      │  ├─ [🔄] Reset Chat
      │  └─ [✕] Close
      │
      ├─ Chat Area (Scrollable)
      │  ├─ Bot Messages (Left, Secondary color)
      │  └─ User Messages (Right, Primary color)
      │
      └─ Input Area
         ├─ Input Field
         ├─ [📤] Send Button
         └─ Help Text

Commands:
├─ hello/hi → Welcome message
├─ help → All features list
├─ browse → How to browse content
├─ bookmark → How to bookmark
├─ search → How to search
├─ doubt → How to ask doubt
├─ security → Security features
├─ video → How to watch video
├─ pdf → How to view PDF
├─ progress → How to track progress
└─ admin → Admin features
```

---

## 🗄️ Database Structure

```
Supabase Database
│
├─ auth.users (Supabase Auth)
│  ├─ id (UUID)
│  ├─ email
│  ├─ encrypted_password
│  └─ confirmed_at
│
├─ public.profiles
│  ├─ id (UUID, FK → auth.users)
│  ├─ username (UNIQUE)
│  ├─ email
│  ├─ role (ENUM: 'student', 'admin')
│  ├─ created_at
│  └─ updated_at
│
├─ public.subjects
│  ├─ id (UUID, PK)
│  ├─ title
│  ├─ description
│  ├─ is_enabled
│  ├─ display_order
│  ├─ created_at
│  └─ updated_at
│
├─ public.chapters
│  ├─ id (UUID, PK)
│  ├─ subject_id (FK → subjects)
│  ├─ title
│  ├─ description
│  ├─ is_enabled
│  ├─ display_order
│  ├─ created_at
│  └─ updated_at
│
├─ public.topics
│  ├─ id (UUID, PK)
│  ├─ chapter_id (FK → chapters)
│  ├─ title
│  ├─ description
│  ├─ is_enabled
│  ├─ display_order
│  ├─ created_at
│  └─ updated_at
│
├─ public.videos
│  ├─ id (UUID, PK)
│  ├─ topic_id (FK → topics)
│  ├─ title
│  ├─ youtube_url
│  ├─ description
│  ├─ duration_minutes
│  ├─ is_enabled
│  ├─ display_order
│  ├─ created_at
│  └─ updated_at
│
├─ public.pdfs
│  ├─ id (UUID, PK)
│  ├─ topic_id (FK → topics)
│  ├─ title
│  ├─ file_url
│  ├─ description
│  ├─ page_count
│  ├─ is_enabled
│  ├─ display_order
│  ├─ created_at
│  └─ updated_at
│
├─ public.bookmarks
│  ├─ id (UUID, PK)
│  ├─ user_id (FK → profiles)
│  ├─ topic_id (FK → topics)
│  └─ created_at
│
├─ public.progress
│  ├─ id (UUID, PK)
│  ├─ user_id (FK → profiles)
│  ├─ topic_id (FK → topics)
│  ├─ video_id (FK → videos, nullable)
│  ├─ pdf_id (FK → pdfs, nullable)
│  ├─ is_completed
│  ├─ last_accessed_at
│  ├─ created_at
│  └─ updated_at
│
├─ public.doubts
│  ├─ id (UUID, PK)
│  ├─ user_id (FK → profiles)
│  ├─ subject_id (FK → subjects, nullable)
│  ├─ question
│  ├─ answer (nullable)
│  ├─ status (ENUM: 'pending', 'answered')
│  ├─ created_at
│  └─ updated_at
│
├─ public.motivational_content
│  ├─ id (UUID, PK)
│  ├─ title
│  ├─ content
│  ├─ is_enabled
│  ├─ created_at
│  └─ updated_at
│
└─ public.activity_logs
   ├─ id (UUID, PK)
   ├─ user_id (FK → profiles)
   ├─ action
   ├─ resource_type
   ├─ resource_id
   └─ created_at
```

---

## 🔒 Security Features

```
Video Security
├─ Watermark Overlay
│  ├─ User Name
│  ├─ User Email
│  └─ Current Date/Time
├─ Right-click Disabled
├─ DevTools Detection
│  └─ Auto-pause on DevTools open
├─ Screen Recording Detection
│  └─ Blur screen on recording
└─ Download Disabled

PDF Security
├─ Watermark on Every Page
│  ├─ User Name
│  ├─ User Email
│  ├─ User IP Address
│  └─ Current Date
├─ Download Disabled
├─ Print Disabled
├─ Copy Disabled
└─ Save Disabled

General Security
├─ Tab Switch Detection
│  └─ Blur content
├─ Keyboard Shortcuts Disabled
│  ├─ PrintScreen
│  ├─ Ctrl+S (Save)
│  ├─ Ctrl+P (Print)
│  └─ Ctrl+Shift+I (Inspect)
└─ Warning Popup on Suspicious Activity
```

---

## 🔄 Data Flow

### Content Upload Flow (Admin)
```
Admin Dashboard
  │
  ▼
Subjects Management
  │
  ├─ Create Subject
  │  └─ POST /api/subjects
  │     └─ Supabase INSERT into subjects
  │
  ▼
Chapters Management
  │
  ├─ Create Chapter
  │  └─ POST /api/chapters
  │     └─ Supabase INSERT into chapters
  │
  ▼
Topics Management
  │
  ├─ Create Topic
  │  └─ POST /api/topics
  │     └─ Supabase INSERT into topics
  │
  ▼
Add Content (Video/PDF)
  │
  ├─ Video
  │  └─ POST /api/videos
  │     └─ Supabase INSERT into videos
  │
  └─ PDF
     └─ POST /api/pdfs
        └─ Supabase INSERT into pdfs
```

### Content Access Flow (Student)
```
Student Dashboard
  │
  ▼
Browse Content
  │
  ├─ GET /api/subjects
  │  └─ Supabase SELECT from subjects WHERE is_enabled=true
  │
  ├─ GET /api/chapters?subject_id=xxx
  │  └─ Supabase SELECT from chapters WHERE is_enabled=true
  │
  └─ GET /api/topics?chapter_id=xxx
     └─ Supabase SELECT from topics WHERE is_enabled=true
  │
  ▼
Topic Viewer
  │
  ├─ GET /api/videos?topic_id=xxx
  │  └─ Supabase SELECT from videos WHERE is_enabled=true
  │
  ├─ GET /api/pdfs?topic_id=xxx
  │  └─ Supabase SELECT from pdfs WHERE is_enabled=true
  │
  ├─ POST /api/bookmarks
  │  └─ Supabase INSERT into bookmarks
  │
  └─ POST /api/progress
     └─ Supabase INSERT/UPDATE progress
```

### Doubt Flow
```
Student: Ask Doubt
  │
  ├─ POST /api/doubts
  │  └─ Supabase INSERT into doubts (status='pending')
  │
  ▼
Admin: View Doubts
  │
  ├─ GET /api/doubts?status=pending
  │  └─ Supabase SELECT from doubts WHERE status='pending'
  │
  ▼
Admin: Answer Doubt
  │
  ├─ PUT /api/doubts/:id
  │  └─ Supabase UPDATE doubts SET answer=xxx, status='answered'
  │
  ▼
Student: View Answer
  │
  └─ GET /api/doubts?user_id=xxx&status=answered
     └─ Supabase SELECT from doubts WHERE status='answered'
```

---

## 🎨 UI Components Hierarchy

```
App
├─ AuthProvider
│  └─ RouteGuard
│     ├─ IntersectObserver
│     ├─ Router
│     │  ├─ LoginPage
│     │  ├─ AdminLayout
│     │  │  ├─ Sidebar
│     │  │  ├─ Header
│     │  │  └─ Content
│     │  │     ├─ AdminDashboard
│     │  │     ├─ SubjectsManagement
│     │  │     ├─ ChaptersManagement
│     │  │     ├─ TopicsManagement
│     │  │     ├─ UsersManagement
│     │  │     ├─ DoubtsManagement
│     │  │     └─ MotivationalContentManagement
│     │  └─ StudentLayout
│     │     ├─ Sidebar
│     │     ├─ Header
│     │     └─ Content
│     │        ├─ StudentDashboard
│     │        ├─ BrowseContent
│     │        ├─ TopicViewer
│     │        ├─ BookmarksPage
│     │        └─ AskDoubtPage
│     ├─ Chatbot
│     └─ Toaster
```

---

## 📱 Responsive Design

```
Desktop (≥1024px)
├─ Full sidebar visible
├─ Multi-column layouts
├─ Large cards
└─ Hover effects

Tablet (768px - 1023px)
├─ Collapsible sidebar
├─ 2-column layouts
├─ Medium cards
└─ Touch-friendly buttons

Mobile (<768px)
├─ Hamburger menu
├─ Single-column layouts
├─ Full-width cards
└─ Bottom navigation (optional)
```

---

## 🚀 Performance Optimizations

```
Frontend
├─ React.lazy() for code splitting
├─ Memoization with useMemo/useCallback
├─ Virtual scrolling for long lists
└─ Image lazy loading

Backend (Supabase)
├─ Row Level Security (RLS)
├─ Indexed columns
├─ Efficient queries
└─ Connection pooling

Caching
├─ Browser cache for static assets
├─ Service worker (optional)
└─ Query result caching
```

---

**🎓 Complete System Architecture**

**© 2026 TRIKUL ACADEMY**
