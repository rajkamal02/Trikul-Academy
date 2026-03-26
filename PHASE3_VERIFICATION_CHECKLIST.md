# ✅ VERIFICATION CHECKLIST - Phase 3

Use this checklist to verify all Phase 3 features are working correctly.

---

## 🔍 PART 1: BACK BUTTONS

### Student Pages
- [ ] Go to `/student/current-affairs`
  - [ ] Back button visible at top-left
  - [ ] Clicking returns to `/student` dashboard
  - [ ] Works on desktop
  - [ ] Works on mobile

- [ ] Go to `/student/social-links`
  - [ ] Back button visible at top-left
  - [ ] Clicking returns to `/student` dashboard
  - [ ] Works on desktop
  - [ ] Works on mobile

- [ ] Go to `/student/live-classes`
  - [ ] Back button visible at top-left
  - [ ] Clicking returns to `/student` dashboard
  - [ ] Works on desktop
  - [ ] Works on mobile

- [ ] Go to `/student/notifications`
  - [ ] Back button visible at top-left
  - [ ] Clicking returns to `/student` dashboard
  - [ ] Works on desktop
  - [ ] Works on mobile

**Status**: ⬜ Not Tested | ✅ Passed | ❌ Failed

---

## 🔍 PART 2: IMAGE UPLOAD (CURRENT AFFAIRS)

### Admin Testing
- [ ] Login as Admin
- [ ] Go to `/admin/current-affairs`
- [ ] Click "Create New Post"
- [ ] Fill in title and content
- [ ] Click "Upload Images" button
- [ ] Select 1-5 images
- [ ] Verify image previews appear
- [ ] Try removing an image (click X)
- [ ] Click "Save"
- [ ] Verify post created successfully

### Co-admin Testing (with permission)
- [ ] Login as Co-admin (with `can_manage_current_affairs` permission)
- [ ] Go to `/admin/current-affairs`
- [ ] Verify can upload images
- [ ] Create post with images
- [ ] Verify post created successfully

### Co-admin Testing (without permission)
- [ ] Login as Co-admin (without `can_manage_current_affairs` permission)
- [ ] Verify "Current Affairs" not in navigation
- [ ] Cannot access `/admin/current-affairs`

### Student Testing
- [ ] Login as Student
- [ ] Go to `/student/current-affairs`
- [ ] Verify can see posts with images
- [ ] Verify images display correctly
- [ ] Cannot upload images

**Status**: ⬜ Not Tested | ✅ Passed | ❌ Failed

---

## 🔍 PART 3: CO-ADMIN CREATION

### Admin Testing
- [ ] Login as Admin
- [ ] Go to `/admin/users`
- [ ] Click "Create Co-Admin" tab
- [ ] Enter username: `testcoadmin`
- [ ] Enter password: `Test@123`
- [ ] Enter phone: `1234567890`
- [ ] Select some permissions (e.g., Manage Subjects, Manage Tests)
- [ ] Click "Create Co-Admin"
- [ ] Verify success message appears
- [ ] Verify no auto-login occurs
- [ ] Logout

### Co-admin Login Testing
- [ ] Login with co-admin credentials
  - Username: `testcoadmin@miaoda.com`
  - Password: `Test@123`
- [ ] Verify login successful
- [ ] Verify only permitted modules visible in navigation
- [ ] Try accessing unpermitted module (should be blocked)
- [ ] Logout

### Co-admin Cannot Create Co-admin
- [ ] Login as Co-admin
- [ ] Go to `/admin/users`
- [ ] Try to create another co-admin
- [ ] Verify error: "Only administrators can create co-admin accounts"

### Error Handling
- [ ] Try creating co-admin without username
- [ ] Verify error: "Username and password are required"
- [ ] Try creating co-admin with existing username
- [ ] Verify appropriate error message

**Status**: ⬜ Not Tested | ✅ Passed | ❌ Failed

---

## 🔍 PART 4: LIVE VIDEO CLASSES

### Admin - Category Management
- [ ] Login as Admin
- [ ] Go to `/admin/live-classes`
- [ ] Click "Categories" tab
- [ ] Click "Create Category"
- [ ] Enter name: `Test Category`
- [ ] Enter description
- [ ] Set display order
- [ ] Click "Save"
- [ ] Verify category created

### Admin - Create Live Class
- [ ] Go to "Live Classes" tab
- [ ] Click "Create Live Class"
- [ ] Select category
- [ ] Enter title: `Test Live Class`
- [ ] Enter description
- [ ] Enter video URL (YouTube)
- [ ] Set schedule date/time
- [ ] Toggle "Is Live" ON
- [ ] Toggle "Is Paid" ON
- [ ] Enter price: `299`
- [ ] Toggle "Comments Enabled" ON
- [ ] Select "Assign to All Students"
- [ ] Click "Save"
- [ ] Verify live class created

### Admin - Manage Comments
- [ ] View live class details
- [ ] Verify can see comments
- [ ] Toggle comments on/off
- [ ] Delete a comment
- [ ] Verify comment deleted

### Student - View Live Classes
- [ ] Login as Student
- [ ] Go to `/student/live-classes`
- [ ] Verify can see live classes
- [ ] Verify 🔴 LIVE badge shows for live sessions
- [ ] Verify 🔒 Lock icon shows for paid content
- [ ] Filter by category
- [ ] Verify filtering works

### Student - Join Live Class (Free)
- [ ] Click on a free live class
- [ ] Verify can view video
- [ ] Verify can see comments (if enabled)
- [ ] Post a comment
- [ ] Verify comment appears

### Student - Purchase Paid Content
- [ ] Click on a paid live class
- [ ] Verify lock icon and "Purchase" button
- [ ] Click "Purchase"
- [ ] Verify payment flow starts
- [ ] (Optional) Complete payment
- [ ] Verify access granted after payment

**Status**: ⬜ Not Tested | ✅ Passed | ❌ Failed

---

## 🔍 PART 5: PAYMENT CONTROL

### Admin - Global Settings
- [ ] Login as Admin
- [ ] Go to `/admin/payments`
- [ ] Toggle "Enable Payment System" ON
- [ ] Select payment provider
- [ ] Enter UPI ID
- [ ] Click "Save Settings"
- [ ] Verify settings saved

### Admin - Content Pricing
- [ ] Go to "Live Classes" pricing section
- [ ] Select a live class
- [ ] Toggle "Is Paid" ON
- [ ] Enter price
- [ ] Click "Save"
- [ ] Verify pricing saved

### Student - View Paid Content
- [ ] Login as Student
- [ ] Go to live classes or PDFs
- [ ] Verify lock icon shows on paid content
- [ ] Verify free content accessible
- [ ] Click on paid content
- [ ] Verify "Purchase" button appears

### Payment Methods
- [ ] Verify UPI option available
- [ ] Verify Google Pay option available
- [ ] Verify PhonePe option available
- [ ] Verify Net Banking option available

**Status**: ⬜ Not Tested | ✅ Passed | ❌ Failed

---

## 🔍 PART 6: NOTIFICATIONS

### Admin - Create Notification
- [ ] Login as Admin
- [ ] Go to `/admin/notifications`
- [ ] Click "Create Notification"
- [ ] Enter title: `Test Notification`
- [ ] Enter message
- [ ] Select type: `General`
- [ ] Toggle "Is Enabled" ON
- [ ] Click "Save"
- [ ] Verify notification created

### Admin - Schedule Notification
- [ ] Create another notification
- [ ] Set schedule date/time (future)
- [ ] Click "Save"
- [ ] Verify notification scheduled

### Admin - Edit/Delete Notification
- [ ] Click edit icon on a notification
- [ ] Modify title or message
- [ ] Click "Save"
- [ ] Verify changes saved
- [ ] Click delete icon
- [ ] Confirm deletion
- [ ] Verify notification deleted

### Student - View Notifications
- [ ] Login as Student
- [ ] Check navigation menu
- [ ] Verify notification badge shows count (e.g., "5")
- [ ] Go to `/student/notifications`
- [ ] Verify can see all notifications
- [ ] Verify latest notification on top
- [ ] Click on a notification
- [ ] Verify marked as read
- [ ] Check navigation badge
- [ ] Verify count decreased

### Notification Badge Auto-Refresh
- [ ] Create a new notification as Admin
- [ ] Switch to Student view
- [ ] Wait 30 seconds
- [ ] Verify badge count updates automatically

**Status**: ⬜ Not Tested | ✅ Passed | ❌ Failed

---

## 🔍 PART 7: NAVIGATION UPDATES

### Student Navigation
- [ ] Login as Student
- [ ] Check navigation menu
- [ ] Verify "Live Classes" present (with Video icon)
- [ ] Verify "Notifications" present (with Bell icon)
- [ ] Verify notification badge shows count
- [ ] Click "Live Classes"
- [ ] Verify navigates to `/student/live-classes`
- [ ] Click "Notifications"
- [ ] Verify navigates to `/student/notifications`

### Admin Navigation
- [ ] Login as Admin
- [ ] Check navigation menu
- [ ] Verify "Live Classes" present
- [ ] Verify "Notifications" present
- [ ] Click "Live Classes"
- [ ] Verify navigates to `/admin/live-classes`
- [ ] Click "Notifications"
- [ ] Verify navigates to `/admin/notifications`

### Co-admin Navigation (with permissions)
- [ ] Login as Co-admin (with live classes permission)
- [ ] Verify "Live Classes" visible in navigation
- [ ] Login as Co-admin (with notifications permission)
- [ ] Verify "Notifications" visible in navigation

### Co-admin Navigation (without permissions)
- [ ] Login as Co-admin (without live classes permission)
- [ ] Verify "Live Classes" NOT visible in navigation
- [ ] Login as Co-admin (without notifications permission)
- [ ] Verify "Notifications" NOT visible in navigation

**Status**: ⬜ Not Tested | ✅ Passed | ❌ Failed

---

## 🔍 PART 8: MOBILE RESPONSIVENESS

### Mobile Navigation
- [ ] Open on mobile device (or resize browser to mobile width)
- [ ] Verify hamburger menu icon visible
- [ ] Click hamburger menu
- [ ] Verify navigation menu opens
- [ ] Verify all menu items visible
- [ ] Verify notification badge visible
- [ ] Click a menu item
- [ ] Verify menu closes and navigates

### Mobile - Back Buttons
- [ ] On mobile, go to `/student/current-affairs`
- [ ] Verify back button visible and clickable
- [ ] Click back button
- [ ] Verify returns to dashboard

### Mobile - Image Upload
- [ ] On mobile, go to `/admin/current-affairs`
- [ ] Create new post
- [ ] Click "Upload Images"
- [ ] Select images from mobile gallery
- [ ] Verify images upload and preview correctly

### Mobile - Live Classes
- [ ] On mobile, go to `/student/live-classes`
- [ ] Verify layout optimized for mobile
- [ ] Verify can filter by category
- [ ] Click on a live class
- [ ] Verify video player works
- [ ] Verify can post comments

### Mobile - Notifications
- [ ] On mobile, go to `/student/notifications`
- [ ] Verify layout optimized for mobile
- [ ] Verify can read notifications
- [ ] Verify badge updates

**Status**: ⬜ Not Tested | ✅ Passed | ❌ Failed

---

## 🔍 PART 9: SECURITY & PERMISSIONS

### Permission System
- [ ] Admin has access to all features
- [ ] Co-admin has access only to permitted features
- [ ] Student has read-only access
- [ ] Unauthorized access attempts are blocked
- [ ] Error messages are user-friendly

### Content Protection
- [ ] Video watermarks display correctly
- [ ] PDF protection works (no download/print)
- [ ] Paid content locked until payment
- [ ] Payment verification works

**Status**: ⬜ Not Tested | ✅ Passed | ❌ Failed

---

## 🔍 PART 10: ERROR HANDLING

### User-Friendly Errors
- [ ] Try creating co-admin as non-admin
- [ ] Verify error: "Only administrators can create co-admin accounts"
- [ ] Try uploading invalid image format
- [ ] Verify appropriate error message
- [ ] Try accessing unpermitted module
- [ ] Verify access denied message
- [ ] Try creating notification without title
- [ ] Verify validation error

**Status**: ⬜ Not Tested | ✅ Passed | ❌ Failed

---

## 📊 OVERALL STATUS

### Summary
- [ ] All back buttons working
- [ ] Image upload working
- [ ] Co-admin creation working
- [ ] Live classes module working
- [ ] Payment system working
- [ ] Notifications working
- [ ] Navigation updated
- [ ] Mobile responsive
- [ ] Security verified
- [ ] Error handling verified

### Final Verdict
- ⬜ All tests passed - Ready for production
- ⬜ Some tests failed - Needs fixes
- ⬜ Not all tests completed - Continue testing

---

## 📝 NOTES

### Issues Found
(List any issues discovered during testing)

1. 
2. 
3. 

### Suggestions
(List any suggestions for improvements)

1. 
2. 
3. 

---

## 📞 SUPPORT

If you encounter any issues during testing:

1. **Check Documentation**
   - PHASE3_ENHANCEMENTS.md (detailed guide)
   - PHASE3_QUICK_REFERENCE.md (quick reference)
   - PHASE3_VISUAL_GUIDE.md (visual guide)

2. **Check Console Logs**
   - Open browser console (F12)
   - Look for error messages
   - Note any red errors

3. **Check Network Tab**
   - Open browser network tab (F12)
   - Look for failed requests
   - Check response codes

4. **Contact Support**
   - Provide error messages
   - Provide steps to reproduce
   - Provide screenshots if possible

---

## ✅ SIGN-OFF

**Tester Name**: _________________

**Date**: _________________

**Overall Status**: ⬜ Passed | ⬜ Failed

**Signature**: _________________

---

**Thank you for testing TRIKOL ACADEMY Phase 3!** 🎓
