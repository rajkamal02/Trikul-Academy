# 📚 LIVE CLASSES USER GUIDE

## 🎯 Overview
This guide explains how to use the Live Classes feature and understand category permissions.

---

## 🔐 PERMISSION REQUIREMENTS

### Who Can Create Categories?

**✅ Admin**
- Full access to create, edit, and delete categories
- No permission restrictions

**✅ Co-admin (with permission)**
- Must have `can_manage_live_classes` permission enabled
- If permission is enabled, can create categories
- If permission is disabled, cannot access Live Classes module

**❌ Student**
- Cannot create or manage categories
- Can only view live classes

---

## 📋 HOW TO USE LIVE CLASSES

### STEP 1: Create a Category First

**Why?** Every live class must belong to a category. You cannot create a live class without a category.

**How to Create Category:**

1. **Login as Admin or Co-admin** (with `can_manage_live_classes` permission)

2. **Navigate to Live Classes**
   - Admin Panel → Live Classes

3. **Go to Categories Tab**
   - Click on "Categories" tab at the top

4. **Click "Create Category"**
   - A dialog will open

5. **Fill in Category Details:**
   - **Name** (Required): e.g., "Mathematics", "Physics", "English"
   - **Description** (Optional): Brief description of the category
   - **Display Order** (Optional): Number to control sort order (0, 1, 2, etc.)
   - **Enabled**: Toggle ON to make category active

6. **Click "Save"**
   - ✅ Success message will appear
   - ✅ Category will appear in the list immediately
   - ✅ Category will be available in dropdown when creating live class

**Example Categories:**
- Mathematics
- Physics
- Chemistry
- English
- General Knowledge
- Current Affairs

---

### STEP 2: Create a Live Class

**After creating at least one category**, you can create live classes.

**How to Create Live Class:**

1. **Go to "Live Classes" Tab**
   - Click on "Live Classes" tab

2. **Click "Create Live Class"**
   - A dialog will open

3. **Fill in Live Class Details:**

   **Basic Information:**
   - **Category** (Required): Select from dropdown (categories you created)
   - **Title** (Required): e.g., "Algebra Basics - Chapter 1"
   - **Description** (Optional): Brief description of the class

   **Video Settings:**
   - **Video URL**: YouTube video link
     - Example: `https://www.youtube.com/watch?v=VIDEO_ID`
     - Or: `https://youtu.be/VIDEO_ID`
   - **Scheduled Date & Time**: When the class will start

   **Status Toggles:**
   - **Currently Live**: Toggle ON if class is happening now
   - **Recorded**: Toggle ON if this is a recorded session
   - **Save Recording**: Toggle ON to keep recording after live ends
   - **Comments Enabled**: Toggle ON to allow student comments
   - **Is Enabled**: Toggle ON to make class visible to students

   **Payment Settings:**
   - **Is Paid**: Toggle ON if students must pay
   - **Price**: Enter amount (e.g., 299)

   **Assignment:**
   - **Assign to All Students**: All students can access
   - **Assign to Selected Students**: Only specific students

4. **Click "Save"**
   - ✅ Live class will be created
   - ✅ Students can now see it (if enabled)

---

## 🎥 LIVE CLASS FEATURES EXPLAINED

### 1. **Currently Live** 🔴
- Toggle this ON when class is happening NOW
- Students will see a pulsing "LIVE 🔴" badge
- Video will play in real-time

### 2. **Scheduled Classes** ⏰
- Set a future date/time
- Students will see countdown timer
- Shows "Starts in 2h 30m" format
- Auto-updates every second

### 3. **Recorded Classes** 📹
- Toggle "Recorded" ON for past classes
- Students can watch anytime
- No countdown timer shown

### 4. **Comments** 💬
- Enable to allow student comments
- Students can post questions during live
- Admin can delete inappropriate comments

### 5. **Payment** 💰
- Toggle "Is Paid" ON to require payment
- Set price amount
- Students see lock icon 🔒
- Must purchase to access

---

## 🚨 COMMON ISSUES & SOLUTIONS

### Issue 1: "Cannot Create Live Class - No Categories Available"

**Problem**: Dropdown is empty when trying to create live class

**Solution**:
1. Go to "Categories" tab first
2. Create at least one category
3. Return to "Live Classes" tab
4. Category will now appear in dropdown

---

### Issue 2: "Category Not Saving"

**Problem**: Click "Save" but category doesn't appear

**Possible Causes & Solutions**:

**A. Empty Category Name**
- ✅ Solution: Enter a category name (required field)
- Error message will show: "Category name is required"

**B. No Permission**
- ✅ Solution: Check if you have `can_manage_live_classes` permission
- Only Admin or Co-admin with permission can create categories

**C. Network Error**
- ✅ Solution: Check internet connection
- Try again after a few seconds

**D. Database Error**
- ✅ Solution: Check console for errors
- Contact administrator if problem persists

---

### Issue 3: "Live Classes Not Showing in Navigation"

**Problem**: Cannot see "Live Classes" menu item

**Solution**:

**For Admin:**
- Should always be visible
- If not, refresh the page

**For Co-admin:**
- Check if `can_manage_live_classes` permission is enabled
- Ask Admin to enable permission
- Logout and login again

**For Student:**
- Live Classes should be visible in student menu
- If not, refresh the page

---

### Issue 4: "Video Not Playing"

**Problem**: Video shows blank screen

**Possible Causes & Solutions**:

**A. Class is Scheduled (Not Live Yet)**
- ✅ Students will see countdown timer
- ✅ Shows "Starts in X hours"
- ✅ Video will play when class goes live

**B. No Video URL**
- ✅ Admin: Add YouTube video URL
- ✅ Make sure URL is correct format

**C. Class Not Enabled**
- ✅ Admin: Toggle "Is Enabled" ON
- ✅ Save the changes

**D. Student Doesn't Have Access**
- ✅ Admin: Check if student is assigned
- ✅ Or toggle "Assign to All Students"

**E. Paid Content Not Purchased**
- ✅ Student must purchase access first
- ✅ Or Admin can make it free

---

## 📊 PERMISSION MATRIX

| Action | Admin | Co-admin (with permission) | Co-admin (without permission) | Student |
|--------|-------|---------------------------|------------------------------|---------|
| View Live Classes Menu | ✅ | ✅ | ❌ | ✅ |
| Create Category | ✅ | ✅ | ❌ | ❌ |
| Edit Category | ✅ | ✅ | ❌ | ❌ |
| Delete Category | ✅ | ✅ | ❌ | ❌ |
| Create Live Class | ✅ | ✅ | ❌ | ❌ |
| Edit Live Class | ✅ | ✅ | ❌ | ❌ |
| Delete Live Class | ✅ | ✅ | ❌ | ❌ |
| View Live Classes | ✅ | ✅ | ❌ | ✅ |
| Post Comments | ❌ | ❌ | ❌ | ✅ |
| Delete Comments | ✅ | ✅ | ❌ | ❌ |

---

## 🎓 STEP-BY-STEP TUTORIAL

### Tutorial 1: Creating Your First Live Class

**Step 1: Create Category**
```
1. Login as Admin
2. Go to: Admin Panel → Live Classes
3. Click: "Categories" tab
4. Click: "Create Category" button
5. Enter:
   - Name: "Mathematics"
   - Description: "Math classes for all grades"
   - Display Order: 1
   - Enabled: ON
6. Click: "Save"
7. ✅ Category created!
```

**Step 2: Create Live Class**
```
1. Click: "Live Classes" tab
2. Click: "Create Live Class" button
3. Enter:
   - Category: Select "Mathematics"
   - Title: "Algebra Basics - Chapter 1"
   - Description: "Introduction to algebra"
   - Video URL: https://www.youtube.com/watch?v=YOUR_VIDEO_ID
   - Scheduled: Select date and time
   - Currently Live: OFF (if scheduled for future)
   - Comments Enabled: ON
   - Is Enabled: ON
   - Is Paid: OFF (free class)
   - Assign to All Students: ON
4. Click: "Save"
5. ✅ Live class created!
```

**Step 3: Students Can Now Access**
```
1. Student logs in
2. Goes to: Student Dashboard → Live Classes
3. Sees: "Algebra Basics - Chapter 1"
4. Sees: Countdown timer (if scheduled)
5. Can: Click to view when live
```

---

### Tutorial 2: Starting a Live Class

**When It's Time to Go Live:**

```
1. Admin goes to: Live Classes
2. Finds the scheduled class
3. Clicks: Edit button
4. Toggles: "Currently Live" ON
5. Clicks: "Save"
6. ✅ Students now see "LIVE 🔴" badge
7. ✅ Video starts playing
```

**After Live Class Ends:**

```
1. Admin edits the class
2. Toggles: "Currently Live" OFF
3. Toggles: "Recorded" ON (if you want to keep it)
4. Clicks: "Save"
5. ✅ Class is now available as recorded
```

---

### Tutorial 3: Creating Paid Live Class

```
1. Create live class as usual
2. In Payment Settings:
   - Toggle "Is Paid" ON
   - Enter Price: 299
3. Click: "Save"
4. ✅ Students will see lock icon 🔒
5. ✅ Must purchase to access
```

---

## 💡 BEST PRACTICES

### 1. **Organize Categories Properly**
- Create categories by subject (Math, Physics, etc.)
- Or by grade level (Class 10, Class 12, etc.)
- Or by topic (Algebra, Geometry, etc.)
- Use display order to sort them

### 2. **Schedule Classes in Advance**
- Set scheduled date/time
- Students can see countdown
- Better planning and attendance

### 3. **Use Descriptive Titles**
- ✅ Good: "Algebra Basics - Chapter 1 - Linear Equations"
- ❌ Bad: "Math Class 1"

### 4. **Enable Comments for Live Classes**
- Students can ask questions
- More interactive experience
- Monitor and delete spam

### 5. **Test Before Going Live**
- Create a test category
- Create a test live class
- Check if video plays correctly
- Delete test data after verification

---

## 🔧 TROUBLESHOOTING CHECKLIST

Before asking for help, check:

- [ ] Have you created at least one category?
- [ ] Is the category enabled?
- [ ] Is the live class enabled?
- [ ] Do you have the correct permission (co-admin)?
- [ ] Is the video URL correct?
- [ ] Is the student assigned to the class?
- [ ] If paid, has the student purchased access?
- [ ] Have you refreshed the page?
- [ ] Are you logged in with the correct role?

---

## 📞 GETTING HELP

If you still have issues:

1. **Check Console Logs**
   - Press F12 in browser
   - Look for red errors
   - Take screenshot

2. **Check Error Messages**
   - Read the toast notification
   - Note the exact error message

3. **Contact Administrator**
   - Provide error message
   - Provide steps you took
   - Provide screenshots

---

## ✅ QUICK REFERENCE

### Creating Category:
```
Admin Panel → Live Classes → Categories → Create Category
→ Enter Name → Save
```

### Creating Live Class:
```
Admin Panel → Live Classes → Live Classes → Create Live Class
→ Select Category → Enter Details → Save
```

### Starting Live:
```
Edit Live Class → Toggle "Currently Live" ON → Save
```

### Making Class Free:
```
Edit Live Class → Toggle "Is Paid" OFF → Save
```

### Making Class Paid:
```
Edit Live Class → Toggle "Is Paid" ON → Enter Price → Save
```

---

## 🎉 SUCCESS!

You now know how to:
- ✅ Create categories
- ✅ Create live classes
- ✅ Schedule classes
- ✅ Start live sessions
- ✅ Manage payments
- ✅ Handle permissions
- ✅ Troubleshoot issues

**Happy Teaching! 🎓**
