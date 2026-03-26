-- TRIKOL ACADEMY Database Schema
-- Migration: 001_initial_schema.sql
-- Description: Initial database setup for single-institute management system

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- USERS TABLE (Authentication)
-- =====================================================
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  mobile_number TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'student')),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_login TIMESTAMP WITH TIME ZONE
);

-- Index for faster lookups
CREATE INDEX idx_users_mobile ON users(mobile_number);
CREATE INDEX idx_users_role ON users(role);

-- =====================================================
-- STUDENT PROFILES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS student_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  state TEXT NOT NULL,
  city TEXT NOT NULL,
  address TEXT NOT NULL,
  profile_completed BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id)
);

-- Index for user lookups
CREATE INDEX idx_student_profiles_user ON student_profiles(user_id);

-- =====================================================
-- FEATURE PERMISSIONS TABLE (RBAC)
-- =====================================================
CREATE TABLE IF NOT EXISTS feature_permissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  feature_key TEXT UNIQUE NOT NULL,
  feature_name TEXT NOT NULL,
  description TEXT,
  is_enabled_for_students BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default features
INSERT INTO feature_permissions (feature_key, feature_name, description, is_enabled_for_students) VALUES
  ('calculator', 'Calculator Module', 'Draggable calculator widget', true),
  ('courses', 'Courses', 'Access to course materials', true),
  ('tests', 'Tests & Exams', 'Mock tests and practice exams', true),
  ('formula_hub', 'Formula Hub', 'Mathematical formulas library', true),
  ('current_affairs', 'Current Affairs', 'Daily news and updates', true),
  ('doubts', 'Doubt Section', 'Submit and view doubts', true)
ON CONFLICT (feature_key) DO NOTHING;

-- =====================================================
-- SYSTEM SETTINGS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS system_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  setting_key TEXT UNIQUE NOT NULL,
  setting_value TEXT,
  setting_type TEXT DEFAULT 'string',
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default settings
INSERT INTO system_settings (setting_key, setting_value, setting_type, description) VALUES
  ('institute_name', 'TRIKOL ACADEMY', 'string', 'Institute name'),
  ('admin_username', 'avisekh_sir', 'string', 'Admin username'),
  ('calculator_draggable', 'true', 'boolean', 'Enable draggable calculator'),
  ('theme_mode', 'light', 'string', 'Default theme mode'),
  ('otp_enabled', 'false', 'boolean', 'Enable OTP for student login')
ON CONFLICT (setting_key) DO NOTHING;

-- =====================================================
-- STUDENT LOGIN SESSIONS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS student_login_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  mobile_number TEXT NOT NULL,
  otp_code TEXT,
  otp_expires_at TIMESTAMP WITH TIME ZONE,
  is_verified BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for session lookups
CREATE INDEX idx_login_sessions_mobile ON student_login_sessions(mobile_number);
CREATE INDEX idx_login_sessions_user ON student_login_sessions(user_id);

-- =====================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =====================================================

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE feature_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_login_sessions ENABLE ROW LEVEL SECURITY;

-- Users table policies
CREATE POLICY "Users can view their own data" ON users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Admins can view all users" ON users
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Student profiles policies
CREATE POLICY "Students can view their own profile" ON student_profiles
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Students can update their own profile" ON student_profiles
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "Students can insert their own profile" ON student_profiles
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admins can view all profiles" ON student_profiles
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Feature permissions policies (read-only for students)
CREATE POLICY "Everyone can view feature permissions" ON feature_permissions
  FOR SELECT USING (true);

CREATE POLICY "Only admins can modify feature permissions" ON feature_permissions
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- System settings policies
CREATE POLICY "Everyone can view system settings" ON system_settings
  FOR SELECT USING (true);

CREATE POLICY "Only admins can modify system settings" ON system_settings
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- =====================================================
-- FUNCTIONS AND TRIGGERS
-- =====================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to all tables
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_student_profiles_updated_at BEFORE UPDATE ON student_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_feature_permissions_updated_at BEFORE UPDATE ON feature_permissions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_system_settings_updated_at BEFORE UPDATE ON system_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- SEED DATA (Admin User)
-- =====================================================

-- Insert admin user (password should be set via Supabase Auth)
-- This is just the user record, actual auth is handled by Supabase Auth
INSERT INTO users (mobile_number, role, is_active) VALUES
  ('9999999999', 'admin', true)
ON CONFLICT (mobile_number) DO NOTHING;

-- =====================================================
-- VIEWS FOR EASY QUERYING
-- =====================================================

-- View: Students with profiles
CREATE OR REPLACE VIEW students_with_profiles AS
SELECT 
  u.id as user_id,
  u.mobile_number,
  u.is_active,
  u.created_at as registered_at,
  u.last_login,
  sp.full_name,
  sp.state,
  sp.city,
  sp.address,
  sp.profile_completed
FROM users u
LEFT JOIN student_profiles sp ON u.id = sp.user_id
WHERE u.role = 'student';

-- View: Enabled features for students
CREATE OR REPLACE VIEW enabled_student_features AS
SELECT 
  feature_key,
  feature_name,
  description
FROM feature_permissions
WHERE is_enabled_for_students = true;

-- =====================================================
-- COMMENTS FOR DOCUMENTATION
-- =====================================================

COMMENT ON TABLE users IS 'Main users table for authentication (admin and students)';
COMMENT ON TABLE student_profiles IS 'Extended profile information for students';
COMMENT ON TABLE feature_permissions IS 'RBAC feature permissions controlled by admin';
COMMENT ON TABLE system_settings IS 'Global system configuration settings';
COMMENT ON TABLE student_login_sessions IS 'Temporary sessions for mobile-based login';

-- Migration complete
SELECT 'Migration 001_initial_schema.sql completed successfully' AS status;
