# MODULES 1-4 IMPLEMENTATION GUIDE

## QUICK START

### For Admins:

1. **Manage Co-Admins:**
   - Go to Admin Dashboard → Users
   - Click "Co-Admins" tab
   - View all co-admins with their permissions
   - Click "Remove" button to delete a co-admin

2. **Create Tests:**
   - Go to Admin Dashboard → Tests
   - Click "Create Test"
   - Select topic, enter bilingual title and description
   - Use 🎤 mic icon for voice input (Hindi/English)
   - Set duration and passing score
   - Click "Create Test"

3. **Add Questions:**
   - Click "Questions" button on any test
   - Click "Add Question"
   - Enter question text in both languages (use voice input)
   - Upload optional question image (max 1MB)
   - Enter all 4 options in both languages
   - Select correct answer
   - Click "Add Question"

4. **View Results:**
   - Click "Results" button on any test
   - See all student attempts
   - View detailed performance metrics

### For Students:

1. **View Tests:**
   - Go to Student Dashboard → Tests
   - See all available tests
   - View test details and your previous attempts

2. **Attempt Test:**
   - Click "Start Test" on any test
   - Select language (English/Hindi)
   - Answer all questions
   - Watch the timer
   - Click "Submit Test" when done

3. **View Results:**
   - After submission, see your performance
   - View correct/wrong/skipped answers
   - See your score and percentage
   - Check if you passed

---

## VOICE INPUT USAGE

### How to Use:
1. Look for 🎤 mic icon next to text fields
2. Click the mic icon
3. Allow microphone access (browser will ask)
4. Speak clearly in the selected language
5. Text will automatically appear in the field
6. Click mic again to stop

### Tips:
- Speak clearly and at normal pace
- Minimize background noise
- Use Hindi for Hindi fields, English for English fields
- If not working, check browser microphone permissions

### Supported Browsers:
- ✅ Chrome (recommended)
- ✅ Edge
- ✅ Safari
- ❌ Firefox (limited support)

---

## TEST SYSTEM FLOW

### Admin Flow:
```
Create Test → Add Questions → Enable Test → Students Attempt → View Results
```

### Student Flow:
```
View Tests → Select Test → Choose Language → Answer Questions → Submit → View Results
```

---

## IMPORTANT RULES

1. **One Attempt Per Test**: Students can only attempt each test once
2. **Timer Auto-Submit**: Test auto-submits when time runs out
3. **Language Lock**: Language selected at start cannot be changed during test
4. **Image Size**: Question images must be under 1MB
5. **Co-Admin Deletion**: Only full admins can delete co-admins

---

## TROUBLESHOOTING

### Voice Input Not Working:
- Check microphone permissions in browser settings
- Ensure you have internet connection
- Try refreshing the page
- Use Chrome browser for best results

### Test Not Appearing:
- Admin: Check if test is enabled
- Student: Check if test is linked to an active topic

### Cannot Delete Co-Admin:
- Only full admins can delete co-admins
- Co-admins cannot delete anyone

### Test Auto-Submitted:
- This happens when time runs out
- Check the timer during the test
- Plan your time accordingly

---

## FEATURES SUMMARY

### ✅ Implemented:
- Co-admin deletion with permissions display
- Complete test creation system
- Bilingual test support (Hindi/English)
- Voice input for all text fields
- Question image upload
- Student test attempts with timer
- Performance analysis and results
- One-attempt-per-test restriction
- Admin results viewing

### ❌ Not Implemented:
- Logo management with time-based display (deferred to future update)

---

## TECHNICAL NOTES

### Database Tables:
- `tests` - Test metadata
- `test_questions` - Questions with bilingual content
- `test_attempts` - Student attempts and scores
- `test_answers` - Individual question answers

### Key Features:
- Bilingual support throughout
- Voice-to-text using Web Speech API
- Image upload to Supabase storage
- Timer-based auto-submission
- Comprehensive performance analytics

### Security:
- RLS policies on all test tables
- Admin-only test creation
- Student-only test attempts
- One attempt per test enforced at database level
