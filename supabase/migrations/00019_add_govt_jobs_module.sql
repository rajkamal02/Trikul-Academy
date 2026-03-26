-- Create govt_job_categories table
CREATE TABLE IF NOT EXISTS govt_job_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name_hi TEXT NOT NULL,
  name_en TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create govt_job_items table
CREATE TABLE IF NOT EXISTS govt_job_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES govt_job_categories(id) ON DELETE CASCADE,
  job_title_hi TEXT,
  job_title_en TEXT,
  official_link TEXT NOT NULL,
  publish_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT at_least_one_title CHECK (job_title_hi IS NOT NULL OR job_title_en IS NOT NULL)
);

-- Add can_manage_jobs permission to co_admin_permissions table
ALTER TABLE co_admin_permissions 
ADD COLUMN IF NOT EXISTS can_manage_jobs BOOLEAN DEFAULT false;

-- Insert default setting for govt jobs module (disabled by default)
INSERT INTO website_settings (setting_key, setting_value)
VALUES ('enable_govt_jobs_module', 'false')
ON CONFLICT (setting_key) DO NOTHING;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_govt_job_items_category_id ON govt_job_items(category_id);
CREATE INDEX IF NOT EXISTS idx_govt_job_items_publish_date ON govt_job_items(publish_date DESC);

-- RLS Policies for govt_job_categories
ALTER TABLE govt_job_categories ENABLE ROW LEVEL SECURITY;

-- Public can read categories (for students)
CREATE POLICY "Anyone can read govt job categories"
  ON govt_job_categories FOR SELECT
  USING (true);

-- Admin and co-admin with permission can insert categories
CREATE POLICY "Admin and authorized co-admin can insert categories"
  ON govt_job_categories FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND (
        profiles.role = 'admin'
        OR (
          profiles.role = 'co-admin'
          AND EXISTS (
            SELECT 1 FROM co_admin_permissions
            WHERE co_admin_permissions.co_admin_id = auth.uid()
            AND co_admin_permissions.can_manage_jobs = true
          )
        )
      )
    )
  );

-- Admin and co-admin with permission can update categories
CREATE POLICY "Admin and authorized co-admin can update categories"
  ON govt_job_categories FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND (
        profiles.role = 'admin'
        OR (
          profiles.role = 'co-admin'
          AND EXISTS (
            SELECT 1 FROM co_admin_permissions
            WHERE co_admin_permissions.co_admin_id = auth.uid()
            AND co_admin_permissions.can_manage_jobs = true
          )
        )
      )
    )
  );

-- Admin and co-admin with permission can delete categories
CREATE POLICY "Admin and authorized co-admin can delete categories"
  ON govt_job_categories FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND (
        profiles.role = 'admin'
        OR (
          profiles.role = 'co-admin'
          AND EXISTS (
            SELECT 1 FROM co_admin_permissions
            WHERE co_admin_permissions.co_admin_id = auth.uid()
            AND co_admin_permissions.can_manage_jobs = true
          )
        )
      )
    )
  );

-- RLS Policies for govt_job_items
ALTER TABLE govt_job_items ENABLE ROW LEVEL SECURITY;

-- Public can read job items (for students)
CREATE POLICY "Anyone can read govt job items"
  ON govt_job_items FOR SELECT
  USING (true);

-- Admin and co-admin with permission can insert job items
CREATE POLICY "Admin and authorized co-admin can insert job items"
  ON govt_job_items FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND (
        profiles.role = 'admin'
        OR (
          profiles.role = 'co-admin'
          AND EXISTS (
            SELECT 1 FROM co_admin_permissions
            WHERE co_admin_permissions.co_admin_id = auth.uid()
            AND co_admin_permissions.can_manage_jobs = true
          )
        )
      )
    )
  );

-- Admin and co-admin with permission can update job items
CREATE POLICY "Admin and authorized co-admin can update job items"
  ON govt_job_items FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND (
        profiles.role = 'admin'
        OR (
          profiles.role = 'co-admin'
          AND EXISTS (
            SELECT 1 FROM co_admin_permissions
            WHERE co_admin_permissions.co_admin_id = auth.uid()
            AND co_admin_permissions.can_manage_jobs = true
          )
        )
      )
    )
  );

-- Admin and co-admin with permission can delete job items
CREATE POLICY "Admin and authorized co-admin can delete job items"
  ON govt_job_items FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND (
        profiles.role = 'admin'
        OR (
          profiles.role = 'co-admin'
          AND EXISTS (
            SELECT 1 FROM co_admin_permissions
            WHERE co_admin_permissions.co_admin_id = auth.uid()
            AND co_admin_permissions.can_manage_jobs = true
          )
        )
      )
    )
  );