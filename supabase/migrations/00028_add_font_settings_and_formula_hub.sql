-- Create website_design_settings table for global font customization
CREATE TABLE IF NOT EXISTS website_design_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  font_family VARCHAR(255) DEFAULT 'Inter',
  font_size VARCHAR(50) DEFAULT 'medium',
  font_color VARCHAR(50) DEFAULT '#000000',
  font_weight VARCHAR(50) DEFAULT 'normal',
  font_style VARCHAR(50) DEFAULT 'normal',
  greeting_message TEXT DEFAULT 'Welcome to TRIKOL ACADEMY',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert default settings
INSERT INTO website_design_settings (id, font_family, font_size, font_color, font_weight, font_style, greeting_message)
VALUES ('00000000-0000-0000-0000-000000000001', 'Inter', 'medium', '#000000', 'normal', 'normal', 'Welcome to TRIKOL ACADEMY')
ON CONFLICT (id) DO NOTHING;

-- Create formula_categories table
CREATE TABLE IF NOT EXISTS formula_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  name_hindi VARCHAR(255),
  description TEXT,
  display_order INT DEFAULT 0,
  is_enabled BOOLEAN DEFAULT true,
  created_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create formulas table with bilingual support
CREATE TABLE IF NOT EXISTS formulas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES formula_categories(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  title_hindi VARCHAR(255),
  content TEXT NOT NULL,
  content_hindi TEXT,
  explanation TEXT,
  explanation_hindi TEXT,
  image_url TEXT,
  display_order INT DEFAULT 0,
  is_enabled BOOLEAN DEFAULT true,
  created_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create calculators table
CREATE TABLE IF NOT EXISTS calculators (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES formula_categories(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  name_hindi VARCHAR(255),
  description TEXT,
  calculator_type VARCHAR(100) NOT NULL, -- 'simple', 'scientific', 'custom'
  input_fields JSONB DEFAULT '[]'::jsonb, -- Array of input field definitions
  formula_logic TEXT, -- JavaScript expression for calculation
  is_enabled BOOLEAN DEFAULT true,
  allow_in_tests BOOLEAN DEFAULT false,
  display_order INT DEFAULT 0,
  created_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add new permissions to co_admin_permissions table
ALTER TABLE co_admin_permissions 
ADD COLUMN IF NOT EXISTS can_manage_formula_hub BOOLEAN DEFAULT false;

-- RLS Policies for website_design_settings
ALTER TABLE website_design_settings ENABLE ROW LEVEL SECURITY;

-- Admin can do everything with design settings
CREATE POLICY "Admin full access to design settings"
  ON website_design_settings
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
    )
  );

-- Everyone can read design settings (for global font application)
CREATE POLICY "Everyone can read design settings"
  ON website_design_settings
  FOR SELECT
  TO authenticated
  USING (true);

-- RLS Policies for formula_categories
ALTER TABLE formula_categories ENABLE ROW LEVEL SECURITY;

-- Admin and authorized co-admins can manage categories
CREATE POLICY "Admin and co-admin can manage formula categories"
  ON formula_categories
  FOR ALL
  TO authenticated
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
            WHERE co_admin_permissions.co_admin_id = profiles.id
            AND co_admin_permissions.can_manage_formula_hub = true
          )
        )
      )
    )
  )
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
            WHERE co_admin_permissions.co_admin_id = profiles.id
            AND co_admin_permissions.can_manage_formula_hub = true
          )
        )
      )
    )
  );

-- Students can read enabled categories
CREATE POLICY "Students can read enabled formula categories"
  ON formula_categories
  FOR SELECT
  TO authenticated
  USING (
    is_enabled = true
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'student'
    )
  );

-- RLS Policies for formulas
ALTER TABLE formulas ENABLE ROW LEVEL SECURITY;

-- Admin and authorized co-admins can manage formulas
CREATE POLICY "Admin and co-admin can manage formulas"
  ON formulas
  FOR ALL
  TO authenticated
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
            WHERE co_admin_permissions.co_admin_id = profiles.id
            AND co_admin_permissions.can_manage_formula_hub = true
          )
        )
      )
    )
  )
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
            WHERE co_admin_permissions.co_admin_id = profiles.id
            AND co_admin_permissions.can_manage_formula_hub = true
          )
        )
      )
    )
  );

-- Students can read enabled formulas in enabled categories
CREATE POLICY "Students can read enabled formulas"
  ON formulas
  FOR SELECT
  TO authenticated
  USING (
    is_enabled = true
    AND EXISTS (
      SELECT 1 FROM formula_categories
      WHERE formula_categories.id = formulas.category_id
      AND formula_categories.is_enabled = true
    )
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'student'
    )
  );

-- RLS Policies for calculators
ALTER TABLE calculators ENABLE ROW LEVEL SECURITY;

-- Admin and authorized co-admins can manage calculators
CREATE POLICY "Admin and co-admin can manage calculators"
  ON calculators
  FOR ALL
  TO authenticated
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
            WHERE co_admin_permissions.co_admin_id = profiles.id
            AND co_admin_permissions.can_manage_formula_hub = true
          )
        )
      )
    )
  )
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
            WHERE co_admin_permissions.co_admin_id = profiles.id
            AND co_admin_permissions.can_manage_formula_hub = true
          )
        )
      )
    )
  );

-- Students can read enabled calculators in enabled categories
CREATE POLICY "Students can read enabled calculators"
  ON calculators
  FOR SELECT
  TO authenticated
  USING (
    is_enabled = true
    AND EXISTS (
      SELECT 1 FROM formula_categories
      WHERE formula_categories.id = calculators.category_id
      AND formula_categories.is_enabled = true
    )
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'student'
    )
  );

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_formula_categories_enabled ON formula_categories(is_enabled);
CREATE INDEX IF NOT EXISTS idx_formulas_category_id ON formulas(category_id);
CREATE INDEX IF NOT EXISTS idx_formulas_enabled ON formulas(is_enabled);
CREATE INDEX IF NOT EXISTS idx_calculators_category_id ON calculators(category_id);
CREATE INDEX IF NOT EXISTS idx_calculators_enabled ON calculators(is_enabled);

-- Insert sample data for testing
INSERT INTO formula_categories (name, name_hindi, description, display_order, is_enabled)
VALUES 
  ('Mathematics', 'गणित', 'Mathematical formulas and equations', 1, true),
  ('Physics', 'भौतिकी', 'Physics formulas and laws', 2, true),
  ('Chemistry', 'रसायन विज्ञान', 'Chemistry formulas and reactions', 3, true)
ON CONFLICT DO NOTHING;