# 🔍 LIVE CLASSES - DEBUGGING GUIDE (हिंदी में)

## आपकी समस्याओं का तुरंत समाधान

---

## 🎯 PROBLEM 1: Video Upload Option नहीं दिख रहा

### ✅ SOLUTION (Step-by-Step Screenshots के साथ):

**Step 1: Live Classes Page खोलें**
```
URL: /admin/live-classes
या
Left Sidebar → "Live Classes" click करें
```

**Step 2: "Create Live Class" Button ढूंढें**
```
Location: Page के top-right corner में
Button text: "Create Live Class"
Icon: Plus (+) icon
```

**Step 3: Button Click करें**
```
एक dialog box खुलेगा
Title: "Create Live Class"
```

**Step 4: Dialog Box में SCROLL DOWN करें** ⬇️
```
⚠️ IMPORTANT: Dialog box scrollable है!

आपको नीचे scroll करना होगा:
1. Category field
2. Title field
3. Description field
4. Video URL field
5. ⬇️ SCROLL DOWN ⬇️
6. 📹 "Upload Recorded Video (Optional)" ← YE YAHAN HAI!
7. Scheduled Date field
8. Toggles (Currently Live, Recorded, etc.)
```

**Visual Guide:**
```
┌────────────────────────────────────────┐
│ Create Live Class               [X]    │ ← Dialog Header
├────────────────────────────────────────┤
│                                        │
│ Category *                             │
│ [Select Category ▼]                    │
│                                        │
│ Title *                                │
│ [Enter title]                          │
│                                        │
│ Description                            │
│ [Enter description]                    │
│                                        │
│ Video URL (YouTube/Embed)              │
│ [https://youtube.com/watch?v=...]      │
│                                        │
│ ════════════════════════════════       │
│ ⬇️ SCROLL DOWN KARO! ⬇️                 │
│ ════════════════════════════════       │
│                                        │
│ 📹 Upload Recorded Video (Optional)    │ ← YE SECTION!
│ ┌────────────────────────────────────┐ │
│ │ [Choose File] No file chosen       │ │
│ └────────────────────────────────────┘ │
│ Upload MP4 or WEBM video file          │
│ (max 500MB). This will play inside     │
│ the app.                               │
│                                        │
│ Scheduled Date & Time                  │
│ [2026-01-20 10:00]                     │
│                                        │
│ ⚙️ Settings:                            │
│ □ Currently Live                       │
│ □ Recorded                             │
│ ☑ Comments Enabled                     │
│ ☑ Is Enabled                           │
│ ☑ Assign to All Students               │
│                                        │
│ [Cancel]  [Save]                       │
└────────────────────────────────────────┘
```

### अगर फिर भी नहीं दिख रहा:

**Check 1: Browser Zoom**
```
Ctrl + 0 (zero) press करें
Zoom 100% होना चाहिए
```

**Check 2: Dialog Height**
```
Dialog box की height कम हो सकती है
Mouse wheel से scroll करें
या
Keyboard के Arrow Down key use करें
```

**Check 3: Browser Console**
```
F12 press करें
Console tab खोलें
Koi red error hai?
Screenshot लें और check करें
```

---

## 🔐 PROBLEM 2: Permission Error आ रहा है

### Error Message:
```
❌ "Failed to create category. Please check permissions."
```

### ✅ SOLUTION (Complete Flow):

**Step 1: अपना Role Check करें**

**Method 1: Browser Console**
```javascript
// F12 press करें → Console tab

// Type करें:
localStorage.getItem('sb-app-915j0x0mrvup-auth-token')

// Output में देखें:
{
  "user": {
    "email": "your-email@example.com",
    "user_metadata": {
      "role": "admin"  ← YE DEKHO!
    }
  }
}
```

**Method 2: Network Tab**
```
F12 → Network tab
Koi bhi API call click करें
Headers section में:
Authorization: Bearer eyJ... ← Token
Payload में:
role: "admin" ← YE DEKHO!
```

**Method 3: Database Query**
```sql
-- Supabase Dashboard → SQL Editor

SELECT 
  email,
  role,
  full_name
FROM profiles
WHERE email = 'your-email@example.com';

-- Result:
-- email: your-email@example.com
-- role: admin ← YE DEKHO!
-- full_name: Your Name
```

---

**Step 2: अगर Role = "admin" है**

**तो Permission Error क्यों आ रहा है?**

**Possible Reasons:**

**A. Auth Token Expired**
```
Solution:
1. Logout करें
2. फिर से Login करें
3. Token refresh हो जाएगा
```

**B. Database Connection Issue**
```
Solution:
1. Internet connection check करें
2. Supabase status check करें
3. Browser refresh करें (F5)
```

**C. RLS Policy Issue**
```
Solution:
Database में policy check करें (नीचे देखें)
```

---

**Step 3: अगर Role = "co-admin" है**

**तो आपको Permission चाहिए!**

**Permission कैसे मिलेगी:**

**Option A: Main Admin से Request करें**
```
Main Admin को message करें:
"Mujhe Live Classes manage karne ki permission chahiye.
Please enable 'Manage Live Video Classes' permission."
```

**Option B: Main Admin ये Steps Follow करेगा**
```
1. Login करेगा (Main Admin account से)
2. Dashboard → Users Management
3. आपका email/name search करेगा
4. Edit button click करेगा
5. Permissions section में:
   ☑ Manage Live Video Classes ← YE ENABLE KAREGA
6. Save button click करेगा
```

**Option C: Database से Directly Enable करें (Advanced)**
```sql
-- Supabase Dashboard → SQL Editor
-- ⚠️ ONLY MAIN ADMIN CAN DO THIS!

-- Step 1: अपनी ID ढूंढें
SELECT id, email, role 
FROM profiles 
WHERE email = 'your-email@example.com';

-- Step 2: Permission enable करें
INSERT INTO co_admin_permissions (
  co_admin_id,
  can_manage_live_classes
)
VALUES (
  'your-user-id-from-step-1',
  true
)
ON CONFLICT (co_admin_id) 
DO UPDATE SET can_manage_live_classes = true;

-- Step 3: Verify करें
SELECT 
  p.email,
  p.role,
  cap.can_manage_live_classes
FROM profiles p
LEFT JOIN co_admin_permissions cap ON p.id = cap.co_admin_id
WHERE p.email = 'your-email@example.com';

-- Result:
-- email: your-email@example.com
-- role: co-admin
-- can_manage_live_classes: true ← YE TRUE HONA CHAHIYE!
```

---

**Step 4: Permission मिलने के बाद**

```
1. Logout करें (Important!)
2. Browser cache clear करें (Optional but recommended)
3. फिर से Login करें
4. Live Classes page खोलें
5. Category create करने की कोशिश करें
6. ✅ Ab kaam karega!
```

---

## 🗄️ PROBLEM 3: Backend Logic समझना है

### Complete Flow Diagram:

```
┌─────────────────────────────────────────────────────────────┐
│                    USER CLICKS "CREATE CATEGORY"            │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│  FRONTEND (Browser)                                         │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ Function: handleSaveCategory()                        │  │
│  │                                                       │  │
│  │ const data = {                                        │  │
│  │   name: "Mathematics",                                │  │
│  │   description: "Math classes",                        │  │
│  │   is_enabled: true                                    │  │
│  │ }                                                     │  │
│  │                                                       │  │
│  │ const result = await createLiveClassCategory(data)    │  │
│  └───────────────────────────────────────────────────────┘  │
└────────────────────────┬────────────────────────────────────┘
                         │
                         │ API Call
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│  API LAYER (src/db/api.ts)                                  │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ export async function createLiveClassCategory(data) { │  │
│  │                                                       │  │
│  │   const { data: result, error } = await supabase     │  │
│  │     .from('live_video_classes_categories')           │  │
│  │     .insert(data)                                     │  │
│  │     .select()                                         │  │
│  │     .single();                                        │  │
│  │                                                       │  │
│  │   if (error) throw error;                            │  │
│  │   return result;                                      │  │
│  │ }                                                     │  │
│  └───────────────────────────────────────────────────────┘  │
└────────────────────────┬────────────────────────────────────┘
                         │
                         │ HTTP POST Request
                         │ Headers: { Authorization: "Bearer token..." }
                         │ Body: { name, description, is_enabled }
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│  SUPABASE BACKEND                                           │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ Step 1: Verify JWT Token                             │  │
│  │   ✓ Token valid hai?                                  │  │
│  │   ✓ Token expired to nahi?                            │  │
│  │   ✓ User logged in hai?                               │  │
│  │                                                       │  │
│  │ Step 2: Extract User Info                            │  │
│  │   user_id = auth.uid()                                │  │
│  │   user_email = auth.email()                           │  │
│  └───────────────────────────────────────────────────────┘  │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│  RLS POLICY CHECK (Row Level Security)                     │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ Policy: "Admins can insert categories"                │  │
│  │                                                       │  │
│  │ WITH CHECK (                                          │  │
│  │   -- Check 1: Is user an admin?                      │  │
│  │   auth.uid() IN (                                     │  │
│  │     SELECT id FROM profiles                           │  │
│  │     WHERE role = 'admin'                              │  │
│  │   )                                                   │  │
│  │   OR                                                  │  │
│  │   -- Check 2: Is user co-admin with permission?      │  │
│  │   auth.uid() IN (                                     │  │
│  │     SELECT co_admin_id                                │  │
│  │     FROM co_admin_permissions                         │  │
│  │     WHERE can_manage_live_classes = true              │  │
│  │   )                                                   │  │
│  │ )                                                     │  │
│  └───────────────────────────────────────────────────────┘  │
│                                                             │
│  IF condition = TRUE:                                       │
│    ✅ Allow INSERT                                           │
│    Continue to next step                                    │
│                                                             │
│  IF condition = FALSE:                                      │
│    ❌ Deny INSERT                                            │
│    Return error: "Permission denied"                        │
└────────────────────────┬────────────────────────────────────┘
                         │
                         │ (If allowed)
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│  DATABASE INSERT                                            │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ INSERT INTO live_video_classes_categories             │  │
│  │ (id, name, description, is_enabled, created_at)       │  │
│  │ VALUES (                                              │  │
│  │   gen_random_uuid(),                                  │  │
│  │   'Mathematics',                                      │  │
│  │   'Math classes',                                     │  │
│  │   true,                                               │  │
│  │   now()                                               │  │
│  │ )                                                     │  │
│  │ RETURNING *;                                          │  │
│  └───────────────────────────────────────────────────────┘  │
└────────────────────────┬────────────────────────────────────┘
                         │
                         │ Return inserted row
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│  RESPONSE TO FRONTEND                                       │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ Success Response:                                     │  │
│  │ {                                                     │  │
│  │   data: {                                             │  │
│  │     id: "uuid-here",                                  │  │
│  │     name: "Mathematics",                              │  │
│  │     description: "Math classes",                      │  │
│  │     is_enabled: true,                                 │  │
│  │     created_at: "2026-01-19T..."                      │  │
│  │   },                                                  │  │
│  │   error: null                                         │  │
│  │ }                                                     │  │
│  └───────────────────────────────────────────────────────┘  │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│  FRONTEND HANDLES RESPONSE                                  │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ if (result) {                                         │  │
│  │   toast.success("Category created successfully")      │  │
│  │   loadCategories() // Refresh list                    │  │
│  │   closeDialog()                                       │  │
│  │ }                                                     │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

---

### Permission Check का Detail:

```sql
-- RLS Policy में ये check hota hai:

-- Check 1: User admin hai?
auth.uid() IN (
  SELECT id FROM profiles WHERE role = 'admin'
)

-- Example:
-- auth.uid() = '123-456-789'
-- Query result: ['123-456-789', '987-654-321']
-- Match found? YES → Allow ✅

-- Check 2: User co-admin hai with permission?
auth.uid() IN (
  SELECT co_admin_id 
  FROM co_admin_permissions 
  WHERE can_manage_live_classes = true
)

-- Example:
-- auth.uid() = '111-222-333'
-- Query result: ['111-222-333', '444-555-666']
-- Match found? YES → Allow ✅

-- If both checks fail → Deny ❌
```

---

## 🧪 TESTING CHECKLIST

### Test 1: Check Your Role

**Run in Browser Console:**
```javascript
// F12 → Console

// Get auth token
const token = localStorage.getItem('sb-app-915j0x0mrvup-auth-token');
const parsed = JSON.parse(token);
console.log('Your Role:', parsed.user.user_metadata.role);

// Expected output:
// Your Role: admin
// या
// Your Role: co-admin
```

---

### Test 2: Check Database Connection

**Run in Supabase SQL Editor:**
```sql
-- Test 1: Can you query profiles?
SELECT COUNT(*) FROM profiles;

-- Expected: Number > 0

-- Test 2: Can you find yourself?
SELECT email, role FROM profiles WHERE email = 'your-email@example.com';

-- Expected: Your email and role

-- Test 3: Check categories table
SELECT COUNT(*) FROM live_video_classes_categories;

-- Expected: Number (0 or more)
```

---

### Test 3: Check RLS Policies

**Run in Supabase SQL Editor:**
```sql
-- List all policies for categories table
SELECT 
  policyname,
  cmd,
  qual,
  with_check
FROM pg_policies
WHERE tablename = 'live_video_classes_categories';

-- Expected: 4 policies
-- 1. Anyone can view enabled categories (SELECT)
-- 2. Admins can insert categories (INSERT)
-- 3. Admins can update categories (UPDATE)
-- 4. Admins can delete categories (DELETE)
```

---

### Test 4: Manual Category Insert

**Run in Supabase SQL Editor (as Admin):**
```sql
-- Try to insert a test category
INSERT INTO live_video_classes_categories (name, description, is_enabled)
VALUES ('Test Category', 'Testing permissions', true)
RETURNING *;

-- If successful: ✅ Database and policies working
-- If error: ❌ Check error message
```

---

### Test 5: Check Co-Admin Permissions

**Run in Supabase SQL Editor:**
```sql
-- Check if co-admin has permission
SELECT 
  p.email,
  p.role,
  cap.can_manage_live_classes
FROM profiles p
LEFT JOIN co_admin_permissions cap ON p.id = cap.co_admin_id
WHERE p.email = 'co-admin-email@example.com';

-- Expected for co-admin with permission:
-- email: co-admin-email@example.com
-- role: co-admin
-- can_manage_live_classes: true

-- If can_manage_live_classes is NULL or false:
-- → Permission not granted!
```

---

## 📊 QUICK TROUBLESHOOTING TABLE

| Symptom | Possible Cause | Solution |
|---------|---------------|----------|
| Video upload option नहीं दिख रहा | Dialog में scroll नहीं किया | Dialog box में नीचे scroll करें |
| "Permission denied" error | Co-admin को permission नहीं मिली | Main admin से permission लें |
| Category dropdown empty | कोई category नहीं बनाई | पहले category बनाएं |
| Video upload fail | File size बड़ी है | 500MB से छोटी file use करें |
| Students को video नहीं दिख रहा | Class enabled नहीं है | "Is Enabled" toggle ON करें |
| Login के बाद भी permission error | Token expired | Logout करके फिर login करें |
| Database query fail | Internet issue | Connection check करें |
| RLS policy error | Policy missing | Migration run करें |

---

## ✅ FINAL CHECKLIST

**Category बनाने से पहले:**
- [ ] आप admin या co-admin (with permission) हैं
- [ ] Properly logged in हैं
- [ ] Internet connection stable है
- [ ] Browser console में कोई error नहीं है

**Live Class बनाने से पहले:**
- [ ] कम से कम एक category बनाया है
- [ ] Category enabled है
- [ ] Video URL या video file ready है
- [ ] Settings decide किए हैं (live/recorded/paid/free)

**Video Upload करने से पहले:**
- [ ] File MP4 या WEBM format में है
- [ ] File size 500MB से कम है
- [ ] Internet connection fast और stable है
- [ ] Dialog box में scroll down किया है

---

## 🎯 SUCCESS INDICATORS

**सब कुछ सही है अगर:**

✅ Login successful
✅ Live Classes page खुल रहा है
✅ Create Category button दिख रहा है
✅ Category बन रहा है (no permission error)
✅ Category dropdown में दिख रहा है
✅ Create Live Class button दिख रहा है
✅ Dialog box खुल रहा है
✅ Video upload option दिख रहा है (scroll करने पर)
✅ Video upload हो रहा है
✅ Live class save हो रहा है
✅ Students को दिख रहा है
✅ Video play हो रहा है

---

## 📞 अगर फिर भी Problem है

**Step 1: Screenshots लें**
```
1. Error message का screenshot
2. Browser console (F12) का screenshot
3. Network tab (F12) का screenshot
```

**Step 2: Information Collect करें**
```
1. आपका role (admin/co-admin)
2. Error message (exact text)
3. Kaunsa step fail ho raha hai
4. Browser name and version
```

**Step 3: Database Check करें**
```sql
-- Supabase Dashboard → SQL Editor

-- Your profile
SELECT * FROM profiles WHERE email = 'your-email@example.com';

-- Your permissions (if co-admin)
SELECT * FROM co_admin_permissions 
WHERE co_admin_id = (SELECT id FROM profiles WHERE email = 'your-email@example.com');

-- Existing categories
SELECT * FROM live_video_classes_categories;

-- RLS policies
SELECT * FROM pg_policies WHERE tablename = 'live_video_classes_categories';
```

---

**🎉 अब आप पूरी तरह समझ गए हैं कि Live Classes Module कैसे काम करता है!**
