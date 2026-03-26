# 🎓 LIVE VIDEO CLASSES - पूरी जानकारी (हिंदी में)

## 📋 विषय सूची
1. [Video Upload Option कहां है](#video-upload-option-कहां-है)
2. [Permission कैसे दें](#permission-कैसे-दें)
3. [Backend Logic कैसे काम करता है](#backend-logic-कैसे-काम-करता-है)
4. [Step-by-Step Tutorial](#step-by-step-tutorial)
5. [समस्याओं का समाधान](#समस्याओं-का-समाधान)

---

## 1️⃣ VIDEO UPLOAD OPTION कहां है

### समस्या:
आपको video upload का option नहीं दिख रहा है।

### कारण:
Option dialog box के अंदर है, scroll करना पड़ता है।

### समाधान:

**Step 1: Live Classes Page खोलें**
```
Admin Panel → Live Classes (left sidebar में)
```

**Step 2: Create Live Class Button Click करें**
```
"Create Live Class" button (ऊपर right side में)
```

**Step 3: Dialog Box में Scroll करें**
```
Dialog box खुलेगा → नीचे scroll करें
```

**Step 4: Video Upload Section मिलेगा**
```
"Upload Recorded Video (Optional)" section दिखेगा
```

### Screenshot Guide:

```
┌─────────────────────────────────────┐
│  Create Live Class            [X]   │
├─────────────────────────────────────┤
│                                     │
│  Category: [Select Category ▼]     │
│  Title: [Enter title]               │
│  Description: [Enter description]   │
│  Video URL: [YouTube link]          │
│                                     │
│  ⬇️ SCROLL DOWN ⬇️                   │
│                                     │
│  📹 Upload Recorded Video (Optional)│
│  ┌─────────────────────────────┐   │
│  │ Choose File  [No file chosen]│   │
│  └─────────────────────────────┘   │
│  MP4 or WEBM, max 500MB            │
│                                     │
│  Scheduled Date: [Select date]      │
│  Currently Live: [Toggle]           │
│  Recorded: [Toggle]                 │
│                                     │
│  [Cancel]  [Save]                   │
└─────────────────────────────────────┘
```

---

## 2️⃣ PERMISSION कैसे दें

### समस्या:
"Failed to create category. Please check permissions." error आ रहा है।

### कारण:
आप Co-Admin हैं और आपको permission नहीं मिली है।

---

### ✅ SOLUTION 1: Check करें आप कौन हैं

**Browser Console खोलें:**
1. Press `F12` key
2. Console tab पर जाएं
3. Type करें:
```javascript
localStorage.getItem('sb-app-915j0x0mrvup-auth-token')
```
4. Enter दबाएं

**Result देखें:**
- अगर `"role":"admin"` दिखे → आप Main Admin हैं ✅
- अगर `"role":"co-admin"` दिखे → आपको permission चाहिए ❌

---

### ✅ SOLUTION 2: Main Admin से Permission लें

**अगर आप Co-Admin हैं:**

**Step 1: Main Admin को बोलें**
```
Main Admin (avisekh_sir) को कहें:
"Mujhe Live Classes manage karne ki permission chahiye"
```

**Step 2: Main Admin ये करेगा**
```
1. Login करेगा (username: avisekh_sir)
2. Dashboard → Users Management
3. आपका नाम ढूंढेगा
4. Edit button click करेगा
5. "Manage Live Video Classes" checkbox enable करेगा
6. Save करेगा
```

**Step 3: आप Logout करें और फिर Login करें**
```
1. Logout button click करें
2. फिर से login करें
3. अब Live Classes access होगा
```

---

### ✅ SOLUTION 3: अगर आप Main Admin हैं

**अगर आप Main Admin हैं और फिर भी error आ रहा है:**

**Database में Check करें:**

```sql
-- Supabase Dashboard में जाएं
-- SQL Editor खोलें
-- ये query run करें:

SELECT id, email, role 
FROM profiles 
WHERE email = 'your-email@example.com';
```

**Result:**
- अगर `role = 'admin'` है → सही है ✅
- अगर `role = 'co-admin'` है → role change करना होगा

**Role Change करने के लिए:**
```sql
UPDATE profiles 
SET role = 'admin' 
WHERE email = 'your-email@example.com';
```

---

## 3️⃣ BACKEND LOGIC कैसे काम करता है

### पूरा Flow समझें:

```
┌─────────────┐
│  Frontend   │
│  (Browser)  │
└──────┬──────┘
       │
       │ 1. User clicks "Create Category"
       │
       ▼
┌─────────────────────────────────────┐
│  API Call                           │
│  POST /api/live-classes/categories  │
│  Headers: { Authorization: token }  │
│  Body: { name, description }        │
└──────┬──────────────────────────────┘
       │
       │ 2. Request goes to Supabase
       │
       ▼
┌─────────────────────────────────────┐
│  Supabase Backend                   │
│  1. Check: Token valid hai?         │
│  2. Check: User logged in hai?      │
│  3. Check: User ka role kya hai?    │
└──────┬──────────────────────────────┘
       │
       │ 3. RLS Policy Check
       │
       ▼
┌─────────────────────────────────────┐
│  RLS Policy (Row Level Security)    │
│                                     │
│  IF role = 'admin':                 │
│    ✅ Allow INSERT                   │
│                                     │
│  ELSE IF role = 'co-admin':         │
│    Check permissions table          │
│    IF can_manage_live_classes = true│
│      ✅ Allow INSERT                 │
│    ELSE:                            │
│      ❌ Deny (Permission Error)      │
│                                     │
│  ELSE:                              │
│    ❌ Deny (Not authorized)          │
└──────┬──────────────────────────────┘
       │
       │ 4. If allowed, insert data
       │
       ▼
┌─────────────────────────────────────┐
│  Database                           │
│  INSERT INTO                        │
│  live_video_classes_categories      │
│  VALUES (...)                       │
└──────┬──────────────────────────────┘
       │
       │ 5. Return success
       │
       ▼
┌─────────────┐
│  Frontend   │
│  Show toast │
│  "Success!" │
└─────────────┘
```

---

### Database Tables:

**1. profiles table:**
```sql
CREATE TABLE profiles (
  id UUID PRIMARY KEY,
  email TEXT,
  role TEXT,  -- 'admin' या 'co-admin' या 'student'
  ...
);
```

**2. co_admin_permissions table:**
```sql
CREATE TABLE co_admin_permissions (
  co_admin_id UUID REFERENCES profiles(id),
  can_manage_live_classes BOOLEAN,  -- ये permission check होती है
  ...
);
```

**3. live_video_classes_categories table:**
```sql
CREATE TABLE live_video_classes_categories (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  is_enabled BOOLEAN DEFAULT true,
  ...
);
```

**4. live_video_classes table:**
```sql
CREATE TABLE live_video_classes (
  id UUID PRIMARY KEY,
  category_id UUID REFERENCES live_video_classes_categories(id),
  title TEXT NOT NULL,
  video_url TEXT,  -- YouTube link
  recorded_video_url TEXT,  -- Uploaded video
  is_live BOOLEAN,
  is_recorded BOOLEAN,
  ...
);
```

---

### RLS Policy Code:

```sql
-- Category create करने के लिए policy

CREATE POLICY "Admins can insert categories"
  ON live_video_classes_categories 
  FOR INSERT
  WITH CHECK (
    -- Check 1: User admin hai?
    auth.uid() IN (
      SELECT id FROM profiles WHERE role = 'admin'
    )
    OR
    -- Check 2: User co-admin hai with permission?
    auth.uid() IN (
      SELECT co_admin_id 
      FROM co_admin_permissions 
      WHERE can_manage_live_classes = true
    )
  );
```

**Explanation:**
- `auth.uid()` = Currently logged in user की ID
- `WITH CHECK` = Insert करने से पहले check करो
- अगर condition true है → Allow
- अगर condition false है → Deny (Permission Error)

---

## 4️⃣ STEP-BY-STEP TUTORIAL

### Tutorial 1: Category बनाना

**Step 1: Login करें**
```
Username: avisekh_sir (या आपका admin username)
Password: [your password]
```

**Step 2: Live Classes Page खोलें**
```
Left Sidebar → Live Classes
```

**Step 3: Categories Tab पर जाएं**
```
Top में "Categories" tab click करें
```

**Step 4: Create Category Button Click करें**
```
"Create Category" button (right side में)
```

**Step 5: Form भरें**
```
Name: Mathematics
Description: Math related classes
Display Order: 1
Enabled: ✅ ON
```

**Step 6: Save करें**
```
"Save" button click करें
```

**Expected Result:**
```
✅ Success toast: "Category created successfully"
✅ Category list में दिखेगा
✅ Live Class बनाते समय dropdown में मिलेगा
```

**अगर Error आए:**
```
❌ "Failed to create category. Please check permissions."

Solution:
1. Check करें आप admin हैं या co-admin
2. अगर co-admin हैं, permission लें
3. Logout करें और फिर login करें
```

---

### Tutorial 2: Live Class बनाना (YouTube Video के साथ)

**Step 1: Live Classes Tab पर जाएं**
```
Top में "Live Classes" tab click करें
```

**Step 2: Create Live Class Button Click करें**
```
"Create Live Class" button (right side में)
```

**Step 3: Basic Information भरें**
```
Category: Mathematics (dropdown से select करें)
Title: Algebra Basics - Chapter 1
Description: Introduction to algebra concepts
```

**Step 4: YouTube Video URL डालें**
```
Video URL: https://www.youtube.com/watch?v=dQw4w9WgXcQ
(अपना YouTube video link paste करें)
```

**Step 5: Schedule करें (Optional)**
```
Scheduled Date & Time: 2026-01-20 10:00 AM
(अगर future में class है तो date select करें)
```

**Step 6: Settings Configure करें**
```
Currently Live: ❌ OFF (अगर abhi live नहीं है)
Recorded: ❌ OFF (अगर recorded नहीं है)
Comments Enabled: ✅ ON
Is Enabled: ✅ ON
Is Paid: ❌ OFF (free class के लिए)
Assign to All Students: ✅ ON
```

**Step 7: Save करें**
```
"Save" button click करें
```

**Expected Result:**
```
✅ Success toast: "Live class created successfully"
✅ Class list में दिखेगा
✅ Students को दिखेगा
```

---

### Tutorial 3: Recorded Video Upload करना

**Step 1: Live Class Create/Edit करें**
```
"Create Live Class" या existing class को edit करें
```

**Step 2: Dialog Box में Scroll Down करें**
```
नीचे scroll करें "Upload Recorded Video" section तक
```

**Step 3: Video File Select करें**
```
"Choose File" button click करें
अपनी MP4 या WEBM file select करें
(Max size: 500MB)
```

**Step 4: Upload होने का Wait करें**
```
Progress indicator दिखेगा
Upload complete होने पर success message आएगा
```

**Step 5: Settings Configure करें**
```
Recorded: ✅ ON (important!)
Is Enabled: ✅ ON
Assign to All Students: ✅ ON
```

**Step 6: Save करें**
```
"Save" button click करें
```

**Expected Result:**
```
✅ Video upload हो जाएगा
✅ Database में URL save होगा
✅ Students video देख पाएंगे
✅ Video app के अंदर ही play होगा
```

---

### Tutorial 4: Live Class Start करना

**जब Live Class का समय हो:**

**Step 1: Live Classes List में जाएं**
```
Live Classes tab → अपनी class ढूंढें
```

**Step 2: Edit Button Click करें**
```
Class के सामने Edit button (pencil icon)
```

**Step 3: Currently Live Toggle ON करें**
```
Currently Live: ✅ ON
```

**Step 4: Save करें**
```
"Save" button click करें
```

**Expected Result:**
```
✅ Students को "LIVE 🔴" badge दिखेगा
✅ Badge pulse करेगा (animate होगा)
✅ Video play होने लगेगा
```

**Live End करने के लिए:**
```
1. Edit करें
2. Currently Live: ❌ OFF
3. Recorded: ✅ ON (अगर recording save करनी है)
4. Save करें
```

---

## 5️⃣ समस्याओं का समाधान

### ❌ Problem 1: "Video upload option नहीं दिख रहा"

**Symptoms:**
- Create Live Class dialog खुलता है
- लेकिन video upload का option नहीं दिखता

**Solutions:**

**A. Dialog Box में Scroll करें**
```
Dialog box के अंदर scroll down करें
"Upload Recorded Video (Optional)" section नीचे है
```

**B. Browser Zoom Check करें**
```
Browser zoom 100% पर set करें
Ctrl + 0 (zero) press करें
```

**C. Browser Cache Clear करें**
```
Ctrl + Shift + Delete
Clear cache and reload
```

**D. Different Browser Try करें**
```
Chrome, Firefox, या Edge में try करें
```

---

### ❌ Problem 2: "Permission denied" error

**Symptoms:**
- Category create करते समय error
- "Failed to create category. Please check permissions."

**Solutions:**

**A. Check Your Role**
```javascript
// Browser Console में:
localStorage.getItem('sb-app-915j0x0mrvup-auth-token')

// अगर "role":"co-admin" दिखे:
→ आपको permission चाहिए
```

**B. Get Permission from Admin**
```
Main Admin से कहें:
1. Users Management में जाएं
2. आपका account edit करें
3. "Manage Live Video Classes" enable करें
4. Save करें
```

**C. Logout and Login Again**
```
Permission मिलने के बाद:
1. Logout करें
2. फिर से login करें
3. अब काम करेगा
```

**D. Check Database**
```sql
-- Supabase Dashboard → SQL Editor

SELECT 
  p.email, 
  p.role, 
  cap.can_manage_live_classes
FROM profiles p
LEFT JOIN co_admin_permissions cap ON p.id = cap.co_admin_id
WHERE p.email = 'your-email@example.com';

-- अगर can_manage_live_classes = false है:
UPDATE co_admin_permissions
SET can_manage_live_classes = true
WHERE co_admin_id = (SELECT id FROM profiles WHERE email = 'your-email@example.com');
```

---

### ❌ Problem 3: "Video upload fail हो रहा"

**Symptoms:**
- File select करते हैं
- Upload start होता है
- लेकिन fail हो जाता है

**Solutions:**

**A. File Size Check करें**
```
Max size: 500MB
अगर file बड़ी है:
→ Video compress करें
→ Handbrake या FFmpeg use करें
```

**B. File Format Check करें**
```
Allowed: MP4, WEBM
अगर दूसरा format है:
→ MP4 में convert करें
→ VLC या Online converter use करें
```

**C. Internet Connection Check करें**
```
Stable internet चाहिए
Upload के दौरान internet disconnect न हो
```

**D. Storage Bucket Check करें**
```sql
-- Supabase Dashboard → Storage

Bucket name: app-915j0x0mrvup_live_class_videos
Public: Yes
Policies: Check if upload policy exists
```

---

### ❌ Problem 4: "Students को video नहीं दिख रहा"

**Symptoms:**
- Admin ने video upload किया
- लेकिन students को नहीं दिख रहा

**Solutions:**

**A. Class Enabled Check करें**
```
Live Class edit करें
Is Enabled: ✅ ON होना चाहिए
```

**B. Assignment Check करें**
```
Assign to All Students: ✅ ON होना चाहिए
या
Specific students को assign करें
```

**C. Paid Content Check करें**
```
अगर Is Paid: ✅ ON है:
→ Student को payment करनी होगी
या
→ Is Paid: ❌ OFF करें (free के लिए)
```

**D. Video URL Check करें**
```
Edit करके देखें:
- recorded_video_url field भरा है?
- या video_url field भरा है?
- कम से कम एक होना चाहिए
```

**E. Student Login Check करें**
```
Student properly login है?
Role = 'student' है?
```

---

### ❌ Problem 5: "Category dropdown empty है"

**Symptoms:**
- Live Class बनाते समय
- Category dropdown में कुछ नहीं दिखता

**Solutions:**

**A. पहले Category बनाएं**
```
Categories tab → Create Category
कम से कम एक category बनाएं
```

**B. Category Enabled Check करें**
```
Category edit करें
Is Enabled: ✅ ON होना चाहिए
```

**C. Page Refresh करें**
```
Browser refresh करें (F5)
या
Logout करके फिर login करें
```

**D. Database Check करें**
```sql
-- Supabase Dashboard → SQL Editor

SELECT * FROM live_video_classes_categories
WHERE is_enabled = true;

-- अगर empty है:
INSERT INTO live_video_classes_categories (name, description, is_enabled)
VALUES ('General', 'General category', true);
```

---

## 📊 QUICK REFERENCE

### Admin Checklist:

**Category बनाने के लिए:**
- [ ] Admin या Co-admin (with permission) login हैं
- [ ] Live Classes page खोला
- [ ] Categories tab पर गए
- [ ] Create Category button click किया
- [ ] Name भरा (required)
- [ ] Is Enabled ON किया
- [ ] Save button click किया

**Live Class बनाने के लिए:**
- [ ] कम से कम एक category बनाया
- [ ] Live Classes tab पर गए
- [ ] Create Live Class button click किया
- [ ] Category select किया
- [ ] Title भरा (required)
- [ ] Video URL या Recorded Video upload किया
- [ ] Settings configure किए
- [ ] Is Enabled ON किया
- [ ] Assign to All Students ON किया
- [ ] Save button click किया

**Video Upload के लिए:**
- [ ] MP4 या WEBM file है
- [ ] File size 500MB से कम है
- [ ] Internet connection stable है
- [ ] Dialog box में scroll down किया
- [ ] "Upload Recorded Video" section मिला
- [ ] File select किया
- [ ] Upload complete होने का wait किया
- [ ] Recorded toggle ON किया
- [ ] Save button click किया

---

## 🎯 IMPORTANT NOTES

### 1. Video Priority:
```
1st Priority: Recorded Video (uploaded file)
2nd Priority: YouTube Video (video_url)
3rd Priority: Countdown (scheduled class)
4th Priority: Placeholder message
```

### 2. Permission Hierarchy:
```
Admin > Co-admin (with permission) > Co-admin (without permission) > Student
```

### 3. Video Formats:
```
✅ Allowed: MP4, WEBM
❌ Not Allowed: AVI, MOV, MKV, FLV
```

### 4. File Size Limits:
```
Max: 500MB
Recommended: 100-200MB (compress करें)
```

### 5. Database Tables:
```
profiles → User information
co_admin_permissions → Permission settings
live_video_classes_categories → Categories
live_video_classes → Live classes
live_class_assignments → Student assignments
```

---

## 📞 SUPPORT

अगर फिर भी problem है:

**1. Console Errors Check करें:**
```
F12 → Console tab
Red errors को screenshot लें
```

**2. Network Errors Check करें:**
```
F12 → Network tab
Failed requests को check करें
```

**3. Database Check करें:**
```
Supabase Dashboard → Table Editor
Data properly save हो रहा है?
```

**4. Documentation पढ़ें:**
```
LIVE_CLASSES_FIXES_COMPLETE.md
LIVE_CLASSES_USER_GUIDE.md
```

---

## ✅ SUCCESS INDICATORS

**सब कुछ सही काम कर रहा है अगर:**

✅ Admin category बना सकता है
✅ Category dropdown में दिखता है
✅ Live class बना सकता है
✅ Video upload हो जाता है
✅ Students को class दिखता है
✅ Video play होता है (app के अंदर)
✅ No permission errors
✅ No console errors

---

**🎉 अब आप Live Classes Module पूरी तरह use कर सकते हैं!**
