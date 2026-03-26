-- Add security settings to website_settings
INSERT INTO website_settings (setting_key, setting_value)
VALUES 
  ('enable_devtools_protection', 'false'),
  ('enable_screenshot_protection', 'true'),
  ('enable_tab_blur_protection', 'true'),
  ('enable_right_click_protection', 'true'),
  ('max_security_violations', '5')
ON CONFLICT (setting_key) DO NOTHING;
