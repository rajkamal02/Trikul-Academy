ALTER TABLE website_design_settings 
ADD COLUMN IF NOT EXISTS primary_color TEXT DEFAULT '217 91% 60%',
ADD COLUMN IF NOT EXISTS secondary_color TEXT DEFAULT '142 76% 36%',
ADD COLUMN IF NOT EXISTS background_color TEXT DEFAULT '210 40% 98%',
ADD COLUMN IF NOT EXISTS card_color TEXT DEFAULT '0 0% 100%',
ADD COLUMN IF NOT EXISTS button_color TEXT DEFAULT '217 91% 60%',
ADD COLUMN IF NOT EXISTS text_color TEXT DEFAULT '222 47% 11%',
ADD COLUMN IF NOT EXISTS hover_color TEXT DEFAULT '217 91% 55%',
ADD COLUMN IF NOT EXISTS border_radius TEXT DEFAULT '0.5rem',
ADD COLUMN IF NOT EXISTS brand_name TEXT DEFAULT 'TRIKOL ACADEMY',
ADD COLUMN IF NOT EXISTS tagline TEXT DEFAULT 'STUDY STRATEGY SUCCESS',
ADD COLUMN IF NOT EXISTS logo_url TEXT,
ADD COLUMN IF NOT EXISTS dashboard_display_type TEXT DEFAULT 'current_affairs',
ADD COLUMN IF NOT EXISTS announcement_text TEXT,
ADD COLUMN IF NOT EXISTS exam_alert_text TEXT,
ADD COLUMN IF NOT EXISTS custom_notification_text TEXT,
ADD COLUMN IF NOT EXISTS motivational_message_text TEXT,
ADD COLUMN IF NOT EXISTS theme_preset TEXT DEFAULT 'classic_blue',
ADD COLUMN IF NOT EXISTS theme_mode TEXT DEFAULT 'light';

-- Update types if necessary, font_size should be numeric or string
-- But let's keep it as string for flexibility if needed, or change to integer if we want sliders.
-- Existing font_size is character varying.

-- Ensure there is at least one row
INSERT INTO website_design_settings (id, brand_name, theme_mode)
SELECT gen_random_uuid(), 'TRIKOL ACADEMY', 'light'
WHERE NOT EXISTS (SELECT 1 FROM website_design_settings);