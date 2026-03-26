-- Create current_affairs_posts if missing to match user expectation
CREATE TABLE IF NOT EXISTS current_affairs_posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  content TEXT,
  post_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Copy data from existing table if possible
DO $$
BEGIN
  IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'daily_current_affairs') THEN
    INSERT INTO current_affairs_posts (title, content, post_date, created_at, updated_at)
    SELECT title, content, COALESCE(posted_at, created_at), created_at, updated_at
    FROM daily_current_affairs
    ON CONFLICT DO NOTHING;
  END IF;
END $$;

-- Ensure website_settings has some defaults
INSERT INTO website_settings (setting_key, setting_value)
VALUES 
  ('enable_calculator_module', 'true'),
  ('enable_govt_jobs_module', 'true'),
  ('enable_current_affairs_module', 'true'),
  ('enable_social_links_module', 'true')
ON CONFLICT (setting_key) DO NOTHING;
