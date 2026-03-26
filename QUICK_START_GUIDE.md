# TRIKUL ACADEMY - Quick Start Guide
## For Immediate Testing

---

## 🚀 QUICK START (5 Minutes)

### Step 1: Start the Application
```bash
cd /workspace/app-915j0x0mrvup
npm run dev
```

### Step 2: Open in Browser
```
http://localhost:5173
```

### Step 3: Test Student Login
```
1. You'll see the login page with 3 tabs
2. "Student" tab is selected by default
3. Enter any name (e.g., "John Doe")
4. Click "Start Learning"
5. ✅ You're now in the student dashboard
6. ✅ Look for chatbot icon (💬) in bottom-right corner
```

### Step 4: Test Chatbot
```
1. Click the chatbot icon (💬)
2. Type "help" and press Enter
3. ✅ You'll see 4 numbered options
4. ✅ Input box is still visible
5. Type "1" and press Enter
6. ✅ You'll see solution for "Study Plan Issue"
7. ✅ Input box is still visible
```

### Step 5: Test Admin Login
```
1. Logout (top-right corner)
2. Click "Admin" tab
3. Enter username: admin
4. Enter password: admin123
5. Click "Sign In as Admin"
6. ✅ You're now in the admin dashboard
7. ✅ No chatbot icon visible
```

---

## 📋 WHAT TO LOOK FOR

### Login Page
✅ Three clear tabs: Student, Admin, Co-Admin
✅ Student tab: Only name field (no password)
✅ Admin tab: Username + Password fields
✅ Co-Admin tab: Username + Password fields
✅ Clear instructions under each form

### Student Dashboard
✅ Redirects to /student
✅ Chatbot icon visible (bottom-right)
✅ Can browse content
✅ Can ask doubts
✅ Can bookmark topics

### Admin Dashboard
✅ Redirects to /admin
✅ NO chatbot icon
✅ Can manage subjects
✅ Can manage users
✅ Can answer doubts

### Chatbot Behavior
✅ Opens when clicked
✅ Shows welcome message
✅ "help" command shows 4 numbered options
✅ Input box ALWAYS visible (never disappears)
✅ Typing 1-4 shows specific solutions
✅ Language toggle works (English/Hindi)
✅ Reset button clears chat

### Role-Based Access
✅ Student cannot access /admin (auto-redirects to /student)
✅ Admin cannot access /student (auto-redirects to /admin)
✅ Co-admin cannot access /student (auto-redirects to /admin)

---

## 🎯 KEY FEATURES TO TEST

### Feature 1: Student Login (No Password)
```
Test: Can student login with just name?
Steps:
1. Go to login page
2. Enter name: "Test User"
3. Click "Start Learning"
Expected: Redirects to /student dashboard
```

### Feature 2: Chatbot Help Command
```
Test: Does help command show numbered options?
Steps:
1. Login as student
2. Open chatbot
3. Type "help"
Expected: Shows options 1-4, input box still visible
```

### Feature 3: Chatbot Input Box
```
Test: Does input box stay visible?
Steps:
1. Open chatbot
2. Type "help"
3. Look at bottom of chatbot window
Expected: Input box and send button visible
```

### Feature 4: Chatbot Visibility
```
Test: Is chatbot only visible to students?
Steps:
1. Login as student → Should see chatbot icon
2. Logout
3. Login as admin → Should NOT see chatbot icon
Expected: Chatbot only for students
```

### Feature 5: Role-Based Redirect
```
Test: Does each role go to correct dashboard?
Steps:
1. Login as student → Should go to /student
2. Logout
3. Login as admin → Should go to /admin
Expected: Correct dashboard for each role
```

---

## 🐛 TROUBLESHOOTING

### Issue: Login page doesn't show 3 tabs
**Solution**: Clear browser cache and refresh (Ctrl+Shift+R)

### Issue: Chatbot icon not visible for student
**Solution**: 
1. Check you're logged in as student (not admin)
2. Refresh the page
3. Check browser console for errors

### Issue: Input box disappears in chatbot
**Solution**: This should be fixed. If it still happens:
1. Check browser console for errors
2. Try different browser
3. Clear cache and refresh

### Issue: Admin login doesn't work
**Solution**: 
1. Make sure you're using the correct credentials
2. First user to sign up becomes admin automatically
3. Or manually create admin in database

### Issue: Student can access /admin
**Solution**: This should not happen. If it does:
1. Check RouteGuard is working
2. Check profile.role is set correctly
3. Clear browser cache and re-login

---

## 📞 NEED HELP?

### Documentation Files
1. **IMPLEMENTATION_SUMMARY.md** - Overview of changes
2. **ROLE_BASED_LOGIN_IMPLEMENTATION.md** - Technical details
3. **LOGIN_PAGE_VISUAL_GUIDE.md** - Visual diagrams

### Check Logs
```bash
# Browser console (F12)
# Look for errors in red

# Terminal where npm run dev is running
# Look for compilation errors
```

### Verify Database
```sql
-- Check if co-admin role exists
SELECT enum_range(NULL::user_role);

-- Check user roles
SELECT username, role FROM profiles;
```

---

## ✅ SUCCESS CRITERIA

You'll know everything is working when:

- [x] Login page shows 3 tabs (Student, Admin, Co-Admin)
- [x] Student can login with name only (no password)
- [x] Admin can login with username + password
- [x] Student sees chatbot icon
- [x] Admin does NOT see chatbot icon
- [x] Chatbot "help" command shows 4 options
- [x] Chatbot input box never disappears
- [x] Typing 1-4 in chatbot shows solutions
- [x] Student cannot access /admin routes
- [x] Admin cannot access /student routes

---

## 🎉 CONGRATULATIONS!

If all the above tests pass, the implementation is successful!

**What you now have:**
- ✅ Three-role authentication system
- ✅ Intuitive login page with clear options
- ✅ Role-based access control
- ✅ Fixed chatbot with help command
- ✅ Chatbot only visible to students

**Next steps:**
1. Create co-admin accounts (admin can do this)
2. Add more content (subjects, chapters, topics)
3. Customize chatbot responses if needed
4. Deploy to production

---

**© 2026 TRIKUL ACADEMY - All Rights Reserved**
