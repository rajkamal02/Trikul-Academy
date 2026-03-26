-- ============================================
-- LIVE STREAMING INFRASTRUCTURE
-- ============================================

-- 1. Create live_stream_sessions table for WebRTC streaming
CREATE TABLE IF NOT EXISTS live_stream_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  live_class_id uuid NOT NULL REFERENCES live_video_classes(id) ON DELETE CASCADE,
  broadcaster_id uuid NOT NULL REFERENCES profiles(id),
  stream_key text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'preparing' CHECK (status IN ('preparing', 'live', 'ended', 'error')),
  viewer_count integer DEFAULT 0,
  started_at timestamptz,
  ended_at timestamptz,
  webrtc_config jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Add index for faster queries
CREATE INDEX IF NOT EXISTS idx_live_stream_sessions_live_class ON live_stream_sessions(live_class_id);
CREATE INDEX IF NOT EXISTS idx_live_stream_sessions_status ON live_stream_sessions(status);
CREATE INDEX IF NOT EXISTS idx_live_stream_sessions_broadcaster ON live_stream_sessions(broadcaster_id);

-- 2. Add stream_session_id to live_video_classes
ALTER TABLE live_video_classes 
ADD COLUMN IF NOT EXISTS stream_session_id uuid REFERENCES live_stream_sessions(id) ON DELETE SET NULL;

-- 3. Create helper function to check if user is admin
CREATE OR REPLACE FUNCTION is_admin_user()
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() 
    AND (role = 'admin' OR username = 'avisekh_sir')
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4. Create helper function to check if user is admin or co-admin with live class permission
CREATE OR REPLACE FUNCTION can_manage_live_classes()
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() 
    AND (role = 'admin' OR username = 'avisekh_sir')
  ) OR EXISTS (
    SELECT 1 FROM co_admin_permissions
    WHERE co_admin_id = auth.uid()
    AND can_manage_live_classes = true
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 5. Enable RLS on live_stream_sessions
ALTER TABLE live_stream_sessions ENABLE ROW LEVEL SECURITY;

-- 6. RLS Policies for live_stream_sessions
CREATE POLICY "Anyone can view live streams"
  ON live_stream_sessions FOR SELECT
  USING (true);

CREATE POLICY "Admins can create live streams"
  ON live_stream_sessions FOR INSERT
  WITH CHECK (can_manage_live_classes());

CREATE POLICY "Admins can update live streams"
  ON live_stream_sessions FOR UPDATE
  USING (can_manage_live_classes())
  WITH CHECK (can_manage_live_classes());

CREATE POLICY "Admins can delete live streams"
  ON live_stream_sessions FOR DELETE
  USING (can_manage_live_classes());

-- 7. Create live_stream_viewers table to track who's watching
CREATE TABLE IF NOT EXISTS live_stream_viewers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  stream_session_id uuid NOT NULL REFERENCES live_stream_sessions(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES profiles(id),
  joined_at timestamptz DEFAULT now(),
  left_at timestamptz,
  is_active boolean DEFAULT true,
  UNIQUE(stream_session_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_live_stream_viewers_session ON live_stream_viewers(stream_session_id);
CREATE INDEX IF NOT EXISTS idx_live_stream_viewers_user ON live_stream_viewers(user_id);
CREATE INDEX IF NOT EXISTS idx_live_stream_viewers_active ON live_stream_viewers(is_active);

ALTER TABLE live_stream_viewers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view viewers of live streams"
  ON live_stream_viewers FOR SELECT
  USING (true);

CREATE POLICY "Users can join live streams"
  ON live_stream_viewers FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their viewer status"
  ON live_stream_viewers FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 8. Create function to update viewer count
CREATE OR REPLACE FUNCTION update_viewer_count()
RETURNS trigger AS $$
BEGIN
  IF TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN
    UPDATE live_stream_sessions
    SET viewer_count = (
      SELECT COUNT(*) FROM live_stream_viewers
      WHERE stream_session_id = NEW.stream_session_id
      AND is_active = true
    )
    WHERE id = NEW.stream_session_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE live_stream_sessions
    SET viewer_count = (
      SELECT COUNT(*) FROM live_stream_viewers
      WHERE stream_session_id = OLD.stream_session_id
      AND is_active = true
    )
    WHERE id = OLD.stream_session_id;
    RETURN OLD;
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for viewer count
DROP TRIGGER IF EXISTS trigger_update_viewer_count ON live_stream_viewers;
CREATE TRIGGER trigger_update_viewer_count
  AFTER INSERT OR UPDATE OR DELETE ON live_stream_viewers
  FOR EACH ROW
  EXECUTE FUNCTION update_viewer_count();

-- 9. Fix existing RLS policies to use helper function
DROP POLICY IF EXISTS "Admins can insert categories" ON live_video_classes_categories;
DROP POLICY IF EXISTS "Admins can update categories" ON live_video_classes_categories;
DROP POLICY IF EXISTS "Admins can delete categories" ON live_video_classes_categories;

CREATE POLICY "Admins can insert categories"
  ON live_video_classes_categories FOR INSERT
  WITH CHECK (can_manage_live_classes());

CREATE POLICY "Admins can update categories"
  ON live_video_classes_categories FOR UPDATE
  USING (can_manage_live_classes())
  WITH CHECK (can_manage_live_classes());

CREATE POLICY "Admins can delete categories"
  ON live_video_classes_categories FOR DELETE
  USING (can_manage_live_classes());

-- 10. Create notifications_queue table for live class notifications
CREATE TABLE IF NOT EXISTS live_class_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  live_class_id uuid NOT NULL REFERENCES live_video_classes(id) ON DELETE CASCADE,
  stream_session_id uuid REFERENCES live_stream_sessions(id) ON DELETE CASCADE,
  title text NOT NULL,
  message text NOT NULL,
  sent_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_live_class_notifications_live_class ON live_class_notifications(live_class_id);
CREATE INDEX IF NOT EXISTS idx_live_class_notifications_stream ON live_class_notifications(stream_session_id);

ALTER TABLE live_class_notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Everyone can view live class notifications"
  ON live_class_notifications FOR SELECT
  USING (true);

CREATE POLICY "Admins can create live class notifications"
  ON live_class_notifications FOR INSERT
  WITH CHECK (can_manage_live_classes());

-- 11. Create function to send notification when going live
CREATE OR REPLACE FUNCTION notify_students_on_live()
RETURNS trigger AS $$
DECLARE
  class_title text;
  broadcaster_name text;
BEGIN
  -- Only send notification when status changes to 'live'
  IF NEW.status = 'live' AND (OLD.status IS NULL OR OLD.status != 'live') THEN
    -- Get class title
    SELECT title INTO class_title
    FROM live_video_classes
    WHERE id = NEW.live_class_id;
    
    -- Get broadcaster name
    SELECT username INTO broadcaster_name
    FROM profiles
    WHERE id = NEW.broadcaster_id;
    
    -- Insert notification
    INSERT INTO live_class_notifications (
      live_class_id,
      stream_session_id,
      title,
      message
    ) VALUES (
      NEW.live_class_id,
      NEW.id,
      'Live Class Started! 🔴',
      broadcaster_name || ' is now live: ' || class_title
    );
    
    -- Also insert into general notifications table
    INSERT INTO notifications (
      title,
      message,
      type,
      is_enabled,
      created_by
    ) VALUES (
      'Live Class Started! 🔴',
      broadcaster_name || ' is now live: ' || class_title,
      'live_class',
      true,
      NEW.broadcaster_id
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for live notifications
DROP TRIGGER IF EXISTS trigger_notify_students_on_live ON live_stream_sessions;
CREATE TRIGGER trigger_notify_students_on_live
  AFTER INSERT OR UPDATE OF status ON live_stream_sessions
  FOR EACH ROW
  EXECUTE FUNCTION notify_students_on_live();

-- 12. Add comments to tables for documentation
COMMENT ON TABLE live_stream_sessions IS 'Stores active WebRTC live streaming sessions';
COMMENT ON TABLE live_stream_viewers IS 'Tracks viewers watching live streams';
COMMENT ON TABLE live_class_notifications IS 'Notifications sent when live classes start';
COMMENT ON FUNCTION can_manage_live_classes() IS 'Helper function to check if user can manage live classes';
COMMENT ON FUNCTION is_admin_user() IS 'Helper function to check if user is admin (including avisekh_sir)';
