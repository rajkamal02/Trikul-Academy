-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (as requested by user diagnostic)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  mobile TEXT,
  role TEXT NOT NULL CHECK (role IN ('admin', 'co-admin', 'student')),
  username TEXT UNIQUE,
  password TEXT,
  permissions JSONB,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Insert default admin if users table exists
INSERT INTO users (name, username, password, role)
VALUES ('Admin', 'Trikulavi@123', 'trikul@123', 'admin')
ON CONFLICT (username) DO NOTHING;

-- Subjects
CREATE TABLE IF NOT EXISTS subjects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name_hi TEXT NOT NULL,
  name_en TEXT NOT NULL,
  is_enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Topics
CREATE TABLE IF NOT EXISTS topics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  subject_id UUID REFERENCES subjects(id) ON DELETE CASCADE,
  name_hi TEXT NOT NULL,
  name_en TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Videos
CREATE TABLE IF NOT EXISTS videos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  topic_id UUID REFERENCES topics(id) ON DELETE CASCADE,
  title_hi TEXT,
  title_en TEXT,
  video_url TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE videos ENABLE ROW LEVEL SECURITY;

-- Create policies (allow all for now to restore project access)
DO $$
BEGIN
    DROP POLICY IF EXISTS "Allow all operations" ON users;
    CREATE POLICY "Allow all operations" ON users FOR ALL USING (true);
    
    DROP POLICY IF EXISTS "Allow all operations" ON subjects;
    CREATE POLICY "Allow all operations" ON subjects FOR ALL USING (true);
    
    DROP POLICY IF EXISTS "Allow all operations" ON topics;
    CREATE POLICY "Allow all operations" ON topics FOR ALL USING (true);
    
    DROP POLICY IF EXISTS "Allow all operations" ON videos;
    CREATE POLICY "Allow all operations" ON videos FOR ALL USING (true);
END
$$;
