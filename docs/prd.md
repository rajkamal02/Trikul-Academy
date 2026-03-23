# Requirements Document

## 1. Application Overview

### 1.1 Application Name
TRIKOL ACADEMY

### 1.2 Application Description
A complete, production-ready personal study platform for managing and securely displaying self-taught study materials. The platform supports Main Admin and Co-Admins (Teachers) in uploading and managing educational content, while students access materials via mobile number-based login. The system includes global theme and contrast control, student login with OTP or password, live class system with real-time chat and query handling, automatic recording, batch-based notifications, notes feature, formula library with a comprehensive multi-type calculator suite (with selection feature), content protection, doubt submission, test and exam functionality, mock test system with full bug fixes and feature completeness, chatbot, payment/subscription module (OFF by default), Latest Govt Jobs module (OFF by default), Daily Current Affairs, Social Media Links, Course Management, PDF Viewer with protection, dark/light mode, three-mode language toggle (English/Hindi/Hinglish) with auto-translation, Hindi typing support (Devanagari Unicode input via keyboard), and voice input support, global filter and sort system, a zero-setup auto-running system, an Advanced Enterprise HR Salary Management System module, a global Admin-controlled module enable/disable system, Co-Admin-based live class system with per-teacher subject scheduling, and a Co-Admin timetable builder.

### 1.3 Main Section Title
STUDY STRATEGY SUCCESS

---

## 2. User Roles and Access Control

### 2.1 Main Admin
- Full system access
- Can assign Co-Admins (Teachers)
- Can edit Co-Admin records including selectively updating access permissions granted to each Co-Admin
- Can manage all live classes, recordings, users, and system settings
- Can enable/disable chat globally
- Can manage formula library
- Co-admin (Teacher) creation must complete without Edge Function errors
- Full access to Advanced HR Salary Management System module
- Can configure salary structures, run payroll, manage audit logs, and export reports
- Full access to Mock Test System: create, edit, delete, publish, and review all mock tests
- Can enable or disable any module or feature category from the Global Module Control panel

### 2.2 Co-Admin (Teacher)
- Can create and manage live classes under their own name
- Can schedule multiple simultaneous live classes for different subjects at the same time (each Co-Admin can go live in different subjects concurrently)
- Can schedule classes and manage batches
- Can start/stop live sessions
- Can view assigned batch students and attendance reports
- Can access class recordings
- Can upload content, manage doubts, and create tests
- Can enable/disable chat per class
- Can reply to student queries in live chat
- Can view own salary slip, salary breakdown, attendance summary, leave history, and performance metrics in HR module
- Cannot view or edit other employees' data
- Can create, edit, and manage mock tests assigned to their batches
- Can build and manage their own subject-wise and batch-wise timetable
- **Permissions granted by Admin are displayed clearly in the Co-Admin's own dashboard under a 「My Permissions」 section; Co-Admin can see exactly which permissions are active for their account at all times**
- **If a permission is not granted, the corresponding menu item or action is hidden or shown as disabled with a tooltip: 「Permission not granted by Admin」**

### 2.3 Student
- Can register and log in via mobile number + OTP or mobile number + password
- Can view scheduled and live classes (batch-assigned only)
- Can join live classes filtered by their assigned teacher's name, subject, and start time
- Can access recordings and receive notifications
- Can interact during live class: notes, screenshots, real-time chat/query
- Can view attendance history and access study materials
- Can submit doubts and take tests
- Can use formula library and multi-type calculator suite
- Can submit feedback for completed classes
- Can attempt mock tests assigned to their batch
- Can view mock test results, score breakdown, and answer review after submission
- Can view the Co-Admin's published timetable for their batch

---

## 3. Authentication System

### 3.1 Student Signup (First Time)
- Fields: Name, Mobile Number, Password, Confirm Password, State, City, Date of Birth
- Validation: all fields required; password and confirm password must match; mobile number must be unique
- On successful signup: account created, redirect to dashboard

### 3.2 Student Login

**Method 1: Mobile Number + OTP**
- Student enters mobile number
- OTP sent to mobile number
- Student enters OTP to verify
- On success: redirect to dashboard
- OTP expired: prompt to resend OTP

**Method 2: Mobile Number + Password**
- Student enters mobile number and password
- On success: redirect to dashboard
- Incorrect credentials: clear error message displayed

**Method 3: Name + Password (Legacy)**
- Existing name + password login retained for backward compatibility
- On success: redirect to dashboard

### 3.3 Admin/Teacher Login
- Existing authentication system remains unchanged
- Co-admin creation via admin panel must complete without Edge Function errors

### 3.4 Session Handling
- Proper session token issued on successful login
- Session persisted securely; no login errors on page refresh
- Session invalidated on logout

### 3.5 Data Storage
- All student profile data stored securely in database
- Passwords stored as hashed values (bcrypt or equivalent)
- OTP records stored with expiry timestamp

---

## 4. Edge Function Fixes (Critical)

### 4.1 Problem
- Edge Functions returning non-2xx status codes
- Co-admin (Teacher) creation failing due to Edge Function errors

### 4.2 Required Fixes
- All Edge Functions must return proper 200 status on success
- All Edge Functions must include try-catch blocks with structured JSON error responses: { success: false, error: message }
- Fix missing return statements in async Edge Function handlers
- Fix incorrect async/await handling
- Fix incorrect internal API endpoint calls within Edge Functions
- Ensure co-admin creation Edge Function completes successfully and returns { success: true, data: ... }
- All Edge Function responses must include correct Content-Type: application/json header

### 4.3 Error Response Format
- Success: { success: true, data: { ... } } with HTTP 200
- Error: { success: false, error: descriptive message } with appropriate HTTP 4xx/5xx

---

## 5. Global Theme and UI System

### 5.1 CSS Variable-Based Theme System
- All colors defined as CSS variables (e.g., --color-bg-primary, --color-text-primary, --color-accent)
- All components inherit colors from CSS variables; no hardcoded color values permitted
- Theme switching updates CSS variables globally
- All existing hardcoded color values replaced with CSS variable utility classes

### 5.2 Auto Contrast System
- If background color is dark (luminance below threshold): text color automatically set to light (white or near-white)
- If background color is light (luminance above threshold): text color automatically set to dark (black or near-black)
- Rule applies to all components: cards, buttons, inputs, modals, navigation, badges
- No invisible text permitted anywhere in the application under any theme or mode

### 5.3 Utility Classes
- text-primary: inherits primary text color from CSS variable
- text-secondary: inherits secondary text color from CSS variable
- bg-primary: inherits primary background color from CSS variable
- bg-secondary: inherits secondary background color from CSS variable

### 5.4 Theme Presets
- 14 total theme presets available
- Each preset defines background, surface, accent, and text variable values
- Theme selection persisted in localStorage

### 5.5 Dark/Light Mode Toggle
- Global toggle switches between dark and light mode
- All components respond correctly to mode change
- Mode persisted in localStorage

---

## 6. Content Management System

(All existing content management features remain unchanged)

---

## 7. Video Features and Protection

(All existing video features and protection measures remain unchanged)

---

## 8. PDF Security Features

(All existing PDF security features remain unchanged)

---

## 9. Screenshot and Screen Recording Prevention

(All existing prevention measures remain unchanged)

---

## 10. Language Support (Updated)

### 10.1 Three-Mode Language Toggle
- The language system now supports three modes: **English**, **Hindi**, and **Hinglish**
- A single toggle/selector (dropdown or segmented button) allows switching between all three modes globally
- Language preference persisted in localStorage
- Toggle applies to: UI text, Dashboard, Mock Tests, PDF reading interface labels, Current Affairs section, subject names, category names, and all user-created content labels

**Mode Definitions:**
- **English**: all UI text and content labels displayed in English
- **Hindi**: all UI text and content labels displayed in Hindi (Devanagari script)
- **Hinglish**: all UI text and content labels displayed in a mixed Hindi-English style (Roman script Hindi blended with English terms); commonly used words remain in English while conversational/instructional text uses Hinglish phrasing

### 10.2 Auto-Translation on Content Creation
- When Admin or Teacher creates or adds a subject, category, topic, or any content label, the system automatically translates and stores the label in all three language variants (English, Hindi, Hinglish)
- Translation is triggered on save; the translated variants are stored in the database alongside the original input
- When the active language mode is switched, all content labels (subjects, categories, topics) display in the corresponding translated variant
- If the user types in Hindi (Devanagari), the system auto-generates the English and Hinglish variants
- If the user types in English or Hinglish, the system auto-generates the Hindi (Devanagari) and the remaining variant
- Auto-translation uses a translation service integrated at the backend; translation results are editable by Admin after generation
- Translation edit UI: Admin can open any subject/category/topic and manually correct any of the three language variants

**Example flow:**
- Admin types subject name: 「Mathematics」
- System auto-generates: Hindi variant 「गणित」, Hinglish variant 「Maths」
- All three stored in database; displayed based on active language mode for each user

### 10.3 Text Input and Hindi Typing Support (Updated)

**General Input Support:**
- Hindi typing supported in all text input fields (Devanagari Unicode)
- English typing supported in all text input fields
- Hinglish typing (Roman script) supported in all text input fields
- Input fields accept Unicode characters

**Hindi Keyboard Typing (New):**
- Users can type directly in Hindi (Devanagari script) using a standard keyboard across all text input fields throughout the application
- Hindi keyboard typing is enabled via an integrated Devanagari input method that maps standard keyboard keys to Devanagari characters (phonetic/transliteration-based input)
- A dedicated Hindi typing toggle button (e.g., labeled 「अ」 or 「Hindi」) is available adjacent to or within all major text input fields; clicking this toggle activates Hindi keyboard typing mode for that field
- When Hindi typing mode is active for a field:
  - The user types using standard keyboard keys
  - Characters are automatically transliterated or composed into Devanagari Unicode in real time as the user types
  - A small suggestion/candidate popup may appear above the input showing word completion options in Devanagari; user can select a suggestion or continue typing
  - The toggle button visually indicates active state (highlighted or labeled 「Hindi ON」)
- When Hindi typing mode is inactive, the field behaves as a standard English/Hinglish input
- Hindi typing mode toggle state is per-field and does not affect other fields simultaneously
- Hindi typing is supported in: all content creation forms (subject, category, topic, notes, doubt submission, chat messages, test questions, timetable entries, HR fields, and any other text input across the application)
- The transliteration engine used must correctly handle common Hindi phonetic patterns and produce accurate Devanagari output
- Hindi typing mode is compatible with the three-mode language toggle; it operates independently as an input method and does not change the active display language
- If the browser or device does not support the required input method, a fallback message is shown: 「Hindi keyboard typing is not supported on this browser. Please use voice input or paste Hindi text directly.」

**Transliteration Engine Requirements:**
- Supports phonetic (Roman-to-Devanagari) transliteration: e.g., typing 「namaste」 produces 「नमस्ते」
- Supports common conjunct consonants and matras correctly
- Handles backspace and correction without breaking Devanagari character composition
- Works in all major browsers (Chrome, Firefox, Edge, Safari)
- No external dependency on OS-level input method editors (IME); implemented entirely in the frontend

### 10.4 Voice Input (Speech-to-Text)
- Microphone button available on supported input fields
- Speech-to-text supports Hindi, English, and Hinglish
- Uses Web Speech API (SpeechRecognition)
- Language for recognition switches based on active language mode
- Fallback message shown if browser does not support Web Speech API

### 10.5 Database Schema Addition for Translations

**content_translations**
```sql
CREATE TABLE content_translations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  entity_type VARCHAR(100) NOT NULL,
  entity_id UUID NOT NULL,
  field_name VARCHAR(100) NOT NULL,
  lang_en TEXT,
  lang_hi TEXT,
  lang_hinglish TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(entity_type, entity_id, field_name)
);

CREATE INDEX idx_content_translations_entity ON content_translations(entity_type, entity_id);
```

---

## 11. Student Activity Tracking

(All existing student activity tracking features remain unchanged, with addition of live class attendance tracking)

---

## 12. User Management (Admin)

### 12.1 Co-Admin (Teacher) Management

**Edit Co-Admin:**
- Admin can edit any existing Co-Admin record from the user management panel
- Edit form fields: Name, Email, Mobile Number, Profile Photo, and Access Permissions
- Access Permissions section displays a checklist of all available Co-Admin permissions; Admin can select or deselect individual permissions:
  - Create and manage live classes
  - Schedule classes and manage batches
  - Start/stop live sessions
  - View assigned batch students and attendance reports
  - Access class recordings
  - Upload content
  - Manage doubts
  - Create and manage tests
  - Enable/disable chat per class
  - Reply to student queries in live chat
  - Create, edit, and manage mock tests
  - Build and manage timetable
- Admin can update the permission set at any time; changes take effect immediately on next Co-Admin login or session refresh
- On save: Co-Admin record updated; success confirmation shown
- Validation: at least one permission must be selected before saving

**Co-Admin Permission Visibility (Fixed):**
- After Admin saves permissions for a Co-Admin, those permissions are immediately reflected in the Co-Admin's own dashboard
- Co-Admin dashboard includes a dedicated 「My Permissions」 section listing all currently granted permissions as a readable checklist
- Permissions are fetched from the co_admin_permissions table on every session load and on session refresh
- If a permission is revoked by Admin, the corresponding feature is hidden or disabled for the Co-Admin on next session refresh without requiring a full logout
- The Co-Admin list table in the Admin panel shows a 「Permissions」 column with a summary tag list or count of active permissions per Co-Admin; this column is always up to date after any edit

**Co-Admin List Table:**
- Columns: Photo, Name, Email, Mobile, Assigned Permissions (summary count or tag list — always reflects current saved permissions), Status (Active/Inactive), Actions (Edit / Delete / View)
- Edit action opens the edit form pre-filled with current data and current permission selections

### 12.2 Student Management

**Edit Student:**
- Admin can edit any existing student record from the user management panel
- Edit form fields: Name, Mobile Number, State, City, Date of Birth, Batch Assignment (multi-select), Account Status (Active / Inactive)
- Admin can update batch assignments for a student: add or remove the student from one or more batches
- On save: student record updated; success confirmation shown
- Validation: Name and Mobile Number are required; Mobile Number must remain unique

**Student List Table:**
- Columns: Name, Mobile Number, State, City, Date of Birth, Assigned Batches, Account Status, Actions (Edit / Delete / View)
- Edit action opens the edit form pre-filled with current student data
- Filter by batch, state, and account status
- Search by name or mobile number

(All other existing user management features remain unchanged)

---

## 13. Doubt Section

(All existing doubt section features remain unchanged)

---

## 14. Chatbot Feature

(All existing chatbot features remain unchanged)

---

## 15. Test and Exam Feature

(All existing test and exam features remain unchanged)

---

## 16. Mock Test System (Full Fix and Feature Completion)

### 16.1 System Overview
- Complete mock test system with full bug fixes applied
- Supports Admin and Teacher roles for test creation and management
- Students can attempt mock tests assigned to their batch
- All previously broken mock test features restored to full functionality
- Language toggle (English/Hindi/Hinglish) applies to mock test UI labels and instructions

### 16.2 Mock Test Creation (Admin / Teacher)

**Create Mock Test:**
- Fields: Test Title, Subject, Description (optional), Total Marks, Pass Marks, Duration (in minutes), Batch Assignment (multi-select), Scheduled Start Date and Time, Scheduled End Date and Time, Instructions (rich text), Negative Marking (Yes/No; if Yes: marks deducted per wrong answer, configurable), Shuffle Questions (Yes/No), Shuffle Options (Yes/No), Show Result Immediately After Submission (Yes/No)
- Validation: all required fields must be filled; pass marks must not exceed total marks; end time must be after start time; at least one batch must be selected; at least one question must be added before publishing
- Actions: Save as Draft, Publish, Edit, Delete, Duplicate

**Question Management:**
- Admin/Teacher can add questions to a mock test
- Question types supported:
  - Single Correct (MCQ): one correct option from 4 options
  - Multiple Correct: one or more correct options from 4 options
  - True/False: two options (True / False)
  - Short Answer (text input): student types answer; manual or keyword-based evaluation
- Each question fields: Question Text (rich text with support for math notation), Options (for MCQ/Multiple Correct/True-False), Correct Answer(s), Marks for Correct Answer, Marks Deducted for Wrong Answer (if negative marking enabled), Explanation (optional; shown after submission)
- Questions can be reordered via drag-and-drop
- Questions can be edited or deleted individually
- Bulk import questions via CSV or PDF upload (Admin only)
- Question bank: Admin can save questions to a reusable question bank; questions from bank can be added to any test

**Question Bank:**
- Admin can create and manage a question bank
- Questions organized by subject and topic
- Admin can add questions directly to bank or save from existing tests
- Teacher can browse and add questions from bank when creating a test
- Search and filter by subject, topic, and question type

### 16.3 Mock Test Listing (Admin / Teacher)

**Test Management Dashboard:**
- Table/card view of all mock tests
- Columns: Test Title, Subject, Batch(es), Duration, Total Marks, Scheduled Start, Scheduled End, Status (Draft / Scheduled / Active / Completed / Expired), Actions
- Filter by: Status, Subject, Batch, Date Range
- Sort by: Title, Scheduled Start, Total Marks
- Actions per test: View, Edit, Delete (with confirmation), Duplicate, View Results, Publish/Unpublish

### 16.4 Mock Test Attempt (Student)

**Test Access Rules:**
- Student can only see and attempt mock tests assigned to their batch
- Test is accessible only within the scheduled start and end window
- Student can attempt each test only once (re-attempt configurable by Admin per test)
- If test window has not started: countdown timer shown on test card
- If test window has ended: test marked as Expired; student cannot attempt

**Pre-Test Screen:**
- Test title, subject, duration, total marks, pass marks, number of questions, instructions
- Negative marking notice (if applicable)
- Start Test button
- Student must confirm instructions before starting

**Test Interface:**
- Timer displayed prominently (counts down from test duration)
- Timer turns red when less than 5 minutes remaining
- Auto-submit triggered when timer reaches zero
- Question navigation panel: numbered buttons for all questions; color-coded status:
  - Not Visited (grey)
  - Answered (green)
  - Marked for Review (orange)
  - Answered and Marked for Review (blue)
  - Not Answered (red)
- Question display: question number, question text, options
- Student can select answer, change answer, or clear answer
- Mark for Review button: student can flag a question to revisit
- Next and Previous navigation buttons
- Jump to any question via navigation panel
- Submit Test button with confirmation dialog showing: total answered, total unanswered, total marked for review
- Full-screen mode enforced during test (exit full-screen triggers warning; repeated exit can auto-submit, configurable)
- Copy-paste disabled during test
- Right-click disabled during test
- Back button displayed on the test interface; clicking Back navigates the student to the previous page or dashboard (with a confirmation dialog to prevent accidental exit)

**Auto-Submit Conditions:**
- Timer reaches zero
- Student manually submits after confirmation

### 16.5 Result and Review

**Immediate Result (if enabled by Admin/Teacher):**
- Score displayed immediately after submission: marks obtained, total marks, percentage, pass/fail status
- Time taken displayed
- Section-wise score breakdown (if sections defined)
- Correct answers count, wrong answers count, unattempted count
- Back button displayed on the result screen; clicking Back navigates the student to the mock test list or dashboard

**Detailed Answer Review:**
- Student can review all questions after submission
- Each question shows: student's answer (highlighted), correct answer (highlighted), explanation (if provided)
- Color coding: correct (green), wrong (red), unattempted (grey)
- Marks awarded and marks deducted shown per question
- Back button displayed on the answer review screen; clicking Back navigates the student to the result screen

**Result History (Student Dashboard):**
- List of all attempted mock tests
- Columns: Test Title, Subject, Date Attempted, Score, Percentage, Pass/Fail, Actions (View Result)
- Filter by subject and date

### 16.6 Admin / Teacher Result Analytics

**Per-Test Analytics:**
- Total students who attempted
- Average score and percentage
- Highest and lowest score
- Pass count and fail count
- Score distribution chart (histogram)
- Question-wise analysis: correct response rate per question; questions with lowest correct rate flagged
- Student-wise result table: Name, Score, Percentage, Time Taken, Pass/Fail, Actions (View Detail)
- Export results as CSV or PDF
- Back button displayed on the analytics page; clicking Back navigates to the mock test management dashboard

**Student Detail View (Admin/Teacher):**
- Full answer sheet for a specific student for a specific test
- Each question with student's answer, correct answer, marks awarded/deducted
- Back button displayed; clicking Back navigates to the per-test analytics page

### 16.7 Notifications for Mock Tests

**Notification Types:**
- Test Scheduled: trigger on test publish; recipients: batch students; content: test title, subject, scheduled start time
- Test Reminder: trigger 30 minutes before test start (cron job); recipients: batch students; content: test starting soon, start time
- Test Live: trigger when test window opens; recipients: batch students; content: test is now available, attempt now
- Test Ended: trigger when test window closes; recipients: batch students who did not attempt; content: test window closed
- Result Available: trigger when result released; recipients: students who attempted; content: result now available, view result

### 16.8 Mock Test Bug Fixes (Critical)

- Fix all broken question rendering issues (questions not displaying, options not selectable)
- Fix timer not counting down or auto-submitting correctly
- Fix answer selection not saving correctly on navigation between questions
- Fix question navigation panel not reflecting correct status colors
- Fix result calculation errors (wrong score, incorrect negative marking calculation)
- Fix result not displaying after submission
- Fix test not loading for students assigned to batch
- Fix duplicate submission issue (ensure each student can submit only once per test)
- Fix test status not updating correctly (Draft / Scheduled / Active / Completed / Expired)
- Fix language toggle not applying to mock test UI labels
- Fix all Edge Function errors related to mock test creation and submission
- All mock test API endpoints return structured responses with correct HTTP status codes

### 16.9 Database Schema (Mock Test Module)

**mock_tests**
```sql
CREATE TABLE mock_tests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  subject VARCHAR(255) NOT NULL,
  description TEXT,
  total_marks INTEGER NOT NULL,
  pass_marks INTEGER NOT NULL,
  duration_minutes INTEGER NOT NULL,
  negative_marking BOOLEAN DEFAULT FALSE,
  negative_marks_per_wrong NUMERIC(5, 2) DEFAULT 0,
  shuffle_questions BOOLEAN DEFAULT FALSE,
  shuffle_options BOOLEAN DEFAULT FALSE,
  show_result_immediately BOOLEAN DEFAULT TRUE,
  allow_reattempt BOOLEAN DEFAULT FALSE,
  scheduled_start TIMESTAMP NOT NULL,
  scheduled_end TIMESTAMP NOT NULL,
  instructions TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'scheduled', 'active', 'completed', 'expired')),
  created_by UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

**mock_test_batches**
```sql
CREATE TABLE mock_test_batches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  test_id UUID NOT NULL REFERENCES mock_tests(id) ON DELETE CASCADE,
  batch_id UUID NOT NULL REFERENCES batches(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(test_id, batch_id)
);
```

**question_bank**
```sql
CREATE TABLE question_bank (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  subject VARCHAR(255) NOT NULL,
  topic VARCHAR(255),
  question_type VARCHAR(20) NOT NULL CHECK (question_type IN ('single_correct', 'multiple_correct', 'true_false', 'short_answer')),
  question_text TEXT NOT NULL,
  options JSONB,
  correct_answers JSONB NOT NULL,
  explanation TEXT,
  marks INTEGER NOT NULL DEFAULT 1,
  negative_marks NUMERIC(5, 2) DEFAULT 0,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

**mock_test_questions**
```sql
CREATE TABLE mock_test_questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  test_id UUID NOT NULL REFERENCES mock_tests(id) ON DELETE CASCADE,
  question_bank_id UUID REFERENCES question_bank(id) ON DELETE SET NULL,
  question_order INTEGER NOT NULL,
  question_type VARCHAR(20) NOT NULL CHECK (question_type IN ('single_correct', 'multiple_correct', 'true_false', 'short_answer')),
  question_text TEXT NOT NULL,
  options JSONB,
  correct_answers JSONB NOT NULL,
  explanation TEXT,
  marks INTEGER NOT NULL DEFAULT 1,
  negative_marks NUMERIC(5, 2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);
```

**mock_test_attempts**
```sql
CREATE TABLE mock_test_attempts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  test_id UUID NOT NULL REFERENCES mock_tests(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  started_at TIMESTAMP DEFAULT NOW(),
  submitted_at TIMESTAMP,
  time_taken_seconds INTEGER,
  status VARCHAR(20) NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'submitted', 'auto_submitted')),
  total_marks INTEGER NOT NULL,
  marks_obtained NUMERIC(8, 2) DEFAULT 0,
  correct_count INTEGER DEFAULT 0,
  wrong_count INTEGER DEFAULT 0,
  unattempted_count INTEGER DEFAULT 0,
  percentage NUMERIC(5, 2) DEFAULT 0,
  passed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(test_id, student_id)
);
```

**mock_test_answers**
```sql
CREATE TABLE mock_test_answers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  attempt_id UUID NOT NULL REFERENCES mock_test_attempts(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES mock_test_questions(id) ON DELETE CASCADE,
  selected_answers JSONB,
  is_marked_for_review BOOLEAN DEFAULT FALSE,
  is_correct BOOLEAN,
  marks_awarded NUMERIC(5, 2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(attempt_id, question_id)
);
```

**Indexes:**
```sql
CREATE INDEX idx_mock_tests_status ON mock_tests(status);
CREATE INDEX idx_mock_tests_created_by ON mock_tests(created_by);
CREATE INDEX idx_mock_test_batches_test ON mock_test_batches(test_id);
CREATE INDEX idx_mock_test_batches_batch ON mock_test_batches(batch_id);
CREATE INDEX idx_mock_test_questions_test ON mock_test_questions(test_id);
CREATE INDEX idx_question_bank_subject ON question_bank(subject);
CREATE INDEX idx_mock_test_attempts_test ON mock_test_attempts(test_id);
CREATE INDEX idx_mock_test_attempts_student ON mock_test_attempts(student_id);
CREATE INDEX idx_mock_test_answers_attempt ON mock_test_answers(attempt_id);
```

### 16.10 API Endpoints (Mock Test Module)

**Mock Test Management**
- POST /api/mock-tests — create mock test (Admin/Teacher)
- GET /api/mock-tests — list mock tests (Admin/Teacher: all; Student: batch-assigned only)
- GET /api/mock-tests/:id — get mock test detail
- PUT /api/mock-tests/:id — update mock test (Admin/Teacher)
- DELETE /api/mock-tests/:id — delete mock test (Admin)
- POST /api/mock-tests/:id/publish — publish mock test
- POST /api/mock-tests/:id/duplicate — duplicate mock test

**Question Management**
- POST /api/mock-tests/:id/questions — add question to test
- GET /api/mock-tests/:id/questions — get all questions for test (Admin/Teacher)
- PUT /api/mock-tests/questions/:question_id — update question
- DELETE /api/mock-tests/questions/:question_id — delete question
- POST /api/mock-tests/:id/questions/reorder — reorder questions
- POST /api/mock-tests/:id/questions/bulk-import — bulk import questions via CSV/PDF (Admin)

**Question Bank**
- POST /api/question-bank — add question to bank (Admin)
- GET /api/question-bank — list questions (query: ?subject=xxx&topic=xxx&type=xxx&search=xxx)
- PUT /api/question-bank/:id — update question in bank (Admin)
- DELETE /api/question-bank/:id — delete question from bank (Admin)
- POST /api/mock-tests/:id/questions/from-bank — add questions from bank to test

**Mock Test Attempt**
- POST /api/mock-tests/:id/attempt/start — start attempt (Student)
- GET /api/mock-tests/:id/attempt — get current attempt state (Student)
- PUT /api/mock-tests/:id/attempt/answer — save or update answer for a question
- POST /api/mock-tests/:id/attempt/submit — submit test (Student)
- GET /api/mock-tests/:id/attempt/result — get result after submission (Student)

**Results and Analytics**
- GET /api/mock-tests/:id/results — get all student results for a test (Admin/Teacher)
- GET /api/mock-tests/:id/results/:student_id — get detailed result for a student (Admin/Teacher)
- GET /api/mock-tests/:id/analytics — get test analytics (Admin/Teacher)
- GET /api/mock-tests/:id/results/export?format=csv|pdf — export results
- GET /api/students/:id/mock-test-history — get student's mock test attempt history

---

## 17. Multi-Type Calculator Suite and Formula Library (Updated)

### 17.1 Calculator Access — Dashboard Button
- A dedicated Calculator button is present in the top dashboard/header area (same location as previously defined)
- Clicking the Calculator button opens the Calculator Suite popup/modal
- The popup displays a Calculator Type Selection screen first, allowing the user to choose which calculator to open
- After selecting a calculator type, the selected calculator opens within the same popup
- User can navigate back to the Calculator Type Selection screen from within any calculator to switch to a different type
- The popup is draggable (mouse-based movement) and can be repositioned anywhere on screen
- The popup can be closed via a close (X) button

### 17.2 Calculator Type Selection Screen
- Displayed as a categorized grid or list of all available calculator types
- Each entry shows: Calculator Name, brief description or icon
- User clicks/taps a calculator type to open it
- Selection screen is organized into categories for easy navigation:
  - **General**
  - **Health and Fitness**
  - **Finance and Business**
  - **Date and Time**
  - **Math and Science**
  - **Unit Conversion**
  - **Engineering and Technical**

### 17.3 Available Calculator Types

The following calculator types are available for selection:

**General**
- Basic Calculator: standard arithmetic (addition, subtraction, multiplication, division), percentage, clear, backspace

**Health and Fitness**
- Age Calculator: calculates exact age (years, months, days) from date of birth to a target date (default: today); input fields: Date of Birth, Target Date
- BMI Calculator: calculates Body Mass Index; inputs: weight (kg or lbs), height (cm or ft/in); output: BMI value and category (Underweight / Normal / Overweight / Obese)
- BMR Calculator: calculates Basal Metabolic Rate; inputs: weight, height, age, gender; output: BMR in calories/day
- Calorie Calculator: estimates daily calorie needs based on BMR and activity level
- Body Fat Percentage Calculator: estimates body fat % using standard formulas; inputs: gender, weight, height, waist, neck, hip (for females)
- Ideal Weight Calculator: calculates ideal body weight range based on height and gender
- Pregnancy Calculator: estimates due date and week of pregnancy from last menstrual period date
- Ovulation Calculator: estimates ovulation window and fertile days from last menstrual period date and cycle length

**Finance and Business**
- Simple Interest Calculator: inputs: principal, rate, time; output: interest and total amount
- Compound Interest Calculator: inputs: principal, rate, time, compounding frequency; output: interest and total amount
- EMI Calculator: inputs: loan amount, interest rate, tenure (months); output: monthly EMI, total interest, total payment; amortization summary
- GST Calculator: inputs: amount, GST rate (%); output: GST amount, total amount with GST; supports both add GST and remove GST modes
- Discount Calculator: inputs: original price, discount (%); output: discount amount and final price
- Profit and Loss Calculator: inputs: cost price, selling price; output: profit or loss amount and percentage
- Percentage Calculator: calculates percentage of a value, percentage change, and reverse percentage
- Salary Calculator: inputs: CTC or gross salary, deductions (PF, tax, etc.); output: net take-home salary
- Tip Calculator: inputs: bill amount, tip %, number of people; output: tip amount and total per person
- Currency Converter: inputs: amount, from currency, to currency; uses static exchange rate table (no live API required); output: converted amount
- Loan Eligibility Calculator: inputs: monthly income, existing EMIs, interest rate, tenure; output: estimated eligible loan amount

**Date and Time**
- Age Calculator: (same as listed under Health; accessible from both categories)
- Date Difference Calculator: calculates number of days, weeks, months, years between two dates
- Day of Week Calculator: inputs a date and outputs the day of the week
- Time Zone Converter: converts time between common time zones using a static time zone offset table
- Countdown Timer Calculator: inputs a future date/time; outputs days, hours, minutes, seconds remaining
- Working Days Calculator: calculates number of working days (excluding weekends) between two dates; optional: exclude public holidays (manual input)

**Math and Science**
- Scientific Calculator: full scientific calculator (see Section 17.4 for detailed layout and features)
- Percentage Calculator: (same as Finance; accessible from both categories)
- Fraction Calculator: inputs two fractions; operations: add, subtract, multiply, divide; output: result as simplified fraction and decimal
- LCM and HCF Calculator: inputs two or more integers; output: LCM and HCF
- Prime Factorization Calculator: input: integer; output: prime factors
- Number Base Converter: converts numbers between binary, octal, decimal, and hexadecimal
- Quadratic Equation Solver: inputs: a, b, c coefficients; output: roots (real or complex), discriminant
- Statistics Calculator: inputs: a set of numbers (comma-separated); output: mean, median, mode, range, variance, standard deviation
- Matrix Calculator: supports 2x2 and 3x3 matrices; operations: addition, subtraction, multiplication, determinant, transpose
- Trigonometry Calculator: inputs: angle (degrees or radians); output: sin, cos, tan, cosec, sec, cot values

**Unit Conversion**
- Length Converter: converts between mm, cm, m, km, inch, foot, yard, mile
- Weight Converter: converts between mg, g, kg, tonne, ounce, pound
- Temperature Converter: converts between Celsius, Fahrenheit, Kelvin
- Area Converter: converts between sq cm, sq m, sq km, sq ft, sq yard, acre, hectare
- Volume Converter: converts between ml, litre, cubic cm, cubic m, cubic ft, gallon, pint
- Speed Converter: converts between m/s, km/h, mph, knot
- Time Converter: converts between seconds, minutes, hours, days, weeks, months, years
- Data Storage Converter: converts between bits, bytes, KB, MB, GB, TB
- Pressure Converter: converts between Pascal, bar, atm, psi, mmHg
- Energy Converter: converts between joule, calorie, kcal, kWh, BTU
- Power Converter: converts between watt, kilowatt, horsepower
- Fuel Efficiency Converter: converts between km/l, l/100km, mpg

**Engineering and Technical**
- Ohm's Law Calculator: inputs: any two of voltage (V), current (I), resistance (R); output: the third value
- Power Calculator (Electrical): inputs: any two of power (W), voltage (V), current (I); output: the third value
- Resistor Color Code Calculator: inputs: color bands (3-band, 4-band, 5-band); output: resistance value and tolerance
- Capacitor Charge Calculator: inputs: capacitance, voltage; output: charge stored
- Frequency and Wavelength Calculator: inputs: frequency or wavelength; output: the other value (using speed of light)
- Concrete Mix Calculator: inputs: volume of concrete required, mix ratio (M10/M15/M20/M25); output: quantities of cement, sand, aggregate
- Steel Weight Calculator: inputs: shape (round bar, flat bar, square bar, pipe), dimensions, length; output: weight in kg
- Brick and Mortar Calculator: inputs: wall dimensions (length, height, thickness), brick size; output: number of bricks and mortar quantity
- Voltage Divider Calculator: inputs: input voltage, R1, R2; output: output voltage
- dB (Decibel) Calculator: converts between power ratio and dB; converts between amplitude ratio and dB

### 17.4 Scientific Calculator (Redesigned Layout)
- Built-in scientific calculator with clean, professional UI
- Supports: basic arithmetic, trigonometric functions (sin, cos, tan and inverses), logarithms (log, ln), exponents, square root, factorial, constants (π, e)
- Fast calculation with immediate result display
- Fixed draggable popup interface (mouse-based movement) — shared with the overall Calculator Suite popup
- All operations must produce correct results; broken calculator logic fixed

**Redesigned Key Layout (Grid-Based):**
- All number keys (0–9) and the decimal point key are grouped together in a single contiguous numeric keypad block
- Numeric keypad layout (4-column grid):
  - Row 1: 7, 8, 9, (backspace/clear entry)
  - Row 2: 4, 5, 6, (operator: ×)
  - Row 3: 1, 2, 3, (operator: −)
  - Row 4: 0, ., =, (operator: +)
  - Divide operator (÷) placed adjacent to the numeric block
- Scientific function keys (sin, cos, tan, log, ln, √, x², xⁿ, π, e, (, ), !, inv) grouped in a separate section above or to the left of the numeric keypad
- Clear (C) and All Clear (AC) buttons prominently placed at the top of the keypad
- Memory keys (M+, M−, MR, MC) grouped in a dedicated row
- The numeric keypad block is visually distinct (different background shade) from the scientific function block to aid usability
- All keys rendered using a consistent grid layout (CSS Grid); no misaligned or orphaned keys
- Key size: number keys are larger than function keys for ease of use
- Keyboard input supported: physical number keys and operators map to calculator actions

### 17.5 Formula Library

**Default Formula Categories:**
- Algebra
- Trigonometry
- Geometry
- Mensuration

**Features:**
- Category selection dropdown
- Formula list displayed per selected category
- Search option to find formulas by name or keyword
- Admin can add new formulas manually or upload PDF
- Formulas displayed with proper mathematical notation

**Formula Section UI:**
- Category dropdown at top
- Scrollable formula list below
- Search bar with real-time filtering
- Each formula card shows: formula name, formula expression, optional description

### 17.6 Calculator Suite — General UI Rules
- All calculator types share a consistent UI style (colors, fonts, button sizes) aligned with the active theme
- Each calculator has a clear title displayed at the top
- A Back / Change Calculator button is always visible within the calculator popup to return to the Calculator Type Selection screen
- Input validation applied to all calculators: invalid inputs show inline error messages
- Results are displayed clearly with appropriate units and labels
- All calculators function correctly with no broken logic
- Language toggle (English/Hindi/Hinglish) applies to calculator labels, input field labels, and result labels

---

## 18. Dashboard

(All existing dashboard improvements remain unchanged — clean date/time display, category cards, smooth animations)
- All broken dashboard UI and backend issues fixed
- No blank screens or unhandled exceptions on dashboard
- Calculator button present in the top dashboard/header area; opens the Calculator Suite popup

---

## 19. Global Filter and Sort System

(All existing global filter and sort features remain unchanged)

---

## 20. Zero-Setup Auto-Running System

### 20.1 One-Command Project Start
- Project starts with a single command
- Auto-installs all dependencies (npm install or equivalent)
- Auto-installs Node.js if not present on the system
- Auto-connects to database (reads config from .env)
- Auto-starts backend server
- Auto-starts frontend dev/build server
- Auto-opens project in Google Chrome on startup (force Chrome launch; not Firefox or default browser)

### 20.2 Setup Scripts
- PowerShell script for Windows (setup.ps1): checks for Node.js, installs if missing, installs packages, sets up DB, starts project, opens Chrome
- Bash script for Linux/Mac (setup.sh): checks for Node.js, installs if missing, installs packages, sets up DB, starts project, opens Chrome
- VS Code auto-run configuration (.vscode/tasks.json)
- Self-healing system with auto-restart on crash
- Docker and Docker Compose support

### 20.3 Chrome Auto-Launch
- On project start, automatically open the application URL in Google Chrome
- Windows: launch via `start chrome http://localhost:PORT`
- Linux/Mac: launch via `google-chrome http://localhost:PORT` or `open -a 'Google Chrome' http://localhost:PORT`
- If Chrome is not found, display a clear message with the URL to open manually

---

## 21. Live Class System (Updated)

### 21.1 System Overview
- Real-time live class system with video streaming (WebRTC via Agora SDK), automatic recording, smart scheduling, batch-based access control, intelligent notifications, student interaction features, and teacher control panel
- Mobile and desktop responsive
- All live class errors fixed; system must work end-to-end without manual intervention
- Each Co-Admin (Teacher) can run multiple simultaneous live sessions for different subjects at the same time; each session is independent
- Live classes are identified by teacher name, subject, and start time; students see classes filtered by their assigned teacher and batch

### 21.2 Live Class Scheduling

**Create Live Class (Teacher/Admin):**
- Fields: Subject name, Class title, Start time, End time, Duration (auto-calculated), Teacher name (auto-filled from Co-Admin profile), Teacher profile image (auto-filled from Co-Admin profile), Batch selection (multi-select), Description (optional), Class materials (optional file upload)
- Validation: start time must be in future; end time after start time; duration 15 min to 4 hours; at least one batch selected
- Actions: Save as draft, Schedule class, Edit, Delete, Duplicate
- A Co-Admin can create multiple live classes with different subjects and different start times; all are listed independently

**View Scheduled Classes:**
- Teacher: list of all their own classes (upcoming, ongoing, completed); filter by date/subject/batch; quick actions
- Student: list of upcoming classes for assigned batches; classes are displayed with the teacher's name, subject, and start time prominently; ongoing classes with Join Now button; completed classes with Watch Recording button; countdown timer per class

**Class Card Information:**
- Subject name, class title, teacher name and profile image, start/end time, duration, countdown timer, status badge (Scheduled / Live / Completed), Join Now or Watch Recording button

### 21.3 Live Video System — Critical Fixes

**Technology:**
- WebRTC via Agora SDK (agora-rtc-sdk-ng)
- Signaling via Socket.io
- Agora Cloud Recording for automatic recording

**Go Live Fix — Camera and Microphone Auto-Activation (Critical):**
- When teacher clicks Go Live, the following must happen automatically and without error:
  1. Browser requests camera and microphone permissions if not already granted
  2. On permission grant: camera turns ON immediately, microphone turns ON immediately
  3. Teacher's front camera (default device camera) is used as the video source
  4. Self-video preview is displayed immediately in the teacher's live interface before the session is fully established
  5. Agora RTC client is initialized, local video and audio tracks are created and published to the Agora channel
  6. Recording starts automatically via Agora Cloud Recording
  7. Students in the assigned batches receive a live notification
- If camera/mic permission is denied:
  - Clear error message shown: 「Camera or microphone access was denied. Please enable permissions in your browser settings to go live.」
  - Fallback to audio-only mode activated automatically if camera is denied but microphone is available
  - Instructions shown to guide the teacher to enable permissions in browser settings
- If camera/mic permission is granted but device fails to initialize:
  - Error message shown with retry option
  - Detailed error logged to console for debugging
- All Agora SDK initialization errors caught and displayed as user-friendly messages; no silent failures
- Agora App ID and channel token must be correctly configured in .env; token generation Edge Function must return a valid token without errors

**Student Live Class View Fix (Critical):**
- When a student joins a live class:
  1. Student's own front camera turns ON and is displayed as a small self-preview overlay
  2. Teacher's live video feed is displayed as the main view
  3. Teacher's video and audio are received via Agora RTC subscription
  4. If teacher's video is not yet available, a loading indicator is shown until the feed is received
- Student video feed (self-preview) is displayed in a small overlay (picture-in-picture style) in a corner of the screen
- Student microphone is muted by default on join; student can unmute if permitted
- All Agora subscription errors caught and displayed as user-friendly messages

**Teacher Live Interface:**
- Self-view video feed (front camera)
- Student count (live)
- Class timer (elapsed)
- Controls: Mute/Unmute, Start/Stop video, Share screen, End class
- Recording indicator (always on, auto-start)
- Student list (who joined)
- Chat/query panel
- Attendance auto-marked
- Back button displayed; clicking Back shows a confirmation dialog before exiting the live interface

**Student Live Interface:**
- Teacher video feed (main view)
- Self-preview (student sees own face in small overlay — front camera)
- Class timer (remaining time)
- Controls: Video quality selector (Auto / 720p / 480p / 360p), Fullscreen toggle, Take notes (side panel), Take screenshot (save to device), Chat/query panel, Exit class
- Attendance auto-marked on join
- Back button displayed; clicking Back shows a confirmation dialog before exiting the live class

**Video Quality:**
- Auto (adaptive based on bandwidth)
- 720p (HD)
- 480p (SD)
- 360p (Low)
- Current quality indicator displayed
- Poor network: warning banner shown; video quality auto-adjusted; auto-reconnect on disconnect

**Fullscreen Mode:**
- Toggle fullscreen button
- Exit via ESC key or button
- Controls overlay maintained in fullscreen

### 21.4 Real-Time Chat and Query System

**Features:**
- Real-time messaging panel during live class (Socket.io)
- Student can send text queries
- Teacher sees all queries in live panel and can reply
- Chat history saved to database (live_chat table)
- Admin/Teacher can enable or disable chat globally or per class
- When chat is disabled, input is hidden and a message is shown: 「Chat is currently disabled by the teacher」

**Chat Panel UI:**
- Collapsible side panel
- Message list with sender name, message text, timestamp
- Input field with send button
- Teacher replies visually distinguished (different background color)
- Unread message badge on chat toggle button

**Admin Control:**
- Toggle in admin/teacher dashboard to enable/disable chat
- Setting persisted per class in database

### 21.5 Student Interaction Features

**Take Notes:**
- Side panel or popup during live class
- Rich text editor
- Auto-save notes to database (notes table) linked to class and student
- Download notes as PDF
- Notes timestamped with class elapsed time
- Notes accessible after class from student dashboard

**Take Screenshot:**
- Capture current video frame
- Save to device (Downloads folder)
- Filename format: ClassName_Timestamp.png

**Student Activity Tracking:**
- Active student count displayed to teacher in real time
- Raise hand feature: student clicks Raise Hand button; teacher sees raised hand indicator next to student name in student list
- Teacher can lower hand after acknowledging

### 21.6 Auto Recording System

**Recording Logic:**
- Recording starts automatically when teacher goes live (no manual action required)
- Recording indicator visible to teacher at all times
- Uses Agora Cloud Recording (mix mode): captures teacher video, audio, and screen share if active
- Encoded as MP4 (H.264)
- After class ends: recording processed, uploaded to Supabase Storage (bucket: live-class-recordings), database updated with recording URL, duration, and file size
- Notification sent to students when recording is available
- Recording upload failure: retry mechanism activated; admin notified; manual upload option provided

**File Naming:**
- Format: {class_id}_{subject}_{date}_{time}.mp4
- Example: 123_Mathematics_2026-03-22_10-00.mp4

**Access Control:**
- Only students assigned to batch can access recording
- Teacher and Admin can access all recordings
- Recording URLs protected (require authentication; signed URLs with expiry)

**Recorded Classes Section:**
- List of recorded classes with filter (subject, teacher, date) and sort (newest first)
- Card: subject, title, teacher name and image, recording date/time, duration, Watch Recording button, optional Download button
- Custom video player: play/pause, seek bar, volume, playback speed (0.5x / 1x / 1.25x / 1.5x / 2x), fullscreen, quality selector
- Download and right-click disabled on recordings
- Back button displayed on the recording player page; clicking Back navigates to the recorded classes list

### 21.7 Notification System

**Notification Types:**
- Class Scheduled: trigger on new class creation; recipients: batch students; content: class title, subject, teacher name, start time
- Class Reminder: trigger 10 minutes before start (cron job); recipients: batch students; content: class starting soon, countdown, Join Now button
- Class Live: trigger when teacher starts class; recipients: batch students; content: class is now live, teacher name, subject, Join Now button
- Class Ended: trigger when teacher ends class; recipients: students who joined; content: class ended, recording coming soon
- Recording Available: trigger when recording uploaded; recipients: batch students; content: recording now available, Watch Now button

**In-App Notification System:**
- Notification bell icon in header with unread count badge
- Dropdown panel with notification list
- Notification card: icon, title, message, relative timestamp, action button, mark as read button
- Mark all as read, clear all, notification history page
- Real-time delivery via Socket.io
- Optional notification sound
- Optional browser push notification (Web Push API; request permission on first login)
- Back button displayed on the notification history page; clicking Back navigates to the previous page

**Batch-Based Notification:**
- Only students in selected batch receive notifications
- No irrelevant notifications sent to other students

### 21.8 Batch Management

- Admin/Teacher can create batches (name, description)
- Assign students to batches (multi-select)
- Students can belong to multiple batches
- Batch-based access control for classes, recordings, notifications, and mock tests
- Admin can delete batch (with confirmation)

### 21.9 Attendance System

- Attendance auto-marked when student joins live class
- Join time and leave time recorded
- Duration calculated automatically
- Status: Present / Absent
- Teacher can view attendance report per class: student list, join/leave time, duration, status
- Export attendance as CSV or PDF
- Attendance dashboard: overall statistics, filter by class/date/batch, charts for attendance trends
- Back button displayed on the attendance report page; clicking Back navigates to the teacher control panel

### 21.10 Student Dashboard — Live Class Sections

**Upcoming Classes:**
- Card grid; each card: subject, title, teacher image and name, start/end time, countdown timer (real-time, turns red under 10 minutes), status badge
- Classes grouped or labeled by teacher name and subject for easy identification

**Live Classes (prominent, top of dashboard):**
- Card: subject, title, teacher image and name, animated live badge (pulsing red dot), Join Now button (large), elapsed class timer
- If multiple teachers are live simultaneously in different subjects, all live class cards are shown at the top

**Completed Classes (Recordings):**
- Card grid: subject, title, teacher image and name, recording date/time, duration, Watch Recording button, watched badge if already viewed
- Resume from last watched position (optional)

**Quick Stats:**
- Total classes attended, total hours watched

**Responsive Design:**
- Desktop: multi-column grid, sidebar for notifications
- Mobile: single-column, collapsible sections, compact cards, bottom navigation bar

### 21.11 Teacher Control Panel

**Sections:**
- Create New Class
- Scheduled Classes (table/card view with filter, sort, search; actions: edit, delete, start, duplicate)
- Live Classes (if any active — teacher can have multiple active live sessions simultaneously for different subjects)
- Completed Classes
- Attendance Reports
- Recordings Management
- Timetable Builder (see Section 21.16)
- Back button displayed on all sub-pages within the teacher control panel; clicking Back navigates to the main teacher control panel view

**Start Live Class Process:**
1. Teacher clicks Start Class
2. Pre-class setup screen: camera/mic check, video preview (front camera), audio test, screen share option, settings
3. Teacher clicks Go Live
4. Live class interface opens; front camera and microphone activate automatically; self-video preview displayed immediately; recording starts automatically; notifications sent to batch students
5. If multiple subjects are being taught simultaneously, each live session opens in its own independent interface or tab context; sessions do not interfere with each other

**End Live Class Process:**
1. Teacher clicks End Class
2. Confirmation dialog
3. Recording stops and saves
4. Attendance marked
5. Redirect to class summary (duration, attendance list, recording status, chat history)
6. Notifications sent to students
7. Back button displayed on the class summary page; clicking Back navigates to the teacher control panel

**Recordings Management:**
- List with filter/sort/search
- Actions: watch, download, delete (with confirmation), share (generate link with expiry)

### 21.12 Database Schema

(Unchanged from original PRD — all tables: users, student_profiles, co_admin_permissions, live_classes, batches, class_batches, batch_students, class_attendance, live_chat, notes, formulas, notifications, class_materials with all indexes as previously defined)

### 21.13 API Endpoints

(All API endpoints unchanged from original PRD — Authentication, Co-Admin Management, Student Management, Live Class Management, Chat, Notes, Formulas, Attendance, Notifications, Batch Management, WebRTC)

### 21.14 Real-Time Communication (Socket.io)

(All Socket.io events and rooms unchanged from original PRD)

### 21.15 Error Handling and Stability

(All error handling and stability rules unchanged from original PRD)

### 21.16 Co-Admin Timetable Builder (New)

#### 21.16.1 Overview
- Each Co-Admin (Teacher) can create and manage their own personal timetable
- The timetable is subject-wise and batch-wise: each timetable entry specifies a subject, a batch, a day of the week (or a specific date), a start time, and an end time
- The timetable is published by the Co-Admin and becomes visible to students in the assigned batches
- Students can view the timetable for their batch from their dashboard
- Admin can view all Co-Admin timetables from the admin panel

#### 21.16.2 Timetable Builder UI (Co-Admin)
- Accessible from the Teacher Control Panel under a dedicated 「Timetable」 section
- Displayed as a weekly grid view (Monday to Sunday) with time slots, and a list view toggle
- Co-Admin can add a timetable entry by clicking on a time slot or using an Add Entry button
- Add/Edit Entry form fields:
  - Subject (text input or dropdown from Co-Admin's subjects)
  - Batch (multi-select from Co-Admin's assigned batches)
  - Day of Week (Monday / Tuesday / Wednesday / Thursday / Friday / Saturday / Sunday) or Specific Date (date picker)
  - Start Time (time picker)
  - End Time (time picker)
  - Class Title (optional; defaults to subject name)
  - Notes/Description (optional)
- Validation: end time must be after start time; subject and at least one batch required
- Co-Admin can edit or delete any existing timetable entry
- Co-Admin can publish or unpublish the timetable; only published timetables are visible to students
- Timetable entries are color-coded by subject for visual clarity
- Co-Admin can duplicate a weekly timetable to the next week

#### 21.16.3 Student Timetable View
- Students can access the timetable from their dashboard under a 「Timetable」 or 「Class Schedule」 section
- Students see only the timetable entries for their assigned batches
- Timetable displayed as a weekly grid view and a list view
- Each entry shows: subject, teacher name, batch name, day/date, start time, end time, class title
- Entries are color-coded by subject
- Students can filter timetable by subject or batch
- If a timetable entry corresponds to a scheduled live class, a Join Now or View Class button is shown on the entry when the class is live or upcoming

#### 21.16.4 Admin Timetable View
- Admin can view all Co-Admin timetables from the admin panel under a 「Timetables」 section
- Admin can filter by Co-Admin name, subject, or batch
- Admin cannot edit Co-Admin timetables; view only

#### 21.16.5 Database Schema (Timetable)

**co_admin_timetable**
```sql
CREATE TABLE co_admin_timetable (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  co_admin_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  subject VARCHAR(255) NOT NULL,
  class_title VARCHAR(255),
  day_of_week VARCHAR(10) CHECK (day_of_week IN ('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday')),
  specific_date DATE,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  notes TEXT,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_timetable_co_admin ON co_admin_timetable(co_admin_id);
CREATE INDEX idx_timetable_published ON co_admin_timetable(is_published);
```

**co_admin_timetable_batches**
```sql
CREATE TABLE co_admin_timetable_batches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  timetable_entry_id UUID NOT NULL REFERENCES co_admin_timetable(id) ON DELETE CASCADE,
  batch_id UUID NOT NULL REFERENCES batches(id) ON DELETE CASCADE,
  UNIQUE(timetable_entry_id, batch_id)
);
```

#### 21.16.6 API Endpoints (Timetable)
- POST /api/timetable — create timetable entry (Co-Admin)
- GET /api/timetable — get own timetable entries (Co-Admin)
- PUT /api/timetable/:id — update timetable entry (Co-Admin)
- DELETE /api/timetable/:id — delete timetable entry (Co-Admin)
- PUT /api/timetable/:id/publish — publish or unpublish a timetable entry (Co-Admin)
- GET /api/timetable/student — get timetable entries for student's assigned batches (Student)
- GET /api/admin/timetables — get all timetable entries across all Co-Admins (Admin)

---

## 22. Advanced Enterprise HR Salary Management System

(All sections 22.1 through 22.17 remain unchanged from original PRD)

---

## 23. Global Back Button System

### 23.1 Overview
- A consistent Back button is present on all non-root pages and sub-pages across the entire application
- The Back button allows users to navigate to the immediately preceding page or the relevant parent section without relying on the browser's native back button
- Back button behavior is defined per page context to ensure predictable and intuitive navigation
- **The Back button must be implemented and rendered on every applicable page; absence of the Back button on any non-root page is treated as a critical bug**

### 23.2 Back Button Design and Placement
- Position: top-left of the page content area, above the main page title
- Appearance: left-arrow icon (←) followed by the label 「Back」
- Visible on both desktop and mobile layouts
- Consistent styling across all pages; inherits active theme colors
- On mobile: Back button remains accessible and does not overlap other UI elements
- **The Back button component must be included in the rendered DOM for every non-root page; it must not be conditionally hidden or omitted due to missing implementation**

### 23.3 Back Button Behavior Per Page Context

**Standard Pages (no active session or unsaved changes):**
- Clicking Back navigates to the immediately preceding page in the navigation stack
- If no preceding page exists (e.g., user navigated directly via URL), Back navigates to the main dashboard

**Module Entry Pages:**
- Clicking Back navigates to the main dashboard
- Examples: Mock Test List page, HR Dashboard, Module Control Panel, Timetable Builder main view

**Sub-Pages Within a Module:**
- Clicking Back navigates to the module's main entry page
- Examples:
  - Mock Test Attempt page → Back → Mock Test List
  - Mock Test Result page → Back → Mock Test List or Dashboard
  - Answer Review page → Back → Result page
  - Per-Test Analytics page → Back → Mock Test Management Dashboard
  - Student Detail View (Admin/Teacher) → Back → Per-Test Analytics page
  - Recording Player page → Back → Recorded Classes List
  - Attendance Report page → Back → Teacher Control Panel
  - Notification History page → Back → Previous page
  - Class Summary page (after ending live class) → Back → Teacher Control Panel
  - Teacher Control Panel sub-pages → Back → Teacher Control Panel main view

**Pages With Active Sessions or Unsaved Changes:**
- Clicking Back triggers a confirmation dialog before navigating away
- Confirmation dialog message: 「Are you sure you want to go back? Your progress may be lost.」
- Dialog options: Confirm (proceed with navigation) and Cancel (stay on current page)
- Both Confirm and Cancel buttons function correctly
- Examples of pages requiring confirmation dialog:
  - Mock Test Attempt page (test in progress)
  - Live Class interface (teacher or student currently in a live session)
  - Any form page with unsaved changes (e.g., Create Mock Test, Edit Co-Admin, Timetable Entry Form)

### 23.4 Back Button Implementation Requirements

- A shared BackButton component must be created and used consistently across all applicable pages
- The BackButton component accepts the following props:
  - destination: explicit target route (optional; if omitted, uses navigation stack history)
  - requiresConfirmation: boolean (default false); when true, shows confirmation dialog before navigating
  - confirmationMessage: string (optional; overrides default confirmation message)
- The BackButton component must be imported and rendered at the top of every non-root page component
- Pages that previously lacked a Back button must have the BackButton component added as part of this implementation
- The Back button must be visible immediately on page load; it must not appear only after user interaction or data fetch completion
- On mobile viewports, the Back button must be rendered in a touch-friendly size (minimum 44x44px tap target)

### 23.5 Complete Page Coverage (Back Button Required)

The following is a non-exhaustive list of pages that must include the Back button. All non-root pages not listed here are also required to include the Back button:

**Mock Test Module:**
- Mock Test List page (Back → Dashboard)
- Mock Test Create/Edit page (Back → Mock Test List; confirmation if unsaved changes)
- Mock Test Attempt page (Back → Mock Test List; confirmation dialog always shown)
- Mock Test Result page (Back → Mock Test List or Dashboard)
- Answer Review page (Back → Result page)
- Per-Test Analytics page (Back → Mock Test Management Dashboard)
- Student Detail View — Admin/Teacher (Back → Per-Test Analytics page)

**Live Class Module:**
- Teacher Live Class Interface (Back → confirmation dialog → Teacher Control Panel)
- Student Live Class Interface (Back → confirmation dialog → Student Dashboard)
- Recording Player page (Back → Recorded Classes List)
- Class Summary page after ending live class (Back → Teacher Control Panel)
- Attendance Report page (Back → Teacher Control Panel)

**Teacher Control Panel Sub-Pages:**
- All sub-pages within the Teacher Control Panel (Back → Teacher Control Panel main view)

**Timetable Module:**
- Timetable Builder main view (Back → Dashboard)
- Timetable Entry Form (Back → Timetable Builder; confirmation if unsaved changes)
- Student Timetable View (Back → Student Dashboard)
- Admin Timetable View (Back → Admin Panel)

**User Management Module:**
- Co-Admin Edit Form (Back → Co-Admin List; confirmation if unsaved changes)
- Student Edit Form (Back → Student List; confirmation if unsaved changes)
- Co-Admin Detail View (Back → Co-Admin List)
- Student Detail View (Back → Student List)

**HR Module:**
- All HR sub-pages (Back → HR Dashboard)
- HR Dashboard (Back → Main Dashboard)

**Notification Module:**
- Notification History page (Back → Previous page)

**Module Control:**
- Module Control Panel (Back → Admin Settings or Dashboard)

### 23.6 Back Button — Acceptance Criteria
- Back button is visible on all non-root pages and sub-pages across all modules immediately on page load
- Back button is positioned at the top-left of the page with a left-arrow icon and Back label
- Back button renders correctly and is not missing on any page listed in Section 23.5
- Clicking Back on standard pages navigates to the immediately preceding page in the navigation stack
- Clicking Back on module entry pages navigates to the main dashboard
- Clicking Back on pages with active sessions or unsaved changes shows a confirmation dialog before navigating
- Confirmation dialog options (Confirm and Cancel) function correctly
- Back button is visible and functional on both desktop and mobile layouts
- Back button tap target on mobile is at minimum 44x44px
- Shared BackButton component is used consistently; no page implements its own ad-hoc back navigation independently

---

## 24. Global Module Enable/Disable Control System

### 24.1 Overview
- Admin has a dedicated 「Module Control」 panel accessible from the main admin settings or sidebar
- Every major feature and module in the application can be individually enabled or disabled by Admin from this panel
- When a module is disabled, it is completely hidden from all user interfaces (students, teachers, and co-admins); no partial visibility
- When a module is re-enabled, it becomes immediately visible and functional for all applicable roles
- Module states are persisted in the database and applied globally on every page load
- Co-Admins and Students cannot access or modify module states

### 24.2 Module Control Panel UI
- Located in Admin settings under the label 「Module Control」 or 「Feature Management」
- Displayed as a categorized list of all modules with a toggle switch (ON/OFF) per module
- Each module entry shows: Module Name, Category, Current Status (Enabled/Disabled), Last Modified timestamp, toggle switch
- Changes take effect immediately without requiring a page reload for the Admin; other users see the change on their next page load or session refresh
- Confirmation dialog shown before disabling a critical module (e.g., Live Class, Mock Test): 「Are you sure you want to disable [Module Name]? This will hide it from all users immediately.」
- Admin can enable or disable all modules in a category at once using a category-level master toggle

### 24.3 Module Categories and Controllable Modules

**Category: Core Learning**
- Live Class System (enable/disable entire live class module)
- Recorded Classes (enable/disable access to recordings)
- Study Materials / Content Management
- PDF Viewer
- Doubt Section
- Notes Feature
- Timetable Builder

**Category: Assessment**
- Test and Exam Feature
- Mock Test System
- Question Bank

**Category: Tools and Utilities**
- Formula Library
- Calculator Suite (enable/disable the entire multi-type calculator suite)
- Chatbot

**Category: Communication**
- In-App Notifications
- Live Class Chat
- Daily Current Affairs

**Category: User and Access**
- Student Registration (enable/disable new student signups)
- Batch Management
- Co-Admin (Teacher) Role

**Category: Optional Modules (OFF by default)**
- Payment / Subscription Module (default: OFF)
- Latest Govt Jobs Module (default: OFF)

**Category: Administration**
- HR Salary Management System
- Audit Logs
- Global Filter and Sort System
- Language Toggle (English/Hindi/Hinglish)
- Dark/Light Mode Toggle
- Theme Selector

### 24.4 Database Schema (Module Control)

**module_settings**
```sql
CREATE TABLE module_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  module_key VARCHAR(100) NOT NULL UNIQUE,
  module_name VARCHAR(255) NOT NULL,
  category VARCHAR(100) NOT NULL,
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  is_critical BOOLEAN NOT NULL DEFAULT FALSE,
  updated_by UUID REFERENCES users(id),
  updated_at TIMESTAMP DEFAULT NOW(),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_module_settings_key ON module_settings(module_key);
CREATE INDEX idx_module_settings_category ON module_settings(module_key);
CREATE INDEX idx_module_settings_enabled ON module_settings(is_enabled);
```

### 24.5 API Endpoints (Module Control)

- GET /api/admin/modules — get all module settings with current states (Admin)
- PUT /api/admin/modules/:module_key — enable or disable a specific module (Admin)
- PUT /api/admin/modules/category/:category — enable or disable all modules in a category (Admin)
- GET /api/modules/active — get list of all currently enabled module keys (used by frontend on load to conditionally render modules; accessible to all authenticated roles)

---

## 25. System Stability and Code Quality

- All existing bugs fixed across all modules
- All broken modules restored to full functionality
- Error handling added to all API routes and frontend components
- Loading states added to all async operations
- All hardcoded colors replaced with CSS variable utility classes
- No invisible text in any theme or mode
- All modules tested end-to-end before deployment
- Backward compatibility maintained for all existing features and database schemas
- No existing modules removed or broken by new additions
- Advanced HR module integrated without affecting any existing module
- Mock test module fully fixed and integrated without affecting any existing module
- Global Module Control system integrated without affecting any existing module; all modules default to enabled except Payment/Subscription and Latest Govt Jobs which default to disabled
- Multi-type Calculator Suite integrated without affecting any existing module
- Live class Go Live fix integrated without affecting any existing module
- Timetable Builder integrated without affecting any existing module
- Hindi typing (keyboard-based Devanagari input) integrated without affecting any existing module
- Global Back Button system integrated across all modules and pages without affecting any existing module; Back button must be present and functional on every non-root page with no exceptions

---

## 26. Folder Structure

```
trikol-academy/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── live-class/
│   │   │   ├── chat/
│   │   │   ├── notes/
│   │   │   ├── formula/
│   │   │   ├── timetable/
│   │   │   │   ├── TimetableBuilder/
│   │   │   │   ├── TimetableWeeklyGrid/
│   │   │   │   ├── TimetableEntryForm/
│   │   │   │   └── StudentTimetableView/
│   │   │   ├── calculator/
│   │   │   │   ├── CalculatorSuitePopup/
│   │   │   │   ├── CalculatorTypeSelector/
│   │   │   │   ├── ScientificCalculator/
│   │   │   │   ├── BasicCalculator/
│   │   │   │   ├── AgeCalculator/
│   │   │   │   ├── BMICalculator/
│   │   │   │   ├── BMRCalculator/
│   │   │   │   ├── CalorieCalculator/
│   │   │   │   ├── BodyFatCalculator/
│   │   │   │   ├── IdealWeightCalculator/
│   │   │   │   ├── PregnancyCalculator/
│   │   │   │   ├── OvulationCalculator/
│   │   │   │   ├── SimpleInterestCalculator/
│   │   │   │   ├── CompoundInterestCalculator/
│   │   │   │   ├── EMICalculator/
│   │   │   │   ├── GSTCalculator/
│   │   │   │   ├── DiscountCalculator/
│   │   │   │   ├── ProfitLossCalculator/
│   │   │   │   ├── PercentageCalculator/
│   │   │   │   ├── SalaryCalculatorTool/
│   │   │   │   ├── TipCalculator/
│   │   │   │   ├── CurrencyConverter/
│   │   │   │   ├── LoanEligibilityCalculator/
│   │   │   │   ├── DateDifferenceCalculator/
│   │   │   │   ├── DayOfWeekCalculator/
│   │   │   │   ├── TimeZoneConverter/
│   │   │   │   ├── CountdownTimerCalculator/
│   │   │   │   ├── WorkingDaysCalculator/
│   │   │   │   ├── FractionCalculator/
│   │   │   │   ├── LCMHCFCalculator/
│   │   │   │   ├── PrimeFactorizationCalculator/
│   │   │   │   ├── NumberBaseConverter/
│   │   │   │   ├── QuadraticSolver/
│   │   │   │   ├── StatisticsCalculator/
│   │   │   │   ├── MatrixCalculator/
│   │   │   │   ├── TrigonometryCalculator/
│   │   │   │   ├── UnitConverters/
│   │   │   │   │   ├── LengthConverter/
│   │   │   │   │   ├── WeightConverter/
│   │   │   │   │   ├── TemperatureConverter/
│   │   │   │   │   ├── AreaConverter/
│   │   │   │   │   ├── VolumeConverter/
│   │   │   │   │   ├── SpeedConverter/
│   │   │   │   │   ├── TimeConverter/
│   │   │   │   │   ├── DataStorageConverter/
│   │   │   │   │   ├── PressureConverter/
│   │   │   │   │   ├── EnergyConverter/
│   │   │   │   │   ├── PowerConverter/
│   │   │   │   │   └── FuelEfficiencyConverter/
│   │   │   │   ├── OhmsLawCalculator/
│   │   │   │   ├── ElectricalPowerCalculator/
│   │   │   │   ├── ResistorColorCodeCalculator/
│   │   │   │   ├── CapacitorChargeCalculator/
│   │   │   │   ├── FrequencyWavelengthCalculator/
│   │   │   │   ├── ConcreteMixCalculator/
│   │   │   │   ├── SteelWeightCalculator/
│   │   │   │   ├── BrickMortarCalculator/
│   │   │   │   ├── VoltageDividerCalculator/
│   │   │   │   └── DecibelCalculator/
│   │   │   ├── notifications/
│   │   │   ├── auth/
│   │   │   ├── common/
│   │   │   │   └── BackButton/
│   │   │   │       ├── BackButton.jsx
│   │   │   │       └── BackButton.css
│   │   │   ├── hindi-input/
│   │   │   │   ├── HindiTypingToggle/
│   │   │   │   ├── TransliterationEngine/
│   │   │   │   └── DevanagariInputWrapper/
│   │   │   ├── user-management/
│   │   │   │   ├── CoAdminList/
│   │   │   │   ├── CoAdminEditForm/
│   │   │   │   ├── CoAdminPermissionsChecklist/
│   │   │   │   ├── CoAdminMyPermissions/
│   │   │   │   ├── StudentList/
│   │   │   │   └── StudentEditForm/
│   │   │   ├── mock-test/
│   │   │   │   ├── MockTestList/
│   │   │   │   ├── MockTestCreate/
│   │   │   │   ├── MockTestAttempt/
│   │   │   │   ├── MockTestResult/
│   │   │   │   ├── QuestionBank/
│   │   │   │   └── MockTestAnalytics/
│   │   │   ├── module-control/
│   │   │   │   └── ModuleControlPanel/
│   │   │   └── hr/
│   │   │       ├── EmployeeList/
│   │   │       ├── AttendanceManager/
│   │   │       ├── LeaveManager/
│   │   │       ├── PerformanceDashboard/
│   │   │       ├── SalaryDashboard/
│   │   │       ├── SalaryCard/
│   │   │       ├── SalarySlip/
│   │   │       ├── PayrollRunner/
│   │   │       ├── ReportsExport/
│   │   │       ├── AuditLog/
│   │   │       └── TeacherSelfView/
│   │   ├── pages/
│   │   │   ├── mock-test/
│   │   │   ├── hr/
│   │   │   ├── module-control/
│   │   │   ├── timetable/
│   │   │   └── user-management/
│   │   ├── hooks/
│   │   │   ├── useModuleEnabled.js
│   │   │   ├── useCalculatorSuite.js
│   │   │   ├── useTimetable.js
│   │   │   └── useHindiInput.js
│   │   ├── context/
│   │   │   └── ModuleContext.js
│   │   ├── styles/
│   │   │   └── variables.css
│   │   └── utils/
│   │       ├── salaryCalculator.js
│   │       ├── performanceCalculator.js
│   │       ├── mockTestScorer.js
│   │       ├── translationHelper.js
│   │       ├── exportHelper.js
│   │       ├── calculatorEngines.js
│   │       └── hindiTransliterator.js
├── backend/
│   ├── routes/
│   │   ├── auth.js
│   │   ├── admin/
│   │   │   ├── coAdmins.js
│   │   │   ├── students.js
│   │   │   └── modules.js
│   │   ├── live-classes.js
│   │   ├── chat.js
│   │   ├── notes.js
│   │   ├── formulas.js
│   │   ├── notifications.js
│   │   ├── batches.js
│   │   ├── mock-tests.js
│   │   ├── question-bank.js
│   │   ├── translations.js
│   │   ├── timetable.js
│   │   └── hr/
│   │       ├── employees.js
│   │       ├── allowances.js
│   │       ├── attendance.js
│   │       ├── leaves.js
│   │       ├── feedback.js
│   │       ├── performance.js
│   │       ├── salary.js
│   │       ├── payroll.js
│   │       ├── reports.js
│   │       └── auditLogs.js
│   ├── middleware/
│   │   ├── hrRoleCheck.js
│   │   ├── coAdminPermissionCheck.js
│   │   └── moduleEnabledCheck.js
│   ├── socket/
│   ├── cron/
│   │   ├── classReminder.js
│   │   ├── mockTestScheduler.js
│   │   └── autoPayroll.js
│   ├── utils/
│   │   ├── pdfGenerator.js
│   │   ├── excelGenerator.js
│   │   ├── salaryEngine.js
│   │   └── translationService.js
│   └── server.js
├── supabase/
│   └── functions/
│       └── (edge functions with fixed async handling and proper JSON responses)
├── scripts/
│   ├── setup.ps1
│   ├── setup.sh
│   └── start.sh
├── .vscode/
│   └── tasks.json
├── docker-compose.yml
├── Dockerfile
└── .env.example
```

---

## 27. Acceptance Criteria

**Edge Functions:**
- Co-admin creation completes without Edge Function errors
- All Edge Functions return HTTP 200 with { success: true, data: ... } on success
- All Edge Functions return structured JSON error on failure with appropriate HTTP status
- No unhandled promise rejections in Edge Functions

**Authentication:**
- Student can sign up with all required fields; duplicate mobile number rejected
- Student can log in via OTP; OTP expires after set time; resend OTP prompt shown on expiry
- Student can log in via mobile number and password
- Legacy name + password login works correctly
- Incorrect credentials show clear error message
- Session persists correctly after login; no session errors on page refresh

**Theme and UI:**
- No invisible text in any of the 14 theme presets
- Dark mode and light mode switch correctly; all components update
- Auto contrast applies correctly for all background/text combinations
- All hardcoded colors replaced with CSS variable utility classes

**Language, Hindi Typing, and Voice Input:**
- Three-mode language toggle (English/Hindi/Hinglish) applies correctly to UI text, dashboard, mock tests, PDF labels, current affairs, and all calculator labels
- When Admin or Teacher creates or adds a subject/category/topic, the system auto-generates and stores translations in all three language variants
- Switching language mode displays all content labels in the correct translated variant
- Auto-translated variants are editable by Admin
- Hindi text input accepted in all input fields (Devanagari Unicode)
- Hinglish text input accepted in all input fields (Roman script)
- Hindi typing toggle button (「अ」 or 「Hindi」) is visible and accessible adjacent to all major text input fields throughout the application
- Clicking the Hindi typing toggle activates phonetic Roman-to-Devanagari transliteration for that field; typing standard keyboard characters produces correct Devanagari output in real time
- Transliteration correctly handles common Hindi phonetic patterns, conjunct consonants, and matras
- Backspace and correction work correctly without breaking Devanagari character composition
- Hindi typing mode toggle state is per-field and does not affect other fields simultaneously
- Hindi typing is functional in all content creation forms: subject, category, topic, notes, doubt submission, chat messages, test questions, timetable entries, HR fields, and all other text inputs
- If the browser does not support the required input method, a fallback message is shown: 「Hindi keyboard typing is not supported on this browser. Please use voice input or paste Hindi text directly.」
- Voice input (mic button) captures speech in Hindi, English, and Hinglish based on active language mode
- Fallback message shown if Web Speech API not supported

**Live Class — Go Live Fix (Critical):**
- When teacher clicks Go Live, the front camera activates automatically without any manual steps
- Teacher's self-video preview is displayed immediately upon clicking Go Live
- Teacher's video feed is visible to students in the live class view without errors
- Student's own front camera activates on joining and is shown as a self-preview overlay
- If camera/mic permission is denied, a clear error message is shown with instructions; audio-only fallback activates automatically
- Agora token generation Edge Function returns a valid token without errors
- All Agora SDK initialization and subscription errors are caught and displayed as user-friendly messages
- No silent failures during Go Live or student join flow

**Co-Admin Simultaneous Live Sessions:**
- A Co-Admin can start live sessions for multiple subjects at the same time without sessions interfering with each other
- Each live session is independent and identified by teacher name, subject, and start time
- Students see all active live sessions for their batch at the top of their dashboard

**Timetable Builder:**
- Co-Admin can access the Timetable Builder from the Teacher Control Panel
- Co-Admin can add, edit, and delete timetable entries with subject, batch, day/date, start time, and end time
- Co-Admin can publish or unpublish the timetable
- Published timetable entries are visible to students in the assigned batches
- Students can view the timetable filtered by their batch from their dashboard
- Admin can view all Co-Admin timetables from the admin panel
- Timetable entries are color-coded by subject
- Timetable Builder module can be enabled or disabled from the Module Control panel

**Co-Admin Permission Display (Fixed):**
- After Admin saves permissions for a Co-Admin, the 「My Permissions」 section in the Co-Admin's dashboard immediately reflects the updated permission set on next session load or refresh
- Co-Admin can see a clear, readable list of all currently granted permissions
- Features or menu items for which permission is not granted are hidden or shown as disabled with a tooltip
- Co-Admin list table in Admin panel always shows the correct and up-to-date permission summary for each Co-Admin
- Revoking a permission takes effect on the Co-Admin's next session refresh without requiring full logout

**Co-Admin Edit and Permissions:**
- Admin can open the edit form for any existing Co-Admin from the Co-Admin list
- Edit form is pre-filled with the Co-Admin's current data and current permission selections
- Admin can select or deselect individual permissions from the full permissions checklist
- At least one permission must be selected; saving with zero permissions is blocked with a validation message
- On save: Co-Admin record and permissions updated successfully; success confirmation shown
- Updated permissions take effect immediately on the Co-Admin's next session refresh or login

**Student Edit:**
- Admin can open the edit form for any existing student from the student list
- Edit form is pre-filled with the student's current data including current batch assignments
- Admin can update Name, Mobile Number, State, City, Date of Birth, Batch Assignment, and Account Status
- Mobile Number uniqueness enforced on save; duplicate mobile number rejected with clear error
- Batch assignment changes take effect immediately
- On save: student record updated successfully; success confirmation shown

**Calculator Suite:**
- Calculator button is present and visible in the top dashboard/header area
- Clicking the Calculator button opens the Calculator Suite popup
- Calculator Type Selection screen displays all available calculator types organized by category
- User can select any calculator type and it opens correctly within the popup
- User can navigate back to the Calculator Type Selection screen from within any calculator
- The popup is draggable and can be repositioned on screen
- All calculator types listed in Section 17.3 are present and functional
- All calculations across all calculator types produce correct results
- Scientific Calculator numeric keypad matches the specified 4-column grid layout
- Scientific function keys are grouped in a visually distinct section
- Physical keyboard input maps correctly to Scientific Calculator actions
- Input validation is applied across all calculators; invalid inputs show inline error messages
- Language toggle applies to all calculator labels and result labels
- Calculator Suite module can be enabled or disabled from the Module Control panel

**Global Module Control:**
- Module Control panel is accessible to Admin only
- All listed modules appear in the panel with correct category grouping and toggle switches
- Toggling a module OFF immediately hides it from all user interfaces for students and teachers on their next page load or session refresh
- Toggling a module ON immediately restores visibility and functionality
- Category-level master toggle enables or disables all modules in that category at once
- Confirmation dialog appears before disabling a critical module
- Payment/Subscription and Latest Govt Jobs modules default to OFF on initial setup
- Module states are persisted in the database; states survive server restarts
- All module-related API endpoints respect the enabled state; requests to disabled module endpoints return a structured error response

**Back Button:**
- Back button is visible on all non-root pages and sub-pages across all modules immediately on page load
- Back button is positioned at the top-left of the page with a left-arrow icon and Back label
- Back button is not missing on any page; absence of Back button on any non-root page is treated as a critical bug
- Shared BackButton component is used consistently across all pages; no ad-hoc implementations
- Clicking Back on standard pages navigates to the immediately preceding page in the navigation stack
- Clicking Back on module entry pages navigates to the main dashboard
- Clicking Back on pages with active sessions or unsaved changes shows a confirmation dialog before navigating
- Confirmation dialog options (Confirm and Cancel) function correctly
- Back button is visible and functional on both desktop and mobile layouts
- Back button tap target on mobile is at minimum 44x44px
- Back button is present and functional on the following pages (non-exhaustive):
  - Mock Test Attempt page
  - Mock Test Result page
  - Answer Review page
  - Per-Test Analytics page
  - Student Detail View (Admin/Teacher)
  - Recording Player page
  - Attendance Report page
  - Notification History page
  - Class Summary page (after ending live class)
  - All Teacher Control Panel sub-pages
  - Live Class interface (teacher and student)
  - All HR module sub-pages
  - All Timetable Builder sub-pages
  - All User Management sub-pages
  - All Module Control sub-pages

**Live Class, Chat, Recording, Notifications, Attendance, Formula Library, Auto-Run System, Mock Test System, Advanced HR Salary Management System:**
- All acceptance criteria from the original PRD remain unchanged and fully applicable

**Stability:**
- All existing modules function correctly after new additions
- All error states display user-friendly messages
- Loading states shown for all async operations
- No blank screens or unhandled exceptions in production

---

## 28. Features Not Implemented in This Release

- Payment/subscription module (OFF by default; not activated)
- Latest Govt Jobs module (OFF by default; not activated)
- Multi-teacher simultaneous live streaming to a single shared channel (each teacher's session is independent)
- Mobile native app (iOS/Android)
- AI-based doubt resolution
- Advanced analytics and reporting beyond attendance
- Third-party LMS integrations
- HR module: multi-branch or department-level payroll
- HR module: automated payroll disbursement or direct bank transfer integration
- HR module: tax (TDS) calculation beyond PF
- HR module: gratuity or ESI calculation
- HR module: multi-currency payroll
- Mock test: AI-based question generation
- Mock test: proctoring or webcam monitoring
- Auto-translation: real-time translation during live class chat
- Module Control: role-level module visibility (currently module ON/OFF applies globally to all non-admin roles)
- Calculator Suite: live currency exchange rate API integration (currency converter uses static rate table)
- Calculator Suite: public holiday database integration for Working Days Calculator (holidays entered manually)
- Timetable: automated live class creation directly from timetable entries
- Timetable: student-level individual timetable customization
- Hindi typing: OS-level IME integration (transliteration is implemented entirely in the frontend)
- Hindi typing: offline transliteration dictionary or AI-based word prediction beyond basic phonetic mapping