-- Migration: Add Daily Current Affairs and Social Media Links modules

-- ============================================
-- PART 1: Daily Current Affairs Module
-- ============================================

-- Create daily_current_affairs table
CREATE TABLE IF NOT EXISTS daily_current_affairs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  image_url TEXT,
  posted_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  posted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  is_enabled BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX idx_current_affairs_posted_at ON daily_current_affairs(posted_at DESC);
CREATE INDEX idx_current_affairs_enabled ON daily_current_affairs(is_enabled);

-- Add RLS policies for daily_current_affairs
ALTER TABLE daily_current_affairs ENABLE ROW LEVEL SECURITY;

-- Students can view enabled posts
CREATE POLICY "Students can view enabled current affairs" ON daily_current_affairs
  FOR SELECT TO authenticated
  USING (is_enabled = true);

-- Admins have full access
CREATE POLICY "Admins have full access to current affairs" ON daily_current_affairs
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

-- Co-admins with permission can manage
CREATE POLICY "Co-admins can manage current affairs with permission" ON daily_current_affairs
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      LEFT JOIN co_admin_permissions cap ON p.id = cap.co_admin_id
      WHERE p.id = auth.uid() 
      AND p.role = 'co-admin'
      AND (cap.can_manage_topics = true OR cap.can_manage_subjects = true)
    )
  );

-- ============================================
-- PART 2: WhatsApp Webhook Logs
-- ============================================

-- Create whatsapp_webhook_logs table for tracking
CREATE TABLE IF NOT EXISTS whatsapp_webhook_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phone_number TEXT NOT NULL,
  message_text TEXT,
  media_url TEXT,
  webhook_payload JSONB,
  processed BOOLEAN DEFAULT FALSE,
  current_affairs_id UUID REFERENCES daily_current_affairs(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX idx_webhook_logs_created_at ON whatsapp_webhook_logs(created_at DESC);
CREATE INDEX idx_webhook_logs_processed ON whatsapp_webhook_logs(processed);

-- Add RLS policies for webhook logs (admin only)
ALTER TABLE whatsapp_webhook_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Only admins can view webhook logs" ON whatsapp_webhook_logs
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

-- ============================================
-- PART 3: Social Media Links Module
-- ============================================

-- Create social_media_categories table
CREATE TABLE IF NOT EXISTS social_media_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  icon TEXT,
  display_order INTEGER DEFAULT 0,
  is_enabled BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create social_media_links table
CREATE TABLE IF NOT EXISTS social_media_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES social_media_categories(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  description TEXT,
  display_order INTEGER DEFAULT 0,
  is_enabled BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_social_categories_order ON social_media_categories(display_order);
CREATE INDEX idx_social_links_category ON social_media_links(category_id);
CREATE INDEX idx_social_links_order ON social_media_links(display_order);

-- Add RLS policies for social_media_categories
ALTER TABLE social_media_categories ENABLE ROW LEVEL SECURITY;

-- Everyone can view enabled categories
CREATE POLICY "Anyone can view enabled social categories" ON social_media_categories
  FOR SELECT TO authenticated
  USING (is_enabled = true);

-- Admins have full access
CREATE POLICY "Admins have full access to social categories" ON social_media_categories
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

-- Co-admins with permission can manage
CREATE POLICY "Co-admins can manage social categories with permission" ON social_media_categories
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      LEFT JOIN co_admin_permissions cap ON p.id = cap.co_admin_id
      WHERE p.id = auth.uid() 
      AND p.role = 'co-admin'
      AND cap.can_manage_subjects = true
    )
  );

-- Add RLS policies for social_media_links
ALTER TABLE social_media_links ENABLE ROW LEVEL SECURITY;

-- Everyone can view enabled links
CREATE POLICY "Anyone can view enabled social links" ON social_media_links
  FOR SELECT TO authenticated
  USING (is_enabled = true);

-- Admins have full access
CREATE POLICY "Admins have full access to social links" ON social_media_links
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE profiles.id = auth.uid() 
      AND profiles.role = 'admin'
    )
  );

-- Co-admins with permission can manage
CREATE POLICY "Co-admins can manage social links with permission" ON social_media_links
  FOR ALL TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      LEFT JOIN co_admin_permissions cap ON p.id = cap.co_admin_id
      WHERE p.id = auth.uid() 
      AND p.role = 'co-admin'
      AND cap.can_manage_subjects = true
    )
  );

-- ============================================
-- PART 4: Add permissions for new modules
-- ============================================

-- Add new permissions to co_admin_permissions table
ALTER TABLE co_admin_permissions 
ADD COLUMN IF NOT EXISTS can_manage_current_affairs BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS can_manage_social_links BOOLEAN DEFAULT FALSE;

-- ============================================
-- PART 5: Insert sample social media categories
-- ============================================

INSERT INTO social_media_categories (name, icon, display_order, is_enabled) VALUES
  ('WhatsApp', '💬', 1, true),
  ('YouTube', '📺', 2, true),
  ('Instagram', '📷', 3, true),
  ('Telegram', '✈️', 4, true),
  ('Facebook', '👥', 5, true)
ON CONFLICT DO NOTHING;

-- ============================================
-- PART 6: Add website settings for new modules
-- ============================================

INSERT INTO website_settings (setting_key, setting_value) VALUES
  ('enable_current_affairs_module', 'true'),
  ('enable_social_links_module', 'true'),
  ('whatsapp_webhook_enabled', 'false'),
  ('whatsapp_verified_numbers', '[]')
ON CONFLICT (setting_key) DO NOTHING;