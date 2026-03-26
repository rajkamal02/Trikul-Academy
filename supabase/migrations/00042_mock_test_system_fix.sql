-- Create Exam Categories Table
CREATE TABLE IF NOT EXISTS exam_categories (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  name_hi TEXT,
  description TEXT,
  display_order INTEGER DEFAULT 0,
  is_enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create Exams Table
CREATE TABLE IF NOT EXISTS exams (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  category_id UUID REFERENCES exam_categories(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  name_hi TEXT,
  description TEXT,
  display_order INTEGER DEFAULT 0,
  is_enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create Mock Tests Table
CREATE TABLE IF NOT EXISTS mock_tests (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  exam_id UUID REFERENCES exams(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  title_hi TEXT,
  description TEXT,
  test_type TEXT DEFAULT 'full_length', -- full_length, sectional, topic_wise
  duration_minutes INTEGER DEFAULT 60,
  total_questions INTEGER DEFAULT 0,
  total_marks INTEGER DEFAULT 0,
  passing_marks INTEGER DEFAULT 0,
  instructions TEXT,
  is_enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create Mock Test Questions Table
CREATE TABLE IF NOT EXISTS mock_test_questions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  test_id UUID REFERENCES mock_tests(id) ON DELETE CASCADE,
  question_number INTEGER NOT NULL,
  question_text TEXT NOT NULL,
  question_text_hi TEXT,
  option_a TEXT NOT NULL,
  option_a_hi TEXT,
  option_b TEXT NOT NULL,
  option_b_hi TEXT,
  option_c TEXT NOT NULL,
  option_c_hi TEXT,
  option_d TEXT NOT NULL,
  option_d_hi TEXT,
  correct_option TEXT NOT NULL, -- a, b, c, d
  explanation TEXT,
  explanation_hi TEXT,
  marks INTEGER DEFAULT 1,
  negative_marks NUMERIC DEFAULT 0.25,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS Policies
ALTER TABLE exam_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE mock_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE mock_test_questions ENABLE ROW LEVEL SECURITY;

-- Select policies for all users
CREATE POLICY "Enable select for all users" ON exam_categories FOR SELECT USING (true);
CREATE POLICY "Enable select for all users" ON exams FOR SELECT USING (true);
CREATE POLICY "Enable select for all users" ON mock_tests FOR SELECT USING (true);
CREATE POLICY "Enable select for all users" ON mock_test_questions FOR SELECT USING (true);

-- Insert/Update/Delete for admins
CREATE POLICY "Admins have full access" ON exam_categories FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'co-admin'))
);
CREATE POLICY "Admins have full access" ON exams FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'co-admin'))
);
CREATE POLICY "Admins have full access" ON mock_tests FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'co-admin'))
);
CREATE POLICY "Admins have full access" ON mock_test_questions FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'co-admin'))
);

-- Sample Data
INSERT INTO exam_categories (name, name_hi, display_order) VALUES 
('SSC', 'कर्मचारी चयन आयोग', 1),
('Banking', 'बैंकिंग', 2),
('Railway', 'रेलवे', 3);

INSERT INTO exams (category_id, name, name_hi, display_order)
SELECT id, 'SSC CGL', 'एसएससी सीजीएल', 1 FROM exam_categories WHERE name = 'SSC';

INSERT INTO exams (category_id, name, name_hi, display_order)
SELECT id, 'IBPS PO', 'आईबीपीएस पीओ', 1 FROM exam_categories WHERE name = 'Banking';
