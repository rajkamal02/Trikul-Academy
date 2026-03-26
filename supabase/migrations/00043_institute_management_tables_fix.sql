-- Create Feature Permissions Table
CREATE TABLE IF NOT EXISTS feature_permissions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  feature_key TEXT NOT NULL UNIQUE,
  is_enabled_for_students BOOLEAN DEFAULT true,
  is_enabled_for_coadmins BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Seed initial feature permissions
INSERT INTO feature_permissions (feature_key, is_enabled_for_students) VALUES 
('calculator', true),
('live_class', true),
('mock_test', true),
('doubts', true),
('current_affairs', true),
('govt_jobs', true),
('formula_hub', true)
ON CONFLICT (feature_key) DO NOTHING;

-- Create Calculator Settings Table
CREATE TABLE IF NOT EXISTS calculator_settings (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  is_enabled BOOLEAN DEFAULT true,
  is_draggable BOOLEAN DEFAULT true,
  show_to_students BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Seed calculator settings
INSERT INTO calculator_settings (is_enabled, is_draggable, show_to_students) 
VALUES (true, true, true);

-- Create Class Batches Table
CREATE TABLE IF NOT EXISTS class_batches (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create Batch Students Table (Relationship)
CREATE TABLE IF NOT EXISTS batch_students (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  batch_id UUID REFERENCES class_batches(id) ON DELETE CASCADE,
  student_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(batch_id, student_id)
);

-- Create Class Attendance Table
CREATE TABLE IF NOT EXISTS class_attendance (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  batch_id UUID REFERENCES class_batches(id) ON DELETE CASCADE,
  student_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  class_date DATE DEFAULT CURRENT_DATE,
  is_present BOOLEAN DEFAULT true,
  remarks TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create Class Chat Messages Table
CREATE TABLE IF NOT EXISTS class_chat_messages (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  batch_id UUID REFERENCES class_batches(id) ON DELETE CASCADE,
  sender_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  message_text TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create Class Notes Table
CREATE TABLE IF NOT EXISTS class_notes (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  batch_id UUID REFERENCES class_batches(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT,
  pdf_url TEXT,
  is_published BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create Class Notifications Table
CREATE TABLE IF NOT EXISTS class_notifications (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  batch_id UUID REFERENCES class_batches(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS Policies
ALTER TABLE feature_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE calculator_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE batch_students ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_notifications ENABLE ROW LEVEL SECURITY;

-- Select policies for all users
CREATE POLICY "Enable select for all users" ON feature_permissions FOR SELECT USING (true);
CREATE POLICY "Enable select for all users" ON calculator_settings FOR SELECT USING (true);
CREATE POLICY "Enable select for all authenticated users" ON class_batches FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Enable select for students in batch" ON batch_students FOR SELECT USING (auth.uid() = student_id OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'co-admin')));
CREATE POLICY "Enable select for students in batch attendance" ON class_attendance FOR SELECT USING (auth.uid() = student_id OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'co-admin')));
CREATE POLICY "Enable select for students in batch chat" ON class_chat_messages FOR SELECT USING (EXISTS (SELECT 1 FROM batch_students WHERE batch_id = class_chat_messages.batch_id AND student_id = auth.uid()) OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'co-admin')));
CREATE POLICY "Enable select for students in batch notes" ON class_notes FOR SELECT USING (EXISTS (SELECT 1 FROM batch_students WHERE batch_id = class_notes.batch_id AND student_id = auth.uid()) OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'co-admin')));
CREATE POLICY "Enable select for students in batch notifications" ON class_notifications FOR SELECT USING (EXISTS (SELECT 1 FROM batch_students WHERE batch_id = class_notifications.batch_id AND student_id = auth.uid()) OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'co-admin')));

-- Admin access
CREATE POLICY "Admin full access" ON feature_permissions FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "Admin full access" ON calculator_settings FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "Admin/CoAdmin full access" ON class_batches FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'co-admin')));
CREATE POLICY "Admin/CoAdmin full access" ON batch_students FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'co-admin')));
CREATE POLICY "Admin/CoAdmin full access" ON class_attendance FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'co-admin')));
CREATE POLICY "Admin/CoAdmin full access" ON class_chat_messages FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'co-admin')));
CREATE POLICY "Admin/CoAdmin full access" ON class_notes FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'co-admin')));
CREATE POLICY "Admin/CoAdmin full access" ON class_notifications FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'co-admin')));
