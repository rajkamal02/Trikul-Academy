-- Add WebRTC signaling data to live_stream_sessions
ALTER TABLE live_stream_sessions 
  ADD COLUMN IF NOT EXISTS signaling_data JSONB DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS ice_servers JSONB DEFAULT '[]'::jsonb;

-- Create table for WebRTC peer connections
CREATE TABLE IF NOT EXISTS webrtc_peer_connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  stream_session_id UUID NOT NULL REFERENCES live_stream_sessions(id) ON DELETE CASCADE,
  peer_id TEXT NOT NULL,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  peer_type TEXT NOT NULL CHECK (peer_type IN ('broadcaster', 'viewer')),
  signal_data JSONB,
  is_connected BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_webrtc_peer_stream ON webrtc_peer_connections(stream_session_id);
CREATE INDEX IF NOT EXISTS idx_webrtc_peer_user ON webrtc_peer_connections(user_id);

-- Function to start a live stream session
CREATE OR REPLACE FUNCTION start_live_stream(
  p_live_class_id UUID,
  p_broadcaster_id UUID
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_session_id UUID;
  v_stream_key TEXT;
BEGIN
  -- Generate unique stream key
  v_stream_key := encode(gen_random_bytes(32), 'hex');
  
  -- Create stream session
  INSERT INTO live_stream_sessions (
    live_class_id,
    broadcaster_id,
    stream_key,
    status,
    started_at,
    ice_servers
  ) VALUES (
    p_live_class_id,
    p_broadcaster_id,
    v_stream_key,
    'live',
    now(),
    '[{"urls": ["stun:stun.l.google.com:19302"]}]'::jsonb
  )
  RETURNING id INTO v_session_id;
  
  -- Update live class status
  UPDATE live_video_classes
  SET is_live = true,
      started_at = now(),
      stream_session_id = v_session_id,
      updated_at = now()
  WHERE id = p_live_class_id;
  
  -- Create notification for enrolled students
  INSERT INTO live_class_notifications (
    live_class_id,
    stream_session_id,
    title,
    message,
    sent_at
  )
  SELECT 
    p_live_class_id,
    v_session_id,
    'Admin is Live Now! 🔴',
    'Join the live class now',
    now()
  FROM live_video_classes
  WHERE id = p_live_class_id;
  
  RETURN v_session_id;
END;
$$;

-- Function to end a live stream session
CREATE OR REPLACE FUNCTION end_live_stream(p_session_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_live_class_id UUID;
BEGIN
  -- Get live class ID
  SELECT live_class_id INTO v_live_class_id
  FROM live_stream_sessions
  WHERE id = p_session_id;
  
  -- Update session status
  UPDATE live_stream_sessions
  SET status = 'ended',
      ended_at = now(),
      updated_at = now()
  WHERE id = p_session_id;
  
  -- Update live class status
  UPDATE live_video_classes
  SET is_live = false,
      ended_at = now(),
      updated_at = now()
  WHERE id = v_live_class_id;
  
  -- Mark all viewers as inactive
  UPDATE live_stream_viewers
  SET is_active = false,
      left_at = now()
  WHERE stream_session_id = p_session_id
    AND is_active = true;
END;
$$;

-- RLS Policies for webrtc_peer_connections
ALTER TABLE webrtc_peer_connections ENABLE ROW LEVEL SECURITY;

-- Admins can manage all peer connections
CREATE POLICY "Admins can manage peer connections"
  ON webrtc_peer_connections FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role IN ('admin', 'co-admin')
    )
  );

-- Students can view and create their own peer connections
CREATE POLICY "Students can manage own peer connections"
  ON webrtc_peer_connections FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());