# Secure PDF Viewer - Quick Testing Guide

## 🎯 What Was Fixed

### Before
- ❌ Error: "Unable to load PDF. Please try again later"
- ❌ Any authenticated user could access PDFs
- ❌ No enrollment verification
- ❌ Iframe parameters broke PDF loading

### After
- ✅ PDFs load inline successfully
- ✅ Only enrolled students can access
- ✅ Database-level access control
- ✅ Clear error messages
- ✅ Prominent warning banner

## 🧪 Testing Scenarios

### Scenario 1: Enrolled Student (Should Work ✅)
**Prerequisites:**
- Student account with active enrollment
- Check `course_enrollments` table: `is_active = true`

**Steps:**
1. Log in as enrolled student
2. Navigate to Browse Content
3. Select any Subject → Chapter → Topic
4. Click on "PDFs" tab
5. Observe loading message: "Loading secure PDF viewer... Verifying access permissions..."
6. PDF should load inline in viewer

**Expected Result:**
- ✅ Warning banner at top: "⚠️ This PDF is protected..."
- ✅ PDF displays in iframe
- ✅ Can scroll through PDF
- ✅ Right-click disabled
- ✅ Cannot select text
- ✅ Ctrl+S, Ctrl+P, Ctrl+U disabled
- ✅ Watermark visible

### Scenario 2: Non-Enrolled Student (Should Fail ❌)
**Prerequisites:**
- Student account WITHOUT active enrollment
- Check `course_enrollments` table: No records OR `is_active = false`

**Steps:**
1. Log in as non-enrolled student
2. Navigate to Browse Content
3. Select any Subject → Chapter → Topic
4. Click on "PDFs" tab
5. Observe loading message

**Expected Result:**
- ❌ Error message: "You need to be enrolled in a course to access this content. Please contact your administrator."
- ✅ "Try Again" button visible
- ✅ Can click back to browse content

### Scenario 3: Admin/Co-Admin (Should Work ✅)
**Prerequisites:**
- Admin or Co-Admin account

**Steps:**
1. Log in as admin/co-admin
2. Navigate to Browse Content
3. Select any Subject → Chapter → Topic
4. Click on "PDFs" tab

**Expected Result:**
- ✅ PDF loads immediately (no enrollment check)
- ✅ All protections still apply
- ✅ Warning banner visible

### Scenario 4: Unauthenticated User (Should Fail ❌)
**Prerequisites:**
- Not logged in

**Steps:**
1. Try to access PDF URL directly

**Expected Result:**
- ❌ Redirected to login page
- ❌ Cannot access PDF

## 🔒 Security Testing

### Test 1: Right-Click Protection
1. Load PDF as enrolled student
2. Try to right-click on PDF
3. **Expected:** Context menu does NOT appear

### Test 2: Text Selection
1. Load PDF as enrolled student
2. Try to select text in PDF
3. **Expected:** Text selection is disabled

### Test 3: Keyboard Shortcuts
1. Load PDF as enrolled student
2. Try these shortcuts:
   - Ctrl+S (Save)
   - Ctrl+P (Print)
   - Ctrl+U (View Source)
   - PrintScreen
3. **Expected:** All shortcuts are blocked

### Test 4: Copy/Paste
1. Load PDF as enrolled student
2. Try to copy text (Ctrl+C)
3. **Expected:** Copy is disabled

### Test 5: Watermark
1. Load PDF as enrolled student
2. Look for watermark overlay
3. **Expected:** User name/email visible on PDF

## 📱 Mobile Testing

### Test on Mobile Device
1. Open app on mobile browser
2. Log in as enrolled student
3. Navigate to PDF content
4. **Expected:**
   - PDF loads inline
   - Height: 600px (mobile)
   - Warning banner visible
   - Can scroll PDF
   - Touch interactions work
   - No download prompt

## 🔧 Database Verification

### Check Enrollment Status
```sql
-- Check if user has active enrollment
SELECT * FROM course_enrollments 
WHERE user_id = 'USER_ID_HERE' 
AND is_active = true;
```

### Check User Role
```sql
-- Check user role
SELECT id, email, role FROM profiles 
WHERE id = 'USER_ID_HERE';
```

### Test Access Function
```sql
-- Test the helper function
SELECT check_pdf_access('USER_ID_HERE');
-- Should return TRUE for enrolled students, admins, co-admins
-- Should return FALSE for non-enrolled students
```

## 🐛 Troubleshooting

### Issue: PDF Not Loading
**Check:**
1. Browser console for errors
2. Network tab for 403/404 errors
3. User enrollment status
4. Storage bucket permissions

**Solution:**
- Verify user has active enrollment
- Check signed URL generation
- Verify storage policies applied

### Issue: Access Denied Error
**Check:**
1. `course_enrollments` table
2. `is_active` field value
3. User role in `profiles` table

**Solution:**
- Create enrollment record
- Set `is_active = true`
- Verify user role is 'student'

### Issue: Iframe Not Displaying
**Check:**
1. Browser PDF viewer settings
2. Content-Type header
3. CORS settings

**Solution:**
- Enable PDF viewer in browser
- Check signed URL validity
- Verify CORS headers

## 📊 Test Results Template

```
Date: ___________
Tester: ___________

Scenario 1 (Enrolled Student):
- [ ] PDF loads inline
- [ ] Warning banner visible
- [ ] Right-click disabled
- [ ] Text selection disabled
- [ ] Keyboard shortcuts disabled
- [ ] Watermark visible

Scenario 2 (Non-Enrolled Student):
- [ ] Access denied message shown
- [ ] Retry button works
- [ ] Error message clear

Scenario 3 (Admin):
- [ ] PDF loads immediately
- [ ] All protections work

Security Tests:
- [ ] Right-click blocked
- [ ] Text selection blocked
- [ ] Ctrl+S blocked
- [ ] Ctrl+P blocked
- [ ] Ctrl+U blocked
- [ ] PrintScreen blocked

Mobile Tests:
- [ ] PDF loads on mobile
- [ ] Responsive height
- [ ] Touch interactions work
- [ ] No download prompt

Issues Found:
_______________________________
_______________________________
_______________________________
```

## ✅ Success Criteria

All tests should pass:
- ✅ Enrolled students can view PDFs
- ✅ Non-enrolled students see access denied
- ✅ Admins have full access
- ✅ PDFs display inline (no download)
- ✅ Warning banner is prominent
- ✅ All protections work
- ✅ Mobile responsive
- ✅ Clear error messages

## 📞 Support

If issues persist:
1. Check browser console logs
2. Verify database enrollment records
3. Test with different user accounts
4. Review SECURE_PDF_VIEWER_GUIDE.md
5. Check storage bucket permissions
