-- Update profiles table
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS state TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS city TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS dob DATE;

-- Create live_chat table
CREATE TABLE IF NOT EXISTS live_chat (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    class_id UUID REFERENCES live_video_classes(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Create notes table
CREATE TABLE IF NOT EXISTS notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
    class_id UUID REFERENCES live_video_classes(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Add chat control to website_settings if not exists
INSERT INTO website_settings (setting_key, setting_value) 
VALUES ('enable_live_chat', 'true')
ON CONFLICT (setting_key) DO NOTHING;

-- Policies for live_chat
ALTER TABLE live_chat ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read live chat" ON live_chat FOR SELECT USING (true);
CREATE POLICY "Students can send messages" ON live_chat FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Policies for notes
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can see their own notes" ON notes FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own notes" ON notes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own notes" ON notes FOR UPDATE USING (auth.uid() = user_id);

-- Enable Realtime for live_chat
ALTER PUBLICATION supabase_realtime ADD TABLE live_chat;
