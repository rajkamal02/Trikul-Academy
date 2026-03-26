-- Protect admin account from role changes
CREATE OR REPLACE FUNCTION protect_admin_account()
RETURNS TRIGGER AS $$
BEGIN
  -- Protect avisekh_sir account
  IF OLD.username = 'avisekh_sir' THEN
    -- Prevent role change
    IF NEW.role != OLD.role THEN
      RAISE EXCEPTION 'Cannot change role of permanent admin account';
    END IF;
    
    -- Prevent username change
    IF NEW.username != OLD.username THEN
      RAISE EXCEPTION 'Cannot change username of permanent admin account';
    END IF;
    
    -- Prevent email change
    IF NEW.email != OLD.email THEN
      RAISE EXCEPTION 'Cannot change email of permanent admin account';
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger
DROP TRIGGER IF EXISTS protect_admin_account_trigger ON profiles;
CREATE TRIGGER protect_admin_account_trigger
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION protect_admin_account();

-- Create audit log table for tracking admin actions
CREATE TABLE IF NOT EXISTS audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id),
  action text NOT NULL,
  table_name text NOT NULL,
  record_id uuid,
  old_data jsonb,
  new_data jsonb,
  ip_address inet,
  user_agent text,
  error_message text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS on audit_logs
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Only admins can view audit logs
CREATE POLICY "Admins can view audit logs"
  ON audit_logs FOR SELECT
  USING (auth.uid() IN (SELECT id FROM profiles WHERE role = 'admin'));

-- Anyone authenticated can insert audit logs (for tracking)
CREATE POLICY "Authenticated users can insert audit logs"
  ON audit_logs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Function to log category creation attempts
CREATE OR REPLACE FUNCTION log_category_creation()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO audit_logs (user_id, action, table_name, record_id, new_data)
  VALUES (
    auth.uid(),
    'INSERT',
    'live_video_classes_categories',
    NEW.id,
    to_jsonb(NEW)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for category creation logging
DROP TRIGGER IF EXISTS log_category_creation_trigger ON live_video_classes_categories;
CREATE TRIGGER log_category_creation_trigger
  AFTER INSERT ON live_video_classes_categories
  FOR EACH ROW
  EXECUTE FUNCTION log_category_creation();

-- Function to log live class creation attempts
CREATE OR REPLACE FUNCTION log_live_class_creation()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO audit_logs (user_id, action, table_name, record_id, new_data)
  VALUES (
    auth.uid(),
    'INSERT',
    'live_video_classes',
    NEW.id,
    to_jsonb(NEW)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for live class creation logging
DROP TRIGGER IF EXISTS log_live_class_creation_trigger ON live_video_classes;
CREATE TRIGGER log_live_class_creation_trigger
  AFTER INSERT ON live_video_classes
  FOR EACH ROW
  EXECUTE FUNCTION log_live_class_creation();

-- Add index for faster audit log queries
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_table_name ON audit_logs(table_name);
