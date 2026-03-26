-- =====================================================
-- TRIKOL ACADEMY - LIVE CLASS SYSTEM
-- Migration: 003_live_class_system.sql
-- Description: Complete live class system with scheduling, recording, and notifications
-- =====================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- 1. CLASS BATCHES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS class_batches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  created_by UUID REFERENCES users(id),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 2. BATCH STUDENTS TABLE (Many-to-Many)
-- =====================================================
CREATE TABLE IF NOT EXISTS batch_students (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  batch_id UUID REFERENCES class_batches(id) ON DELETE CASCADE,
  student_id UUID REFERENCES users(id) ON DELETE CASCADE,
  enrolled_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(batch_id, student_id)
);

-- =====================================================
-- 3. LIVE CLASSES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS live_classes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  subject TEXT NOT NULL,
  description TEXT,
  teacher_id UUID REFERENCES users(id),
  teacher_name TEXT NOT NULL,
  teacher_image_url TEXT,
  batch_id UUID REFERENCES class_batches(id),
  
  -- Scheduling
  scheduled_start TIMESTAMP WITH TIME ZONE NOT NULL,
  scheduled_end TIMESTAMP WITH TIME ZONE NOT NULL,
  duration_minutes INTEGER NOT NULL,
  
  -- Status
  status TEXT CHECK (status IN ('scheduled', 'live', 'completed', 'cancelled')) DEFAULT 'scheduled',
  
  -- Live session details
  actual_start TIMESTAMP WITH TIME ZONE,
  actual_end TIMESTAMP WITH TIME ZONE,
  stream_url TEXT,
  room_id TEXT UNIQUE,
  
  -- Settings
  allow_chat BOOLEAN DEFAULT true,
  allow_questions BOOLEAN DEFAULT true,
  max_participants INTEGER,
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 4. CLASS RECORDINGS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS class_recordings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  class_id UUID REFERENCES live_classes(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  recording_url TEXT NOT NULL,
  thumbnail_url TEXT,
  duration_seconds INTEGER,
  file_size_bytes BIGINT,
  
  -- Quality options
  quality TEXT CHECK (quality IN ('360p', '480p', '720p', '1080p')) DEFAULT '720p',
  
  -- Status
  processing_status TEXT CHECK (processing_status IN ('processing', 'ready', 'failed')) DEFAULT 'processing',
  
  -- Access control
  is_public BOOLEAN DEFAULT false,
  view_count INTEGER DEFAULT 0,
  
  -- Metadata
  recorded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 5. CLASS ATTENDANCE TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS class_attendance (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  class_id UUID REFERENCES live_classes(id) ON DELETE CASCADE,
  student_id UUID REFERENCES users(id) ON DELETE CASCADE,
  
  -- Attendance tracking
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  left_at TIMESTAMP WITH TIME ZONE,
  duration_minutes INTEGER,
  
  -- Engagement metrics
  questions_asked INTEGER DEFAULT 0,
  notes_taken INTEGER DEFAULT 0,
  screenshots_taken INTEGER DEFAULT 0,
  
  UNIQUE(class_id, student_id)
);

-- =====================================================
-- 6. CLASS NOTIFICATIONS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS class_notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  class_id UUID REFERENCES live_classes(id) ON DELETE CASCADE,
  student_id UUID REFERENCES users(id) ON DELETE CASCADE,
  
  -- Notification details
  notification_type TEXT CHECK (notification_type IN ('scheduled', 'reminder', 'live', 'completed', 'cancelled')) NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  
  -- Status
  is_read BOOLEAN DEFAULT false,
  is_sent BOOLEAN DEFAULT false,
  sent_at TIMESTAMP WITH TIME ZONE,
  read_at TIMESTAMP WITH TIME ZONE,
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 7. CLASS CHAT MESSAGES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS class_chat_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  class_id UUID REFERENCES live_classes(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  message_type TEXT CHECK (message_type IN ('text', 'question', 'announcement')) DEFAULT 'text',
  is_pinned BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 8. CLASS NOTES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS class_notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  class_id UUID REFERENCES live_classes(id) ON DELETE CASCADE,
  student_id UUID REFERENCES users(id) ON DELETE CASCADE,
  note_text TEXT NOT NULL,
  timestamp_seconds INTEGER, -- Timestamp in video when note was taken
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- INDEXES FOR PERFORMANCE
-- =====================================================

-- Live Classes
CREATE INDEX idx_live_classes_teacher ON live_classes(teacher_id);
CREATE INDEX idx_live_classes_batch ON live_classes(batch_id);
CREATE INDEX idx_live_classes_status ON live_classes(status);
CREATE INDEX idx_live_classes_scheduled_start ON live_classes(scheduled_start);
CREATE INDEX idx_live_classes_room_id ON live_classes(room_id);

-- Recordings
CREATE INDEX idx_recordings_class ON class_recordings(class_id);
CREATE INDEX idx_recordings_status ON class_recordings(processing_status);

-- Attendance
CREATE INDEX idx_attendance_class ON class_attendance(class_id);
CREATE INDEX idx_attendance_student ON class_attendance(student_id);

-- Notifications
CREATE INDEX idx_notifications_student ON class_notifications(student_id);
CREATE INDEX idx_notifications_class ON class_notifications(class_id);
CREATE INDEX idx_notifications_read ON class_notifications(is_read);

-- Batch Students
CREATE INDEX idx_batch_students_batch ON batch_students(batch_id);
CREATE INDEX idx_batch_students_student ON batch_students(student_id);

-- Chat Messages
CREATE INDEX idx_chat_class ON class_chat_messages(class_id);
CREATE INDEX idx_chat_created ON class_chat_messages(created_at);

-- Notes
CREATE INDEX idx_notes_class ON class_notes(class_id);
CREATE INDEX idx_notes_student ON class_notes(student_id);

-- =====================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =====================================================

-- Enable RLS
ALTER TABLE class_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE batch_students ENABLE ROW LEVEL SECURITY;
ALTER TABLE live_classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_recordings ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_notes ENABLE ROW LEVEL SECURITY;

-- Class Batches Policies
CREATE POLICY "Admins can manage batches" ON class_batches
  FOR ALL USING (
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('admin', 'co-admin'))
  );

CREATE POLICY "Students can view their batches" ON class_batches
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM batch_students 
      WHERE batch_students.batch_id = class_batches.id 
      AND batch_students.student_id = auth.uid()
    )
  );

-- Batch Students Policies
CREATE POLICY "Admins can manage batch students" ON batch_students
  FOR ALL USING (
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('admin', 'co-admin'))
  );

CREATE POLICY "Students can view their batch enrollment" ON batch_students
  FOR SELECT USING (student_id = auth.uid());

-- Live Classes Policies
CREATE POLICY "Teachers can manage their classes" ON live_classes
  FOR ALL USING (teacher_id = auth.uid());

CREATE POLICY "Admins can manage all classes" ON live_classes
  FOR ALL USING (
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Students can view classes for their batch" ON live_classes
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM batch_students 
      WHERE batch_students.batch_id = live_classes.batch_id 
      AND batch_students.student_id = auth.uid()
    )
  );

-- Recordings Policies
CREATE POLICY "Teachers can manage recordings" ON class_recordings
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM live_classes 
      WHERE live_classes.id = class_recordings.class_id 
      AND live_classes.teacher_id = auth.uid()
    )
  );

CREATE POLICY "Students can view recordings of their classes" ON class_recordings
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM live_classes lc
      JOIN batch_students bs ON bs.batch_id = lc.batch_id
      WHERE lc.id = class_recordings.class_id 
      AND bs.student_id = auth.uid()
    )
  );

-- Attendance Policies
CREATE POLICY "Students can view their own attendance" ON class_attendance
  FOR SELECT USING (student_id = auth.uid());

CREATE POLICY "Students can create their attendance" ON class_attendance
  FOR INSERT WITH CHECK (student_id = auth.uid());

CREATE POLICY "Teachers can view attendance for their classes" ON class_attendance
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM live_classes 
      WHERE live_classes.id = class_attendance.class_id 
      AND live_classes.teacher_id = auth.uid()
    )
  );

-- Notifications Policies
CREATE POLICY "Students can view their notifications" ON class_notifications
  FOR SELECT USING (student_id = auth.uid());

CREATE POLICY "Students can update their notifications" ON class_notifications
  FOR UPDATE USING (student_id = auth.uid());

CREATE POLICY "System can create notifications" ON class_notifications
  FOR INSERT WITH CHECK (true);

-- Chat Messages Policies
CREATE POLICY "Users can view chat in their classes" ON class_chat_messages
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM live_classes lc
      LEFT JOIN batch_students bs ON bs.batch_id = lc.batch_id
      WHERE lc.id = class_chat_messages.class_id 
      AND (lc.teacher_id = auth.uid() OR bs.student_id = auth.uid())
    )
  );

CREATE POLICY "Users can send chat messages" ON class_chat_messages
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- Notes Policies
CREATE POLICY "Students can manage their own notes" ON class_notes
  FOR ALL USING (student_id = auth.uid());

-- =====================================================
-- TRIGGERS FOR AUTOMATIC TIMESTAMPS
-- =====================================================

CREATE TRIGGER update_class_batches_updated_at BEFORE UPDATE ON class_batches
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_live_classes_updated_at BEFORE UPDATE ON live_classes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_class_notes_updated_at BEFORE UPDATE ON class_notes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- FUNCTIONS FOR NOTIFICATIONS
-- =====================================================

-- Function to create notifications for batch students
CREATE OR REPLACE FUNCTION create_class_notifications(
  p_class_id UUID,
  p_notification_type TEXT,
  p_title TEXT,
  p_message TEXT
)
RETURNS void AS $$
BEGIN
  INSERT INTO class_notifications (class_id, student_id, notification_type, title, message)
  SELECT 
    p_class_id,
    bs.student_id,
    p_notification_type,
    p_title,
    p_message
  FROM live_classes lc
  JOIN batch_students bs ON bs.batch_id = lc.batch_id
  WHERE lc.id = p_class_id;
END;
$$ LANGUAGE plpgsql;

-- Function to mark class as live
CREATE OR REPLACE FUNCTION start_live_class(p_class_id UUID)
RETURNS void AS $$
BEGIN
  UPDATE live_classes
  SET 
    status = 'live',
    actual_start = NOW()
  WHERE id = p_class_id;
  
  -- Create live notifications
  PERFORM create_class_notifications(
    p_class_id,
    'live',
    'Class is now LIVE!',
    'Your class has started. Join now!'
  );
END;
$$ LANGUAGE plpgsql;

-- Function to end live class
CREATE OR REPLACE FUNCTION end_live_class(p_class_id UUID)
RETURNS void AS $$
BEGIN
  UPDATE live_classes
  SET 
    status = 'completed',
    actual_end = NOW()
  WHERE id = p_class_id;
  
  -- Create completed notifications
  PERFORM create_class_notifications(
    p_class_id,
    'completed',
    'Class Completed',
    'The class has ended. Recording will be available soon.'
  );
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- VIEWS FOR EASY QUERYING
-- =====================================================

-- View: Upcoming classes with batch info
CREATE OR REPLACE VIEW upcoming_classes AS
SELECT 
  lc.*,
  cb.name as batch_name,
  COUNT(DISTINCT bs.student_id) as total_students,
  COUNT(DISTINCT ca.student_id) as attended_students
FROM live_classes lc
LEFT JOIN class_batches cb ON cb.id = lc.batch_id
LEFT JOIN batch_students bs ON bs.batch_id = lc.batch_id
LEFT JOIN class_attendance ca ON ca.class_id = lc.id
WHERE lc.status IN ('scheduled', 'live')
GROUP BY lc.id, cb.name
ORDER BY lc.scheduled_start;

-- View: Student's classes
CREATE OR REPLACE VIEW student_classes AS
SELECT 
  lc.*,
  cb.name as batch_name,
  ca.joined_at,
  ca.duration_minutes as attended_duration,
  cr.recording_url,
  cr.processing_status as recording_status
FROM live_classes lc
JOIN class_batches cb ON cb.id = lc.batch_id
JOIN batch_students bs ON bs.batch_id = cb.id
LEFT JOIN class_attendance ca ON ca.class_id = lc.id AND ca.student_id = bs.student_id
LEFT JOIN class_recordings cr ON cr.class_id = lc.id
ORDER BY lc.scheduled_start DESC;

-- =====================================================
-- SEED DATA FOR TESTING
-- =====================================================

-- Create default batch
INSERT INTO class_batches (name, description, is_active) VALUES
  ('All Students', 'Default batch for all students', true),
  ('Advanced Batch', 'For advanced students', true),
  ('Beginner Batch', 'For beginner students', true)
ON CONFLICT DO NOTHING;

-- =====================================================
-- COMMENTS FOR DOCUMENTATION
-- =====================================================

COMMENT ON TABLE class_batches IS 'Student batches/groups for class organization';
COMMENT ON TABLE batch_students IS 'Many-to-many relationship between batches and students';
COMMENT ON TABLE live_classes IS 'Live class sessions with scheduling and status';
COMMENT ON TABLE class_recordings IS 'Recorded videos of completed classes';
COMMENT ON TABLE class_attendance IS 'Student attendance tracking for live classes';
COMMENT ON TABLE class_notifications IS 'Notifications sent to students about classes';
COMMENT ON TABLE class_chat_messages IS 'Chat messages during live classes';
COMMENT ON TABLE class_notes IS 'Student notes taken during classes';

-- Migration complete
SELECT 'Migration 003_live_class_system.sql completed successfully' AS status;
