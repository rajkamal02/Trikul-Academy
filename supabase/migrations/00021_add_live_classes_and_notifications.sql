-- Add images array to current_affairs table
ALTER TABLE daily_current_affairs 
ADD COLUMN IF NOT EXISTS images text[] DEFAULT '{}';

-- Create live video classes categories table
CREATE TABLE IF NOT EXISTS live_video_classes_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  display_order integer NOT NULL DEFAULT 0,
  is_enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Create live video classes table
CREATE TABLE IF NOT EXISTS live_video_classes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES live_video_classes_categories(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  video_url text,
  is_live boolean NOT NULL DEFAULT false,
  is_recorded boolean NOT NULL DEFAULT false,
  save_recording boolean NOT NULL DEFAULT false,
  is_paid boolean NOT NULL DEFAULT false,
  price numeric(10,2) DEFAULT 0,
  scheduled_at timestamptz,
  started_at timestamptz,
  ended_at timestamptz,
  comments_enabled boolean NOT NULL DEFAULT true,
  is_enabled boolean NOT NULL DEFAULT true,
  assigned_to_all boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Create live class student assignments table
CREATE TABLE IF NOT EXISTS live_class_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  live_class_id uuid NOT NULL REFERENCES live_video_classes(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  has_paid boolean NOT NULL DEFAULT false,
  payment_id text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(live_class_id, student_id)
);

-- Create live class comments table
CREATE TABLE IF NOT EXISTS live_class_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  live_class_id uuid NOT NULL REFERENCES live_video_classes(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  comment_text text NOT NULL,
  is_deleted boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Create notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  message text NOT NULL,
  type text NOT NULL DEFAULT 'general',
  is_enabled boolean NOT NULL DEFAULT true,
  scheduled_at timestamptz,
  created_by uuid REFERENCES profiles(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Create notification reads tracking table
CREATE TABLE IF NOT EXISTS notification_reads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  notification_id uuid NOT NULL REFERENCES notifications(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  read_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(notification_id, user_id)
);

-- Create storage bucket for current affairs images
INSERT INTO storage.buckets (id, name, public)
VALUES ('app-915j0x0mrvup_current_affairs_images', 'app-915j0x0mrvup_current_affairs_images', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for current affairs images
CREATE POLICY "Anyone can view current affairs images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'app-915j0x0mrvup_current_affairs_images');

CREATE POLICY "Admins can upload current affairs images"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'app-915j0x0mrvup_current_affairs_images' 
    AND (
      auth.uid() IN (SELECT id FROM profiles WHERE role = 'admin')
      OR auth.uid() IN (
        SELECT co_admin_id FROM co_admin_permissions 
        WHERE can_manage_current_affairs = true
      )
    )
  );

CREATE POLICY "Admins can delete current affairs images"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'app-915j0x0mrvup_current_affairs_images' 
    AND (
      auth.uid() IN (SELECT id FROM profiles WHERE role = 'admin')
      OR auth.uid() IN (
        SELECT co_admin_id FROM co_admin_permissions 
        WHERE can_manage_current_affairs = true
      )
    )
  );

-- Add new permissions to co_admin_permissions table
ALTER TABLE co_admin_permissions 
ADD COLUMN IF NOT EXISTS can_manage_live_classes boolean NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS can_manage_notifications boolean NOT NULL DEFAULT false;

-- Enable RLS on new tables
ALTER TABLE live_video_classes_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE live_video_classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE live_class_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE live_class_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_reads ENABLE ROW LEVEL SECURITY;

-- RLS Policies for live_video_classes_categories
CREATE POLICY "Anyone can view enabled categories"
  ON live_video_classes_categories FOR SELECT
  USING (is_enabled = true OR auth.uid() IN (SELECT id FROM profiles WHERE role IN ('admin', 'co-admin')));

CREATE POLICY "Admins can manage categories"
  ON live_video_classes_categories FOR ALL
  USING (
    auth.uid() IN (SELECT id FROM profiles WHERE role = 'admin')
    OR auth.uid() IN (
      SELECT co_admin_id FROM co_admin_permissions 
      WHERE can_manage_live_classes = true
    )
  );

-- RLS Policies for live_video_classes
CREATE POLICY "Students can view assigned live classes"
  ON live_video_classes FOR SELECT
  USING (
    is_enabled = true 
    AND (
      assigned_to_all = true 
      OR auth.uid() IN (
        SELECT student_id FROM live_class_assignments 
        WHERE live_class_id = id
      )
      OR auth.uid() IN (SELECT id FROM profiles WHERE role IN ('admin', 'co-admin'))
    )
  );

CREATE POLICY "Admins can manage live classes"
  ON live_video_classes FOR ALL
  USING (
    auth.uid() IN (SELECT id FROM profiles WHERE role = 'admin')
    OR auth.uid() IN (
      SELECT co_admin_id FROM co_admin_permissions 
      WHERE can_manage_live_classes = true
    )
  );

-- RLS Policies for live_class_assignments
CREATE POLICY "Students can view their assignments"
  ON live_class_assignments FOR SELECT
  USING (
    auth.uid() = student_id 
    OR auth.uid() IN (SELECT id FROM profiles WHERE role IN ('admin', 'co-admin'))
  );

CREATE POLICY "Admins can manage assignments"
  ON live_class_assignments FOR ALL
  USING (
    auth.uid() IN (SELECT id FROM profiles WHERE role = 'admin')
    OR auth.uid() IN (
      SELECT co_admin_id FROM co_admin_permissions 
      WHERE can_manage_live_classes = true
    )
  );

-- RLS Policies for live_class_comments
CREATE POLICY "Anyone can view non-deleted comments"
  ON live_class_comments FOR SELECT
  USING (is_deleted = false);

CREATE POLICY "Students can insert comments"
  ON live_class_comments FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can delete comments"
  ON live_class_comments FOR UPDATE
  USING (
    auth.uid() IN (SELECT id FROM profiles WHERE role = 'admin')
    OR auth.uid() IN (
      SELECT co_admin_id FROM co_admin_permissions 
      WHERE can_manage_live_classes = true
    )
  );

-- RLS Policies for notifications
CREATE POLICY "Anyone can view enabled notifications"
  ON notifications FOR SELECT
  USING (is_enabled = true);

CREATE POLICY "Admins can manage notifications"
  ON notifications FOR ALL
  USING (
    auth.uid() IN (SELECT id FROM profiles WHERE role = 'admin')
    OR auth.uid() IN (
      SELECT co_admin_id FROM co_admin_permissions 
      WHERE can_manage_notifications = true
    )
  );

-- RLS Policies for notification_reads
CREATE POLICY "Users can view their own reads"
  ON notification_reads FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can mark notifications as read"
  ON notification_reads FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_live_classes_category ON live_video_classes(category_id);
CREATE INDEX IF NOT EXISTS idx_live_classes_scheduled ON live_video_classes(scheduled_at);
CREATE INDEX IF NOT EXISTS idx_live_classes_is_live ON live_video_classes(is_live);
CREATE INDEX IF NOT EXISTS idx_live_class_assignments_student ON live_class_assignments(student_id);
CREATE INDEX IF NOT EXISTS idx_live_class_comments_class ON live_class_comments(live_class_id);
CREATE INDEX IF NOT EXISTS idx_notifications_enabled ON notifications(is_enabled);
CREATE INDEX IF NOT EXISTS idx_notification_reads_user ON notification_reads(user_id);