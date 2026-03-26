# TRIKUL ACADEMY - यूजर गाइड (User Guide)

## 📚 विषय सूची (Table of Contents)
1. [Admin कैसे काम करता है](#admin-workflow)
2. [Student कैसे काम करता है](#student-workflow)
3. [Co-Admin कैसे काम करता है](#co-admin-workflow)
4. [Login और Registration](#login-registration)
5. [Content Management](#content-management)
6. [Doubts Management](#doubts-management)
7. [Security Features](#security-features)

---

## 🔐 Login और Registration {#login-registration}

### पहली बार Setup (First Time Setup)

**Step 1: पहला User Register करें**
1. Website खोलें: `http://localhost:5173/login`
2. "Register" टैब पर क्लिक करें
3. Username और Password डालें
4. "Register" बटन दबाएं
5. ✅ **पहला user automatically Admin बन जाता है!**

**Step 2: Login करें**
1. Login टैब पर जाएं
2. Username और Password डालें
3. "Login" बटन दबाएं
4. Admin Dashboard खुल जाएगा

### Test Credentials (Already Created)
```
Username: admin
Password: admin123
```

---

## 👨‍💼 Admin कैसे काम करता है {#admin-workflow}

### Admin Dashboard Overview

**Login करने के बाद आपको दिखेगा:**
```
┌─────────────────────────────────────┐
│  TRIKUL ACADEMY (Logo)              │
├─────────────────────────────────────┤
│  Sidebar:                           │
│  📊 Dashboard                       │
│  📚 Subjects                        │
│  👥 Users                           │
│  ❓ Doubts                          │
│  ✨ Motivational Content            │
└─────────────────────────────────────┘
```

### 1️⃣ Content Upload करना (Step by Step)

#### **A. Subject बनाना**

1. Sidebar में "Subjects" पर क्लिक करें
2. "Add Subject" बटन दबाएं
3. Dialog box खुलेगा:
   ```
   Title: Mathematics
   Description: गणित के सभी topics
   Order: 1
   Enabled: ✓ (checked)
   ```
4. "Create Subject" दबाएं
5. ✅ Subject बन गया!

#### **B. Chapter बनाना**

1. Subject card पर "Manage Chapters" बटन दबाएं
2. "Add Chapter" बटन दबाएं
3. Dialog box में भरें:
   ```
   Title: Algebra
   Description: बीजगणित
   Order: 1
   Enabled: ✓
   ```
4. "Create Chapter" दबाएं
5. ✅ Chapter बन गया!

#### **C. Topic बनाना**

1. Chapter card पर "Manage Topics" बटन दबाएं
2. "Add Topic" बटन दबाएं
3. Dialog box में भरें:
   ```
   Title: Linear Equations
   Description: रैखिक समीकरण
   Order: 1
   Enabled: ✓
   ```
4. "Create Topic" दबाएं
5. ✅ Topic बन गया!

#### **D. Video Upload करना**

1. Topic card पर "Edit" बटन दबाएं
2. "Videos" section में जाएं
3. "Add Video" बटन दबाएं
4. Dialog box में भरें:
   ```
   Title: Introduction to Linear Equations
   YouTube URL: https://www.youtube.com/watch?v=xxxxx
   Duration: 15:30
   Order: 1
   ```
5. "Add Video" दबाएं
6. ✅ Video add हो गया!

**YouTube URL कैसे पाएं:**
- YouTube पर video खोलें
- URL bar से link copy करें
- Example: `https://www.youtube.com/watch?v=dQw4w9WgXcQ`

#### **E. PDF Upload करना**

1. Topic card पर "Edit" बटन दबाएं
2. "PDFs" section में जाएं
3. "Add PDF" बटन दबाएं
4. Dialog box में:
   ```
   Title: Linear Equations Notes
   File: [Choose File] button दबाकर PDF select करें
   Order: 1
   ```
5. "Upload PDF" दबाएं
6. ⏳ Upload हो रहा है... (progress bar दिखेगा)
7. ✅ PDF upload हो गया!

**PDF Requirements:**
- Maximum size: 1MB (automatically compress होगा)
- Supported formats: PDF only
- Filename: English letters और numbers only

### 2️⃣ Users Manage करना

1. Sidebar में "Users" पर क्लिक करें
2. सभी registered users की list दिखेगी
3. आप देख सकते हैं:
   - Username
   - Email
   - Role (admin/user)
   - Created date

**Note:** Currently co-admin feature नहीं है, लेकिन future में add होगा।

### 3️⃣ Doubts का जवाब देना

1. Sidebar में "Doubts" पर क्लिक करें
2. तीन tabs दिखेंगे:
   - **Pending**: नए doubts (जवाब नहीं दिया गया)
   - **Answered**: जवाब दिए गए doubts
   - **All**: सभी doubts

**Doubt का जवाब देने के लिए:**
1. Pending tab में जाएं
2. किसी doubt card पर "जवाब दें (Answer)" बटन दबाएं
3. Dialog box खुलेगा:
   ```
   Student: Rahul
   सवाल: Linear equations कैसे solve करें?
   
   आपका जवाब:
   [Text area में जवाब लिखें]
   ```
4. जवाब लिखें
5. "Submit Answer" दबाएं
6. ✅ Status automatically "Answered" हो जाएगा

**Other Actions:**
- **Close**: Answered doubt को close करें
- **Reopen**: Closed doubt को फिर से open करें
- **Delete**: Doubt को delete करें (trash icon)

### 4️⃣ Motivational Content Update करना

1. Sidebar में "Motivational Content" पर क्लिक करें
2. Current content दिखेगा
3. "Edit Content" बटन दबाएं
4. Rich text editor में content edit करें
5. "Save Changes" दबाएं
6. ✅ Student dashboard पर update हो जाएगा

---

## 👨‍🎓 Student कैसे काम करता है {#student-workflow}

### Student Access (No Login Required)

**Students को login नहीं करना पड़ता!** वे directly content access कर सकते हैं।

### Student Dashboard

**Login करने के बाद (या direct access):**
```
┌─────────────────────────────────────┐
│  Welcome to TRIKUL ACADEMY          │
│  STUDY STRATEGY SUCCESS             │
├─────────────────────────────────────┤
│  📊 Stats:                          │
│  - Available Subjects: 3            │
│  - Total Videos: 3                  │
│  - Total PDFs: 2                    │
│  - Completed Topics: 0              │
│  - Bookmarked: 0                    │
├─────────────────────────────────────┤
│  Sidebar:                           │
│  📊 Dashboard                       │
│  📚 Browse Content                  │
│  🔖 Bookmarks                       │
│  ❓ Ask Doubt                       │
│  🔍 Search                          │
└─────────────────────────────────────┘
```

### 1️⃣ Content कैसे देखें

#### **Step 1: Browse Content**
1. Sidebar में "Browse Content" पर क्लिक करें
2. सभी Subjects की list दिखेगी
3. किसी Subject card पर क्लिक करें

#### **Step 2: Chapter Select करें**
1. Subject के अंदर सभी Chapters दिखेंगे
2. किसी Chapter card पर क्लिक करें

#### **Step 3: Topic Select करें**
1. Chapter के अंदर सभी Topics दिखेंगे
2. किसी Topic card पर क्लिक करें
3. Topic Viewer page खुलेगा

#### **Step 4: Video/PDF देखें**

**Topic Viewer में दो tabs होंगे:**

**A. Videos Tab:**
```
┌─────────────────────────────────────┐
│  📹 Videos                          │
├─────────────────────────────────────┤
│  [Video Player]                     │
│  - Watermark दिखेगा (आपका नाम)    │
│  - Right-click disabled             │
│  - Download disabled                │
│  - DevTools detection active        │
└─────────────────────────────────────┘
```

**B. PDFs Tab:**
```
┌─────────────────────────────────────┐
│  📄 PDFs                            │
├─────────────────────────────────────┤
│  [PDF Viewer]                       │
│  - हर page पर watermark            │
│  - Download disabled                │
│  - Print disabled                   │
│  - Copy disabled                    │
└─────────────────────────────────────┘
```

### 2️⃣ Bookmark कैसे करें

1. किसी Topic को खोलें
2. ऊपर "Bookmark" बटन दिखेगा
3. बटन दबाएं
4. ✅ Topic bookmark हो गया!
5. Sidebar में "Bookmarks" में जाकर देख सकते हैं

### 3️⃣ Doubt कैसे पूछें

1. Sidebar में "Ask Doubt" पर क्लिक करें
2. Form भरें:
   ```
   आपका नाम: [अपना नाम]
   विषय: [Mathematics] (optional)
   आपका सवाल: [सवाल विस्तार से लिखें]
   ```
3. "सवाल सबमिट करें" बटन दबाएं
4. ✅ Admin को notification जाएगा
5. Admin जवाब देंगे

### 4️⃣ Search कैसे करें

1. Sidebar में "Search" पर क्लिक करें
2. Search box में type करें
3. Enter दबाएं
4. Results दिखेंगे:
   - Subjects
   - Chapters
   - Topics
5. किसी result पर क्लिक करके directly access करें

### 5️⃣ Progress Track करना

1. किसी Topic को पूरा करने के बाद
2. "Mark Complete" बटन दबाएं
3. ✅ Progress save हो जाएगा
4. Dashboard पर "Completed Topics" count बढ़ेगा

---

## 🤝 Co-Admin कैसे काम करता है {#co-admin-workflow}

### Current Status: ⚠️ Co-Admin Feature Coming Soon

**Currently:**
- सिर्फ Admin role है
- Co-Admin feature future में add होगा

**Future में Co-Admin features:**
1. Limited permissions
2. Content management (if allowed)
3. Doubt management (if allowed)
4. Cannot delete main admin
5. Cannot change core settings

---

## 🔄 Complete Workflow Example

### Example: Admin ने Mathematics Subject बनाया

```
1. Admin Login
   ↓
2. Subjects → Add Subject
   Title: Mathematics
   ↓
3. Manage Chapters → Add Chapter
   Title: Algebra
   ↓
4. Manage Topics → Add Topic
   Title: Linear Equations
   ↓
5. Edit Topic → Add Video
   YouTube URL: https://youtube.com/watch?v=xxxxx
   ↓
6. Edit Topic → Add PDF
   Upload: linear_equations_notes.pdf
   ↓
7. ✅ Content Ready!

Student Side:
   ↓
8. Student opens website
   ↓
9. Browse Content → Mathematics → Algebra → Linear Equations
   ↓
10. Watch Video (with watermark)
    ↓
11. Read PDF (with watermark)
    ↓
12. Bookmark Topic
    ↓
13. Mark Complete
    ↓
14. Ask Doubt (if needed)
    ↓
15. Admin answers doubt
    ↓
16. ✅ Learning Complete!
```

---

## 🔒 Security Features {#security-features}

### Video Protection
- ✅ Watermark (student name, date, time)
- ✅ Right-click disabled
- ✅ DevTools detection (video auto-pause)
- ✅ Screen recording detection (blur screen)
- ✅ Download disabled
- ✅ Keyboard shortcuts blocked

### PDF Protection
- ✅ Watermark on every page
- ✅ Download disabled
- ✅ Print disabled
- ✅ Copy disabled
- ✅ Save disabled
- ✅ Page-by-page rendering only

### General Security
- ✅ Tab switch detection (blur content)
- ✅ Keyboard shortcuts blocked:
  - PrintScreen
  - Ctrl+S (Save)
  - Ctrl+P (Print)
  - Ctrl+Shift+I (Inspect)
- ✅ Warning popup on suspicious activity
- ✅ Disclaimer message displayed

---

## 🤖 Chatbot कैसे use करें

### Chatbot Access
1. हर page पर नीचे दाएं कोने में 💬 icon दिखेगा
2. Icon पर क्लिक करें
3. Chat window खुलेगा

### Available Commands
```
hello/hi     → Welcome message
help         → सभी features की list
browse       → Content कैसे browse करें
bookmark     → Bookmark कैसे करें
search       → Search कैसे करें
doubt        → Doubt कैसे पूछें
security     → Security features
video        → Video कैसे देखें
pdf          → PDF कैसे देखें
progress     → Progress कैसे track करें
admin        → Admin features
```

### Example Conversation
```
You: help
Bot: मैं आपको निम्नलिखित में मदद कर सकता हूं:
     - कंटेंट कैसे ब्राउज़ करें
     - बुकमार्क कैसे जोड़ें
     - सर्च कैसे करें
     - डाउट कैसे पूछें
     - सुरक्षा फीचर्स

You: browse
Bot: कंटेंट ब्राउज़ करने के लिए:
     1. "Browse Content" पर क्लिक करें
     2. Subject चुनें
     3. Chapter खोलें
     4. Topic पर क्लिक करें
     5. वीडियो या PDF देखें
```

---

## 🚀 Quick Start Checklist

### Admin Setup (First Time)
- [ ] Register first user (becomes admin)
- [ ] Login to admin panel
- [ ] Create at least one Subject
- [ ] Create at least one Chapter
- [ ] Create at least one Topic
- [ ] Add at least one Video
- [ ] Add at least one PDF
- [ ] Update Motivational Content

### Student Usage
- [ ] Open website
- [ ] Browse Content
- [ ] Select Subject → Chapter → Topic
- [ ] Watch Video
- [ ] Read PDF
- [ ] Bookmark important topics
- [ ] Ask doubts if needed
- [ ] Use chatbot for help

---

## ❓ Common Questions (FAQ)

### Q1: Admin login credentials kya hain?
**A:** 
```
Username: admin
Password: admin123
```

### Q2: Student ko login karna padta hai?
**A:** Nahi! Students directly content access kar sakte hain. Login optional hai.

### Q3: Video upload kaise karein?
**A:** Direct video upload nahi hai. YouTube link paste karein.

### Q4: PDF size limit kya hai?
**A:** 1MB. Agar zyada hai to automatically compress ho jayega.

### Q5: Co-Admin kaise banayein?
**A:** Currently co-admin feature nahi hai. Future update mein aayega.

### Q6: Doubt ka jawab kaise dein?
**A:** Admin panel → Doubts → Pending tab → "जवाब दें" button

### Q7: Content disable kaise karein?
**A:** Edit button → "Enabled" checkbox uncheck karein

### Q8: Watermark kaise change karein?
**A:** Watermark automatic hai. Student name aur date/time show hota hai.

### Q9: Security features kaise kaam karte hain?
**A:** Automatic hai. DevTools, screen recording, right-click sab detect hota hai.

### Q10: Chatbot kaise use karein?
**A:** Neeche daaye corner mein 💬 icon par click karein.

---

## 📞 Support

Agar koi problem ho to:
1. Chatbot se help lein ("help" type karein)
2. Admin ko doubt submit karein
3. Documentation padhen

---

## 🎯 Summary

### Admin Workflow
```
Login → Create Subject → Create Chapter → Create Topic → Add Video/PDF → Manage Doubts
```

### Student Workflow
```
Browse Content → Select Topic → Watch Video/Read PDF → Bookmark → Ask Doubt
```

### Key Points
- ✅ Admin: Full control over content and users
- ✅ Student: Easy access to protected content
- ✅ Security: Multi-layer protection
- ✅ Doubts: Easy Q&A system
- ✅ Chatbot: 24/7 help available

---

**🎓 STUDY STRATEGY SUCCESS**

**© 2026 TRIKUL ACADEMY - All Rights Reserved**
