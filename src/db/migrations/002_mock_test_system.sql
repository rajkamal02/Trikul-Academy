-- =====================================================
-- TRIKOL ACADEMY - MOCK TEST SYSTEM
-- Migration: 002_mock_test_system.sql
-- Description: Complete mock test system with categories, exams, tests, questions
-- =====================================================

-- Enable UUID extension (if not already enabled)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- 1. EXAM CATEGORIES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS exam_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  name_hi TEXT,
  description TEXT,
  thumbnail_url TEXT,
  display_order INTEGER DEFAULT 0,
  is_enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_by UUID REFERENCES users(id)
);

-- Index for faster queries
CREATE INDEX idx_exam_categories_enabled ON exam_categories(is_enabled);
CREATE INDEX idx_exam_categories_order ON exam_categories(display_order);

-- =====================================================
-- 2. EXAMS TABLE (Under Categories)
-- =====================================================
CREATE TABLE IF NOT EXISTS exams (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  category_id UUID REFERENCES exam_categories(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  name_hi TEXT,
  description TEXT,
  description_hi TEXT,
  thumbnail_url TEXT,
  display_order INTEGER DEFAULT 0,
  is_enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_by UUID REFERENCES users(id)
);

-- Indexes
CREATE INDEX idx_exams_category ON exams(category_id);
CREATE INDEX idx_exams_enabled ON exams(is_enabled);
CREATE INDEX idx_exams_order ON exams(display_order);

-- =====================================================
-- 3. MOCK TESTS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS mock_tests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  exam_id UUID REFERENCES exams(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  title_hi TEXT,
  description TEXT,
  test_type TEXT CHECK (test_type IN ('full_length', 'chapter_wise', 'pyq', 'custom')) DEFAULT 'custom',
  duration_minutes INTEGER NOT NULL,
  total_questions INTEGER NOT NULL,
  total_marks INTEGER NOT NULL,
  passing_marks INTEGER,
  instructions TEXT,
  is_enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_by UUID REFERENCES users(id)
);

-- Indexes
CREATE INDEX idx_mock_tests_exam ON mock_tests(exam_id);
CREATE INDEX idx_mock_tests_enabled ON mock_tests(is_enabled);
CREATE INDEX idx_mock_tests_type ON mock_tests(test_type);

-- =====================================================
-- 4. MOCK TEST QUESTIONS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS mock_test_questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  test_id UUID REFERENCES mock_tests(id) ON DELETE CASCADE,
  question_number INTEGER NOT NULL,
  question_text TEXT NOT NULL,
  question_text_hi TEXT,
  option_a TEXT NOT NULL,
  option_b TEXT NOT NULL,
  option_c TEXT NOT NULL,
  option_d TEXT NOT NULL,
  correct_answer TEXT CHECK (correct_answer IN ('A', 'B', 'C', 'D')) NOT NULL,
  explanation TEXT,
  explanation_hi TEXT,
  marks INTEGER DEFAULT 1,
  negative_marks DECIMAL(3,2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(test_id, question_number)
);

-- Indexes
CREATE INDEX idx_questions_test ON mock_test_questions(test_id);
CREATE INDEX idx_questions_number ON mock_test_questions(test_id, question_number);

-- =====================================================
-- 5. TEST ATTEMPTS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS test_attempts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  test_id UUID REFERENCES mock_tests(id) ON DELETE CASCADE,
  student_id UUID REFERENCES users(id) ON DELETE CASCADE,
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  submitted_at TIMESTAMP WITH TIME ZONE,
  time_taken_minutes INTEGER,
  status TEXT CHECK (status IN ('in_progress', 'submitted', 'abandoned')) DEFAULT 'in_progress',
  score DECIMAL(10,2),
  total_marks INTEGER,
  correct_answers INTEGER DEFAULT 0,
  incorrect_answers INTEGER DEFAULT 0,
  unanswered INTEGER DEFAULT 0,
  percentage DECIMAL(5,2)
);

-- Indexes
CREATE INDEX idx_attempts_test ON test_attempts(test_id);
CREATE INDEX idx_attempts_student ON test_attempts(student_id);
CREATE INDEX idx_attempts_status ON test_attempts(status);

-- =====================================================
-- 6. TEST ANSWERS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS test_answers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  attempt_id UUID REFERENCES test_attempts(id) ON DELETE CASCADE,
  question_id UUID REFERENCES mock_test_questions(id) ON DELETE CASCADE,
  selected_answer TEXT CHECK (selected_answer IN ('A', 'B', 'C', 'D', NULL)),
  is_correct BOOLEAN,
  marks_obtained DECIMAL(10,2) DEFAULT 0,
  marked_for_review BOOLEAN DEFAULT false,
  time_spent_seconds INTEGER DEFAULT 0,
  answered_at TIMESTAMP WITH TIME ZONE,
  UNIQUE(attempt_id, question_id)
);

-- Indexes
CREATE INDEX idx_answers_attempt ON test_answers(attempt_id);
CREATE INDEX idx_answers_question ON test_answers(question_id);
CREATE INDEX idx_answers_review ON test_answers(marked_for_review);

-- =====================================================
-- 7. CALCULATOR SETTINGS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS calculator_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  is_enabled BOOLEAN DEFAULT true,
  is_draggable BOOLEAN DEFAULT true,
  show_to_students BOOLEAN DEFAULT true,
  default_position_x INTEGER DEFAULT 20,
  default_position_y INTEGER DEFAULT 20,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_by UUID REFERENCES users(id)
);

-- Insert default calculator settings
INSERT INTO calculator_settings (is_enabled, is_draggable, show_to_students)
VALUES (true, true, true)
ON CONFLICT DO NOTHING;

-- =====================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =====================================================

-- Enable RLS
ALTER TABLE exam_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE mock_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE mock_test_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE test_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE test_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE calculator_settings ENABLE ROW LEVEL SECURITY;

-- Exam Categories Policies
CREATE POLICY "Anyone can view enabled categories" ON exam_categories
  FOR SELECT USING (is_enabled = true);

CREATE POLICY "Admins can manage categories" ON exam_categories
  FOR ALL USING (
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
  );

-- Exams Policies
CREATE POLICY "Anyone can view enabled exams" ON exams
  FOR SELECT USING (is_enabled = true);

CREATE POLICY "Admins can manage exams" ON exams
  FOR ALL USING (
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
  );

-- Mock Tests Policies
CREATE POLICY "Anyone can view enabled tests" ON mock_tests
  FOR SELECT USING (is_enabled = true);

CREATE POLICY "Admins can manage tests" ON mock_tests
  FOR ALL USING (
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
  );

-- Questions Policies
CREATE POLICY "Students can view questions during attempt" ON mock_test_questions
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM test_attempts 
      WHERE test_attempts.test_id = mock_test_questions.test_id 
      AND test_attempts.student_id = auth.uid()
      AND test_attempts.status = 'in_progress'
    )
  );

CREATE POLICY "Admins can manage questions" ON mock_test_questions
  FOR ALL USING (
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
  );

-- Test Attempts Policies
CREATE POLICY "Students can view their own attempts" ON test_attempts
  FOR SELECT USING (student_id = auth.uid());

CREATE POLICY "Students can create attempts" ON test_attempts
  FOR INSERT WITH CHECK (student_id = auth.uid());

CREATE POLICY "Students can update their own attempts" ON test_attempts
  FOR UPDATE USING (student_id = auth.uid());

CREATE POLICY "Admins can view all attempts" ON test_attempts
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
  );

-- Test Answers Policies
CREATE POLICY "Students can manage their own answers" ON test_answers
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM test_attempts 
      WHERE test_attempts.id = test_answers.attempt_id 
      AND test_attempts.student_id = auth.uid()
    )
  );

CREATE POLICY "Admins can view all answers" ON test_answers
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
  );

-- Calculator Settings Policies
CREATE POLICY "Everyone can view calculator settings" ON calculator_settings
  FOR SELECT USING (true);

CREATE POLICY "Admins can manage calculator settings" ON calculator_settings
  FOR ALL USING (
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
  );

-- =====================================================
-- TRIGGERS FOR AUTOMATIC TIMESTAMPS
-- =====================================================

CREATE TRIGGER update_exam_categories_updated_at BEFORE UPDATE ON exam_categories
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_exams_updated_at BEFORE UPDATE ON exams
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_mock_tests_updated_at BEFORE UPDATE ON mock_tests
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_calculator_settings_updated_at BEFORE UPDATE ON calculator_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- SEED DATA - SAMPLE EXAM CATEGORIES
-- =====================================================

INSERT INTO exam_categories (name, name_hi, description, display_order, is_enabled) VALUES
  ('SSC', 'एसएससी', 'Staff Selection Commission Exams', 1, true),
  ('Railway', 'रेलवे', 'Railway Recruitment Board Exams', 2, true),
  ('Banking', 'बैंकिंग', 'Banking Sector Exams (IBPS, SBI)', 3, true),
  ('UPSC', 'यूपीएससी', 'Union Public Service Commission', 4, true),
  ('State Exams', 'राज्य परीक्षाएं', 'State Level Government Exams', 5, true),
  ('Other Govt Exams', 'अन्य सरकारी परीक्षाएं', 'Other Government Examinations', 6, true)
ON CONFLICT DO NOTHING;

-- =====================================================
-- SEED DATA - SAMPLE EXAMS
-- =====================================================

-- Get SSC category ID and insert exams
DO $$
DECLARE
  ssc_id UUID;
  railway_id UUID;
  banking_id UUID;
BEGIN
  SELECT id INTO ssc_id FROM exam_categories WHERE name = 'SSC' LIMIT 1;
  SELECT id INTO railway_id FROM exam_categories WHERE name = 'Railway' LIMIT 1;
  SELECT id INTO banking_id FROM exam_categories WHERE name = 'Banking' LIMIT 1;

  IF ssc_id IS NOT NULL THEN
    INSERT INTO exams (category_id, name, name_hi, description, display_order, is_enabled) VALUES
      (ssc_id, 'SSC CGL', 'एसएससी सीजीएल', 'Combined Graduate Level Examination', 1, true),
      (ssc_id, 'SSC CHSL', 'एसएससी सीएचएसएल', 'Combined Higher Secondary Level', 2, true),
      (ssc_id, 'SSC MTS', 'एसएससी एमटीएस', 'Multi Tasking Staff', 3, true)
    ON CONFLICT DO NOTHING;
  END IF;

  IF railway_id IS NOT NULL THEN
    INSERT INTO exams (category_id, name, name_hi, description, display_order, is_enabled) VALUES
      (railway_id, 'RRB NTPC', 'आरआरबी एनटीपीसी', 'Non-Technical Popular Categories', 1, true),
      (railway_id, 'RRB Group D', 'आरआरबी ग्रुप डी', 'Railway Group D Examination', 2, true)
    ON CONFLICT DO NOTHING;
  END IF;

  IF banking_id IS NOT NULL THEN
    INSERT INTO exams (category_id, name, name_hi, description, display_order, is_enabled) VALUES
      (banking_id, 'IBPS PO', 'आईबीपीएस पीओ', 'Probationary Officer', 1, true),
      (banking_id, 'IBPS Clerk', 'आईबीपीएस क्लर्क', 'Clerical Cadre', 2, true),
      (banking_id, 'SBI PO', 'एसबीआई पीओ', 'State Bank of India PO', 3, true)
    ON CONFLICT DO NOTHING;
  END IF;
END $$;

-- =====================================================
-- VIEWS FOR EASY QUERYING
-- =====================================================

-- View: Categories with exam count
CREATE OR REPLACE VIEW category_stats AS
SELECT 
  ec.id,
  ec.name,
  ec.name_hi,
  ec.thumbnail_url,
  ec.is_enabled,
  COUNT(e.id) as exam_count
FROM exam_categories ec
LEFT JOIN exams e ON ec.id = e.category_id AND e.is_enabled = true
WHERE ec.is_enabled = true
GROUP BY ec.id, ec.name, ec.name_hi, ec.thumbnail_url, ec.is_enabled
ORDER BY ec.display_order;

-- View: Exams with test count
CREATE OR REPLACE VIEW exam_stats AS
SELECT 
  e.id,
  e.category_id,
  e.name,
  e.name_hi,
  e.description,
  e.thumbnail_url,
  e.is_enabled,
  COUNT(mt.id) as test_count
FROM exams e
LEFT JOIN mock_tests mt ON e.id = mt.exam_id AND mt.is_enabled = true
WHERE e.is_enabled = true
GROUP BY e.id, e.category_id, e.name, e.name_hi, e.description, e.thumbnail_url, e.is_enabled
ORDER BY e.display_order;

-- View: Student test performance
CREATE OR REPLACE VIEW student_test_performance AS
SELECT 
  ta.student_id,
  ta.test_id,
  mt.title,
  ta.score,
  ta.total_marks,
  ta.percentage,
  ta.correct_answers,
  ta.incorrect_answers,
  ta.unanswered,
  ta.time_taken_minutes,
  ta.submitted_at
FROM test_attempts ta
JOIN mock_tests mt ON ta.test_id = mt.id
WHERE ta.status = 'submitted'
ORDER BY ta.submitted_at DESC;

-- =====================================================
-- COMMENTS FOR DOCUMENTATION
-- =====================================================

COMMENT ON TABLE exam_categories IS 'Main exam categories (SSC, Railway, Banking, etc.)';
COMMENT ON TABLE exams IS 'Specific exams under each category';
COMMENT ON TABLE mock_tests IS 'Mock tests for each exam';
COMMENT ON TABLE mock_test_questions IS 'Questions for each mock test';
COMMENT ON TABLE test_attempts IS 'Student test attempts and results';
COMMENT ON TABLE test_answers IS 'Student answers for each question';
COMMENT ON TABLE calculator_settings IS 'Calculator widget configuration';

-- Migration complete
SELECT 'Migration 002_mock_test_system.sql completed successfully' AS status;
