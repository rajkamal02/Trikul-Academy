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
- Can schedule multiple simultaneous live classes for different subjects at the same time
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
- Permissions granted by Admin are displayed clearly in the Co-Admin's own dashboard under a 「My Permissions」 section
- If a permission is not granted, the corresponding menu item or action is hidden or shown as disabled with a tooltip: 「Permission not granted by Admin」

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

### 3.1 Student Signup
- Fields: Name, Mobile Number, Password, Confirm Password, State, City, Date of Birth
- Validation: all fields required; password and confirm password must match; mobile number must be unique
- On successful signup: account created, redirect to dashboard

### 3.2 Student Login
- Method 1: Mobile Number + OTP
- Method 2: Mobile Number + Password
- Method 3: Name + Password (Legacy)

### 3.3 Admin/Teacher Login
- Existing authentication system remains unchanged

### 3.4 Session Handling
- Proper session token issued on successful login
- Session persisted securely; no login errors on page refresh
- Session invalidated on logout

---

## 4. SQL Database Schema File — all_sql_queries.txt

### 4.1 Overview
- A single file named all_sql_queries.txt must be generated and included in the project
- The file contains all CREATE TABLE statements, indexes, and constraints for the entire backend database
- Statements are organized by module for readability
- All statements must be fully executable without errors
- All foreign key references must point to tables defined earlier in the file
- All primary keys use UUID type with uuid_generate_v4() as default
- All timestamps use TIMESTAMP DEFAULT NOW()
- The file must be placed at the project root or in a /database/ directory

### 4.2 Module: Core Users and Authentication

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS \"uuid-ossp\";

-- Users (shared table for Admin, Co-Admin, Student)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE,
  mobile_number VARCHAR(20) UNIQUE NOT NULL,
  password_hash TEXT,
  role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'co_admin', 'student')),
  profile_photo_url TEXT,
  state VARCHAR(100),
  city VARCHAR(100),
  date_of_birth DATE,
  account_status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (account_status IN ('active', 'inactive')),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_mobile ON users(mobile_number);
CREATE INDEX idx_users_status ON users(account_status);

-- OTP Records
CREATE TABLE otp_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  mobile_number VARCHAR(20) NOT NULL,
  otp_code VARCHAR(10) NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  is_used BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_otp_mobile ON otp_records(mobile_number);
CREATE INDEX idx_otp_expires ON otp_records(expires_at);

-- Sessions
CREATE TABLE sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  session_token TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_sessions_user ON sessions(user_id);
CREATE INDEX idx_sessions_token ON sessions(session_token);
```

### 4.3 Module: Co-Admin Permissions

```sql
CREATE TABLE co_admin_permissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  co_admin_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  permission_key VARCHAR(100) NOT NULL,
  is_granted BOOLEAN NOT NULL DEFAULT FALSE,
  granted_by UUID REFERENCES users(id),
  updated_at TIMESTAMP DEFAULT NOW(),
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(co_admin_id, permission_key)
);

CREATE INDEX idx_co_admin_permissions_user ON co_admin_permissions(co_admin_id);
CREATE INDEX idx_co_admin_permissions_key ON co_admin_permissions(permission_key);
```

### 4.4 Module: Batches and Student Assignments

```sql
CREATE TABLE batches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE batch_students (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  batch_id UUID NOT NULL REFERENCES batches(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  assigned_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(batch_id, student_id)
);

CREATE INDEX idx_batch_students_batch ON batch_students(batch_id);
CREATE INDEX idx_batch_students_student ON batch_students(student_id);
```

### 4.5 Module: Live Classes

```sql
CREATE TABLE live_classes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  subject VARCHAR(255) NOT NULL,
  class_title VARCHAR(255) NOT NULL,
  teacher_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  start_time TIMESTAMP NOT NULL,
  end_time TIMESTAMP NOT NULL,
  duration_minutes INTEGER,
  description TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'scheduled' CHECK (status IN ('draft', 'scheduled', 'live', 'completed', 'cancelled')),
  agora_channel_name VARCHAR(255),
  recording_url TEXT,
  recording_duration_seconds INTEGER,
  recording_file_size_bytes BIGINT,
  chat_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_live_classes_teacher ON live_classes(teacher_id);
CREATE INDEX idx_live_classes_status ON live_classes(status);
CREATE INDEX idx_live_classes_start ON live_classes(start_time);

CREATE TABLE class_batches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  class_id UUID NOT NULL REFERENCES live_classes(id) ON DELETE CASCADE,
  batch_id UUID NOT NULL REFERENCES batches(id) ON DELETE CASCADE,
  UNIQUE(class_id, batch_id)
);

CREATE INDEX idx_class_batches_class ON class_batches(class_id);
CREATE INDEX idx_class_batches_batch ON class_batches(batch_id);

CREATE TABLE class_materials (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  class_id UUID NOT NULL REFERENCES live_classes(id) ON DELETE CASCADE,
  file_name VARCHAR(255) NOT NULL,
  file_url TEXT NOT NULL,
  file_type VARCHAR(50),
  uploaded_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_class_materials_class ON class_materials(class_id);

CREATE TABLE class_attendance (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  class_id UUID NOT NULL REFERENCES live_classes(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  joined_at TIMESTAMP,
  left_at TIMESTAMP,
  duration_seconds INTEGER,
  status VARCHAR(20) NOT NULL DEFAULT 'absent' CHECK (status IN ('present', 'absent')),
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(class_id, student_id)
);

CREATE INDEX idx_class_attendance_class ON class_attendance(class_id);
CREATE INDEX idx_class_attendance_student ON class_attendance(student_id);
```

### 4.6 Module: Live Chat

```sql
CREATE TABLE live_chat (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  class_id UUID NOT NULL REFERENCES live_classes(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  sender_role VARCHAR(20) NOT NULL CHECK (sender_role IN ('admin', 'co_admin', 'student')),
  message TEXT NOT NULL,
  is_query BOOLEAN NOT NULL DEFAULT FALSE,
  reply_to_id UUID REFERENCES live_chat(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_live_chat_class ON live_chat(class_id);
CREATE INDEX idx_live_chat_sender ON live_chat(sender_id);
```

### 4.7 Module: Notes

```sql
CREATE TABLE notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  class_id UUID REFERENCES live_classes(id) ON DELETE SET NULL,
  content TEXT NOT NULL,
  class_elapsed_seconds INTEGER,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_notes_student ON notes(student_id);
CREATE INDEX idx_notes_class ON notes(class_id);
```

### 4.8 Module: Doubts

```sql
CREATE TABLE doubts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  subject VARCHAR(255),
  question_text TEXT NOT NULL,
  attachment_url TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'answered', 'closed')),
  answered_by UUID REFERENCES users(id),
  answer_text TEXT,
  answered_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_doubts_student ON doubts(student_id);
CREATE INDEX idx_doubts_status ON doubts(status);
```

### 4.9 Module: Formula Library

```sql
CREATE TABLE formula_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL UNIQUE,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE formulas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  category_id UUID NOT NULL REFERENCES formula_categories(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  expression TEXT NOT NULL,
  description TEXT,
  pdf_url TEXT,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_formulas_category ON formulas(category_id);
```

### 4.10 Module: Notifications

```sql
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  recipient_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  notification_type VARCHAR(100) NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  action_url TEXT,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_notifications_recipient ON notifications(recipient_id);
CREATE INDEX idx_notifications_read ON notifications(is_read);
CREATE INDEX idx_notifications_type ON notifications(notification_type);
```

### 4.11 Module: Content Management

```sql
CREATE TABLE subjects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  subject_id UUID REFERENCES subjects(id) ON DELETE SET NULL,
  name VARCHAR(255) NOT NULL,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_categories_subject ON categories(subject_id);

CREATE TABLE topics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  name VARCHAR(255) NOT NULL,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_topics_category ON topics(category_id);

CREATE TABLE content_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  topic_id UUID REFERENCES topics(id) ON DELETE SET NULL,
  title VARCHAR(255) NOT NULL,
  content_type VARCHAR(50) NOT NULL CHECK (content_type IN ('video', 'pdf', 'image', 'audio', 'text', 'link')),
  file_url TEXT,
  description TEXT,
  is_protected BOOLEAN NOT NULL DEFAULT TRUE,
  uploaded_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_content_items_topic ON content_items(topic_id);
CREATE INDEX idx_content_items_type ON content_items(content_type);
```

### 4.12 Module: Language Translations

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

### 4.13 Module: Tests and Exams

```sql
CREATE TABLE tests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  subject VARCHAR(255),
  description TEXT,
  total_marks INTEGER NOT NULL,
  pass_marks INTEGER NOT NULL,
  duration_minutes INTEGER NOT NULL,
  negative_marking BOOLEAN NOT NULL DEFAULT FALSE,
  negative_marks_per_wrong NUMERIC(5,2) DEFAULT 0,
  shuffle_questions BOOLEAN NOT NULL DEFAULT FALSE,
  show_result_immediately BOOLEAN NOT NULL DEFAULT TRUE,
  status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'completed')),
  created_by UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_tests_created_by ON tests(created_by);
CREATE INDEX idx_tests_status ON tests(status);

CREATE TABLE test_batches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  test_id UUID NOT NULL REFERENCES tests(id) ON DELETE CASCADE,
  batch_id UUID NOT NULL REFERENCES batches(id) ON DELETE CASCADE,
  UNIQUE(test_id, batch_id)
);

CREATE TABLE test_questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  test_id UUID NOT NULL REFERENCES tests(id) ON DELETE CASCADE,
  question_order INTEGER NOT NULL,
  question_type VARCHAR(20) NOT NULL CHECK (question_type IN ('single_correct', 'multiple_correct', 'true_false', 'short_answer')),
  question_text TEXT NOT NULL,
  options JSONB,
  correct_answers JSONB NOT NULL,
  explanation TEXT,
  marks INTEGER NOT NULL DEFAULT 1,
  negative_marks NUMERIC(5,2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_test_questions_test ON test_questions(test_id);

CREATE TABLE test_attempts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  test_id UUID NOT NULL REFERENCES tests(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  started_at TIMESTAMP DEFAULT NOW(),
  submitted_at TIMESTAMP,
  time_taken_seconds INTEGER,
  status VARCHAR(20) NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'submitted', 'auto_submitted')),
  marks_obtained NUMERIC(8,2) DEFAULT 0,
  total_marks INTEGER NOT NULL,
  percentage NUMERIC(5,2) DEFAULT 0,
  passed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(test_id, student_id)
);

CREATE INDEX idx_test_attempts_test ON test_attempts(test_id);
CREATE INDEX idx_test_attempts_student ON test_attempts(student_id);
```

### 4.14 Module: Mock Test System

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
  negative_marks_per_wrong NUMERIC(5,2) DEFAULT 0,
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

CREATE INDEX idx_mock_tests_status ON mock_tests(status);
CREATE INDEX idx_mock_tests_created_by ON mock_tests(created_by);

CREATE TABLE mock_test_batches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  test_id UUID NOT NULL REFERENCES mock_tests(id) ON DELETE CASCADE,
  batch_id UUID NOT NULL REFERENCES batches(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(test_id, batch_id)
);

CREATE INDEX idx_mock_test_batches_test ON mock_test_batches(test_id);
CREATE INDEX idx_mock_test_batches_batch ON mock_test_batches(batch_id);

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
  negative_marks NUMERIC(5,2) DEFAULT 0,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_question_bank_subject ON question_bank(subject);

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
  negative_marks NUMERIC(5,2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_mock_test_questions_test ON mock_test_questions(test_id);

CREATE TABLE mock_test_attempts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  test_id UUID NOT NULL REFERENCES mock_tests(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  started_at TIMESTAMP DEFAULT NOW(),
  submitted_at TIMESTAMP,
  time_taken_seconds INTEGER,
  status VARCHAR(20) NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'submitted', 'auto_submitted')),
  total_marks INTEGER NOT NULL,
  marks_obtained NUMERIC(8,2) DEFAULT 0,
  correct_count INTEGER DEFAULT 0,
  wrong_count INTEGER DEFAULT 0,
  unattempted_count INTEGER DEFAULT 0,
  percentage NUMERIC(5,2) DEFAULT 0,
  passed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(test_id, student_id)
);

CREATE INDEX idx_mock_test_attempts_test ON mock_test_attempts(test_id);
CREATE INDEX idx_mock_test_attempts_student ON mock_test_attempts(student_id);

CREATE TABLE mock_test_answers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  attempt_id UUID NOT NULL REFERENCES mock_test_attempts(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES mock_test_questions(id) ON DELETE CASCADE,
  selected_answers JSONB,
  is_marked_for_review BOOLEAN DEFAULT FALSE,
  is_correct BOOLEAN,
  marks_awarded NUMERIC(5,2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(attempt_id, question_id)
);

CREATE INDEX idx_mock_test_answers_attempt ON mock_test_answers(attempt_id);
```

### 4.15 Module: Timetable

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

CREATE TABLE co_admin_timetable_batches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  timetable_entry_id UUID NOT NULL REFERENCES co_admin_timetable(id) ON DELETE CASCADE,
  batch_id UUID NOT NULL REFERENCES batches(id) ON DELETE CASCADE,
  UNIQUE(timetable_entry_id, batch_id)
);
```

### 4.16 Module: Global Module Control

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
CREATE INDEX idx_module_settings_category ON module_settings(category);
CREATE INDEX idx_module_settings_enabled ON module_settings(is_enabled);

-- Seed default module states
INSERT INTO module_settings (module_key, module_name, category, is_enabled, is_critical) VALUES
  ('live_class', 'Live Class System', 'Core Learning', TRUE, TRUE),
  ('recorded_classes', 'Recorded Classes', 'Core Learning', TRUE, FALSE),
  ('study_materials', 'Study Materials / Content Management', 'Core Learning', TRUE, FALSE),
  ('pdf_viewer', 'PDF Viewer', 'Core Learning', TRUE, FALSE),
  ('doubt_section', 'Doubt Section', 'Core Learning', TRUE, FALSE),
  ('notes_feature', 'Notes Feature', 'Core Learning', TRUE, FALSE),
  ('timetable_builder', 'Timetable Builder', 'Core Learning', TRUE, FALSE),
  ('test_exam', 'Test and Exam Feature', 'Assessment', TRUE, FALSE),
  ('mock_test', 'Mock Test System', 'Assessment', TRUE, TRUE),
  ('question_bank', 'Question Bank', 'Assessment', TRUE, FALSE),
  ('formula_library', 'Formula Library', 'Tools and Utilities', TRUE, FALSE),
  ('calculator_suite', 'Calculator Suite', 'Tools and Utilities', TRUE, FALSE),
  ('chatbot', 'Chatbot', 'Tools and Utilities', TRUE, FALSE),
  ('in_app_notifications', 'In-App Notifications', 'Communication', TRUE, FALSE),
  ('live_class_chat', 'Live Class Chat', 'Communication', TRUE, FALSE),
  ('daily_current_affairs', 'Daily Current Affairs', 'Communication', TRUE, FALSE),
  ('student_registration', 'Student Registration', 'User and Access', TRUE, FALSE),
  ('batch_management', 'Batch Management', 'User and Access', TRUE, FALSE),
  ('co_admin_role', 'Co-Admin (Teacher) Role', 'User and Access', TRUE, FALSE),
  ('payment_subscription', 'Payment / Subscription Module', 'Optional Modules', FALSE, FALSE),
  ('latest_govt_jobs', 'Latest Govt Jobs Module', 'Optional Modules', FALSE, FALSE),
  ('hr_salary_management', 'HR Salary Management System', 'Administration', TRUE, FALSE),
  ('audit_logs', 'Audit Logs', 'Administration', TRUE, FALSE),
  ('global_filter_sort', 'Global Filter and Sort System', 'Administration', TRUE, FALSE),
  ('language_toggle', 'Language Toggle (English/Hindi/Hinglish)', 'Administration', TRUE, FALSE),
  ('dark_light_mode', 'Dark/Light Mode Toggle', 'Administration', TRUE, FALSE),
  ('theme_selector', 'Theme Selector', 'Administration', TRUE, FALSE);
```

### 4.17 Module: Advanced HR Salary Management System

```sql
CREATE TABLE hr_employees (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  employee_code VARCHAR(50) UNIQUE NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  mobile_number VARCHAR(20),
  designation VARCHAR(255),
  department VARCHAR(255),
  date_of_joining DATE NOT NULL,
  date_of_leaving DATE,
  employment_type VARCHAR(50) CHECK (employment_type IN ('full_time', 'part_time', 'contract', 'intern')),
  account_status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (account_status IN ('active', 'inactive', 'terminated')),
  bank_account_number VARCHAR(50),
  bank_name VARCHAR(255),
  ifsc_code VARCHAR(20),
  pan_number VARCHAR(20),
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_hr_employees_user ON hr_employees(user_id);
CREATE INDEX idx_hr_employees_status ON hr_employees(account_status);
CREATE INDEX idx_hr_employees_department ON hr_employees(department);

CREATE TABLE hr_salary_structures (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL UNIQUE,
  basic_salary NUMERIC(12,2) NOT NULL DEFAULT 0,
  hra NUMERIC(12,2) DEFAULT 0,
  da NUMERIC(12,2) DEFAULT 0,
  ta NUMERIC(12,2) DEFAULT 0,
  medical_allowance NUMERIC(12,2) DEFAULT 0,
  other_allowances NUMERIC(12,2) DEFAULT 0,
  pf_employee_percent NUMERIC(5,2) DEFAULT 12,
  pf_employer_percent NUMERIC(5,2) DEFAULT 12,
  professional_tax NUMERIC(10,2) DEFAULT 0,
  tds NUMERIC(10,2) DEFAULT 0,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE hr_employee_salary_assignments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id UUID NOT NULL REFERENCES hr_employees(id) ON DELETE CASCADE,
  salary_structure_id UUID NOT NULL REFERENCES hr_salary_structures(id) ON DELETE RESTRICT,
  effective_from DATE NOT NULL,
  effective_to DATE,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_salary_assignments_employee ON hr_employee_salary_assignments(employee_id);

CREATE TABLE hr_allowances (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id UUID NOT NULL REFERENCES hr_employees(id) ON DELETE CASCADE,
  allowance_type VARCHAR(100) NOT NULL,
  amount NUMERIC(12,2) NOT NULL,
  month INTEGER NOT NULL CHECK (month BETWEEN 1 AND 12),
  year INTEGER NOT NULL,
  remarks TEXT,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_hr_allowances_employee ON hr_allowances(employee_id);

CREATE TABLE hr_deductions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id UUID NOT NULL REFERENCES hr_employees(id) ON DELETE CASCADE,
  deduction_type VARCHAR(100) NOT NULL,
  amount NUMERIC(12,2) NOT NULL,
  month INTEGER NOT NULL CHECK (month BETWEEN 1 AND 12),
  year INTEGER NOT NULL,
  remarks TEXT,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_hr_deductions_employee ON hr_deductions(employee_id);

CREATE TABLE hr_attendance (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id UUID NOT NULL REFERENCES hr_employees(id) ON DELETE CASCADE,
  attendance_date DATE NOT NULL,
  check_in_time TIMESTAMP,
  check_out_time TIMESTAMP,
  status VARCHAR(20) NOT NULL CHECK (status IN ('present', 'absent', 'half_day', 'holiday', 'leave', 'weekend')),
  remarks TEXT,
  marked_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(employee_id, attendance_date)
);

CREATE INDEX idx_hr_attendance_employee ON hr_attendance(employee_id);
CREATE INDEX idx_hr_attendance_date ON hr_attendance(attendance_date);

CREATE TABLE hr_leave_types (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL UNIQUE,
  max_days_per_year INTEGER NOT NULL DEFAULT 0,
  is_paid BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE hr_leave_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id UUID NOT NULL REFERENCES hr_employees(id) ON DELETE CASCADE,
  leave_type_id UUID NOT NULL REFERENCES hr_leave_types(id) ON DELETE RESTRICT,
  from_date DATE NOT NULL,
  to_date DATE NOT NULL,
  total_days INTEGER NOT NULL,
  reason TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),
  reviewed_by UUID REFERENCES users(id),
  reviewed_at TIMESTAMP,
  review_remarks TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_hr_leave_requests_employee ON hr_leave_requests(employee_id);
CREATE INDEX idx_hr_leave_requests_status ON hr_leave_requests(status);

CREATE TABLE hr_performance_reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id UUID NOT NULL REFERENCES hr_employees(id) ON DELETE CASCADE,
  review_period_month INTEGER NOT NULL CHECK (review_period_month BETWEEN 1 AND 12),
  review_period_year INTEGER NOT NULL,
  rating NUMERIC(3,1) CHECK (rating BETWEEN 0 AND 5),
  feedback TEXT,
  reviewed_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(employee_id, review_period_month, review_period_year)
);

CREATE INDEX idx_hr_performance_employee ON hr_performance_reviews(employee_id);

CREATE TABLE hr_payroll_runs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  month INTEGER NOT NULL CHECK (month BETWEEN 1 AND 12),
  year INTEGER NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'processed', 'finalized')),
  total_gross NUMERIC(14,2) DEFAULT 0,
  total_deductions NUMERIC(14,2) DEFAULT 0,
  total_net NUMERIC(14,2) DEFAULT 0,
  processed_by UUID REFERENCES users(id),
  processed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(month, year)
);

CREATE TABLE hr_salary_slips (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  payroll_run_id UUID NOT NULL REFERENCES hr_payroll_runs(id) ON DELETE CASCADE,
  employee_id UUID NOT NULL REFERENCES hr_employees(id) ON DELETE CASCADE,
  month INTEGER NOT NULL CHECK (month BETWEEN 1 AND 12),
  year INTEGER NOT NULL,
  basic_salary NUMERIC(12,2) DEFAULT 0,
  hra NUMERIC(12,2) DEFAULT 0,
  da NUMERIC(12,2) DEFAULT 0,
  ta NUMERIC(12,2) DEFAULT 0,
  medical_allowance NUMERIC(12,2) DEFAULT 0,
  other_allowances NUMERIC(12,2) DEFAULT 0,
  total_allowances NUMERIC(12,2) DEFAULT 0,
  gross_salary NUMERIC(12,2) DEFAULT 0,
  pf_employee NUMERIC(10,2) DEFAULT 0,
  pf_employer NUMERIC(10,2) DEFAULT 0,
  professional_tax NUMERIC(10,2) DEFAULT 0,
  tds NUMERIC(10,2) DEFAULT 0,
  other_deductions NUMERIC(10,2) DEFAULT 0,
  total_deductions NUMERIC(12,2) DEFAULT 0,
  net_salary NUMERIC(12,2) DEFAULT 0,
  working_days INTEGER DEFAULT 0,
  present_days INTEGER DEFAULT 0,
  absent_days INTEGER DEFAULT 0,
  leave_days INTEGER DEFAULT 0,
  slip_pdf_url TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(payroll_run_id, employee_id)
);

CREATE INDEX idx_salary_slips_employee ON hr_salary_slips(employee_id);
CREATE INDEX idx_salary_slips_payroll ON hr_salary_slips(payroll_run_id);

CREATE TABLE hr_audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  performed_by UUID REFERENCES users(id),
  action VARCHAR(255) NOT NULL,
  entity_type VARCHAR(100) NOT NULL,
  entity_id UUID,
  old_value JSONB,
  new_value JSONB,
  ip_address VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_hr_audit_logs_user ON hr_audit_logs(performed_by);
CREATE INDEX idx_hr_audit_logs_entity ON hr_audit_logs(entity_type, entity_id);
CREATE INDEX idx_hr_audit_logs_created ON hr_audit_logs(created_at);
```

### 4.18 Module: Payments and Subscriptions (OFF by default)

```sql
CREATE TABLE subscription_plans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  price NUMERIC(10,2) NOT NULL,
  duration_days INTEGER NOT NULL,
  features JSONB,
  is_active BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE student_subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plan_id UUID NOT NULL REFERENCES subscription_plans(id) ON DELETE RESTRICT,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'inactive' CHECK (status IN ('active', 'inactive', 'expired', 'cancelled')),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_student_subscriptions_student ON student_subscriptions(student_id);
CREATE INDEX idx_student_subscriptions_status ON student_subscriptions(status);

CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  subscription_id UUID REFERENCES student_subscriptions(id) ON DELETE SET NULL,
  amount NUMERIC(10,2) NOT NULL,
  currency VARCHAR(10) NOT NULL DEFAULT 'INR',
  payment_method VARCHAR(50),
  transaction_id VARCHAR(255) UNIQUE,
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'success', 'failed', 'refunded')),
  payment_gateway VARCHAR(100),
  gateway_response JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_payments_student ON payments(student_id);
CREATE INDEX idx_payments_status ON payments(status);
```

### 4.19 Module: Daily Current Affairs

```sql
CREATE TABLE current_affairs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  category VARCHAR(100),
  published_date DATE NOT NULL,
  image_url TEXT,
  source_url TEXT,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_current_affairs_date ON current_affairs(published_date);
CREATE INDEX idx_current_affairs_published ON current_affairs(is_published);
```

### 4.20 Module: Latest Govt Jobs (OFF by default)

```sql
CREATE TABLE govt_jobs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(255) NOT NULL,
  organization VARCHAR(255) NOT NULL,
  description TEXT,
  eligibility TEXT,
  last_date DATE,
  apply_link TEXT,
  category VARCHAR(100),
  state VARCHAR(100),
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_govt_jobs_published ON govt_jobs(is_published);
CREATE INDEX idx_govt_jobs_last_date ON govt_jobs(last_date);
```

### 4.21 Module: Chatbot

```sql
CREATE TABLE chatbot_conversations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  started_at TIMESTAMP DEFAULT NOW(),
  ended_at TIMESTAMP
);

CREATE INDEX idx_chatbot_conversations_user ON chatbot_conversations(user_id);

CREATE TABLE chatbot_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  conversation_id UUID NOT NULL REFERENCES chatbot_conversations(id) ON DELETE CASCADE,
  sender VARCHAR(10) NOT NULL CHECK (sender IN ('user', 'bot')),
  message TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_chatbot_messages_conversation ON chatbot_messages(conversation_id);
```

### 4.22 Module: Student Feedback

```sql
CREATE TABLE class_feedback (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  class_id UUID NOT NULL REFERENCES live_classes(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  rating INTEGER CHECK (rating BETWEEN 1 AND 5),
  comments TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(class_id, student_id)
);

CREATE INDEX idx_class_feedback_class ON class_feedback(class_id);
CREATE INDEX idx_class_feedback_student ON class_feedback(student_id);
```

### 4.23 Module: Social Media Links

```sql
CREATE TABLE social_media_links (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  platform VARCHAR(100) NOT NULL,
  url TEXT NOT NULL,
  display_order INTEGER DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### 4.24 Module: Theme and UI Settings

```sql
CREATE TABLE user_ui_preferences (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE UNIQUE,
  theme_preset VARCHAR(50) DEFAULT 'default',
  color_mode VARCHAR(10) DEFAULT 'light' CHECK (color_mode IN ('light', 'dark')),
  language_mode VARCHAR(20) DEFAULT 'English' CHECK (language_mode IN ('English', 'Hindi', 'Hinglish')),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_user_ui_preferences_user ON user_ui_preferences(user_id);
```

### 4.25 File: all_sql_queries.txt — Delivery Specification
- File name: all_sql_queries.txt
- Location: /database/all_sql_queries.txt at the project root
- Content: all CREATE TABLE statements from Sections 4.2 through 4.24, organized by module with clear section comments
- Each section begins with a comment block: -- ===== MODULE: [Module Name] =====
- The file begins with: CREATE EXTENSION IF NOT EXISTS \"uuid-ossp\";
- All statements are ordered so that referenced tables are always defined before the tables that reference them
- The file is fully executable in a single run against a clean PostgreSQL database without errors
- No placeholder values, no TODO comments, and no incomplete statements

---

## 5. Edge Function Fixes (Critical)

(All existing Edge Function fix requirements remain unchanged — proper 200 status, try-catch blocks, structured JSON error responses, co-admin creation fix, correct Content-Type headers)

---

## 6. Global Theme and UI System

(All existing theme and UI system requirements remain unchanged — CSS variable-based theme, auto contrast, utility classes, 14 theme presets, dark/light mode toggle)

---

## 7. Content Management System

(All existing content management features remain unchanged)

---

## 8. Video Features and Protection

(All existing video features and protection measures remain unchanged)

---

## 9. PDF Security Features

(All existing PDF security features remain unchanged)

---

## 10. Screenshot and Screen Recording Prevention

(All existing prevention measures remain unchanged)

---

## 11. Language Support

(All existing language support requirements remain unchanged — three-mode language toggle, auto-translation, Hindi keyboard typing, voice input, content_translations schema)

---

## 12. Student Activity Tracking

(All existing student activity tracking features remain unchanged)

---

## 13. User Management (Admin)

(All existing user management features remain unchanged — Co-Admin edit and permissions, Student edit, list tables)

---

## 14. Doubt Section

(All existing doubt section features remain unchanged)

---

## 15. Chatbot Feature

(All existing chatbot features remain unchanged)

---

## 16. Test and Exam Feature

(All existing test and exam features remain unchanged)

---

## 17. Mock Test System

(All existing mock test system requirements remain unchanged — creation, question management, question bank, listing, attempt, result and review, analytics, notifications, bug fixes, database schema, API endpoints)

---

## 18. Multi-Type Calculator Suite and Formula Library

(All existing calculator suite and formula library requirements remain unchanged)

---

## 19. Dashboard

(All existing dashboard requirements remain unchanged)

---

## 20. Global Filter and Sort System

(All existing global filter and sort features remain unchanged)

---

## 21. Zero-Setup Auto-Running System

(All existing auto-running system requirements remain unchanged)

---

## 22. Live Class System

(All existing live class system requirements remain unchanged — scheduling, video system, chat, student interaction, auto recording, notification system, batch management, attendance, student dashboard, teacher control panel, timetable builder, database schema, API endpoints, Socket.io, error handling)

---

## 23. Advanced Enterprise HR Salary Management System

(All existing HR salary management system requirements remain unchanged)

---

## 24. Global Back Button System

(All existing global back button system requirements remain unchanged)

---

## 25. Global Module Enable/Disable Control System

(All existing module control system requirements remain unchanged)

---

## 26. System Stability and Code Quality

(All existing system stability and code quality requirements remain unchanged)

---

## 27. Folder Structure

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
├── database/
│   └── all_sql_queries.txt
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

## 28. Acceptance Criteria

**SQL File (all_sql_queries.txt):**
- File exists at /database/all_sql_queries.txt in the project root
- File begins with CREATE EXTENSION IF NOT EXISTS \"uuid-ossp\";
- All tables from all modules are present: users, otp_records, sessions, co_admin_permissions, batches, batch_students, live_classes, class_batches, class_materials, class_attendance, live_chat, notes, doubts, formula_categories, formulas, notifications, subjects, categories, topics, content_items, content_translations, tests, test_batches, test_questions, test_attempts, mock_tests, mock_test_batches, question_bank, mock_test_questions, mock_test_attempts, mock_test_answers, co_admin_timetable, co_admin_timetable_batches, module_settings, hr_employees, hr_salary_structures, hr_employee_salary_assignments, hr_allowances, hr_deductions, hr_attendance, hr_leave_types, hr_leave_requests, hr_performance_reviews, hr_payroll_runs, hr_salary_slips, hr_audit_logs, subscription_plans, student_subscriptions, payments, current_affairs, govt_jobs, chatbot_conversations, chatbot_messages, class_feedback, social_media_links, user_ui_preferences
- All primary keys use UUID with uuid_generate_v4()
- All foreign key references are valid and point to tables defined earlier in the file
- All CHECK constraints are correctly defined
- All UNIQUE constraints are correctly defined
- All indexes are present for all foreign key columns and frequently queried columns
- Module settings table is seeded with all 26 default module entries; payment_subscription and latest_govt_jobs default to is_enabled = FALSE
- The file executes without errors on a clean PostgreSQL database in a single run
- Tables are organized by module with clear comment headers

(All other acceptance criteria from the original PRD remain unchanged and fully applicable)

---

## 29. Features Not Implemented in This Release

(All items from the original PRD remain unchanged)
- Payment/subscription module (OFF by default; not activated)
- Latest Govt Jobs module (OFF by default; not activated)
- Multi-teacher simultaneous live streaming to a single shared channel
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
- Module Control: role-level module visibility
- Calculator Suite: live currency exchange rate API integration
- Calculator Suite: public holiday database integration
- Timetable: automated live class creation directly from timetable entries
- Timetable: student-level individual timetable customization
- Hindi typing: OS-level IME integration
- Hindi typing: offline transliteration dictionary or AI-based word prediction beyond basic phonetic mapping