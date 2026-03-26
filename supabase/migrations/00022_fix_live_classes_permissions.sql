-- Fix live video classes categories RLS policy
-- The issue: FOR ALL requires both USING and WITH CHECK clauses

-- Drop the existing policy
DROP POLICY IF EXISTS "Admins can manage categories" ON live_video_classes_categories;

-- Create separate policies for better control
CREATE POLICY "Admins can insert categories"
  ON live_video_classes_categories FOR INSERT
  WITH CHECK (
    auth.uid() IN (SELECT id FROM profiles WHERE role = 'admin')
    OR auth.uid() IN (
      SELECT co_admin_id FROM co_admin_permissions 
      WHERE can_manage_live_classes = true
    )
  );

CREATE POLICY "Admins can update categories"
  ON live_video_classes_categories FOR UPDATE
  USING (
    auth.uid() IN (SELECT id FROM profiles WHERE role = 'admin')
    OR auth.uid() IN (
      SELECT co_admin_id FROM co_admin_permissions 
      WHERE can_manage_live_classes = true
    )
  )
  WITH CHECK (
    auth.uid() IN (SELECT id FROM profiles WHERE role = 'admin')
    OR auth.uid() IN (
      SELECT co_admin_id FROM co_admin_permissions 
      WHERE can_manage_live_classes = true
    )
  );

CREATE POLICY "Admins can delete categories"
  ON live_video_classes_categories FOR DELETE
  USING (
    auth.uid() IN (SELECT id FROM profiles WHERE role = 'admin')
    OR auth.uid() IN (
      SELECT co_admin_id FROM co_admin_permissions 
      WHERE can_manage_live_classes = true
    )
  );

-- Fix live_video_classes policy
DROP POLICY IF EXISTS "Admins can manage live classes" ON live_video_classes;

CREATE POLICY "Admins can insert live classes"
  ON live_video_classes FOR INSERT
  WITH CHECK (
    auth.uid() IN (SELECT id FROM profiles WHERE role = 'admin')
    OR auth.uid() IN (
      SELECT co_admin_id FROM co_admin_permissions 
      WHERE can_manage_live_classes = true
    )
  );

CREATE POLICY "Admins can update live classes"
  ON live_video_classes FOR UPDATE
  USING (
    auth.uid() IN (SELECT id FROM profiles WHERE role = 'admin')
    OR auth.uid() IN (
      SELECT co_admin_id FROM co_admin_permissions 
      WHERE can_manage_live_classes = true
    )
  )
  WITH CHECK (
    auth.uid() IN (SELECT id FROM profiles WHERE role = 'admin')
    OR auth.uid() IN (
      SELECT co_admin_id FROM co_admin_permissions 
      WHERE can_manage_live_classes = true
    )
  );

CREATE POLICY "Admins can delete live classes"
  ON live_video_classes FOR DELETE
  USING (
    auth.uid() IN (SELECT id FROM profiles WHERE role = 'admin')
    OR auth.uid() IN (
      SELECT co_admin_id FROM co_admin_permissions 
      WHERE can_manage_live_classes = true
    )
  );

-- Fix live_class_assignments policy
DROP POLICY IF EXISTS "Admins can manage assignments" ON live_class_assignments;

CREATE POLICY "Admins can insert assignments"
  ON live_class_assignments FOR INSERT
  WITH CHECK (
    auth.uid() IN (SELECT id FROM profiles WHERE role = 'admin')
    OR auth.uid() IN (
      SELECT co_admin_id FROM co_admin_permissions 
      WHERE can_manage_live_classes = true
    )
  );

CREATE POLICY "Admins can update assignments"
  ON live_class_assignments FOR UPDATE
  USING (
    auth.uid() IN (SELECT id FROM profiles WHERE role = 'admin')
    OR auth.uid() IN (
      SELECT co_admin_id FROM co_admin_permissions 
      WHERE can_manage_live_classes = true
    )
  )
  WITH CHECK (
    auth.uid() IN (SELECT id FROM profiles WHERE role = 'admin')
    OR auth.uid() IN (
      SELECT co_admin_id FROM co_admin_permissions 
      WHERE can_manage_live_classes = true
    )
  );

CREATE POLICY "Admins can delete assignments"
  ON live_class_assignments FOR DELETE
  USING (
    auth.uid() IN (SELECT id FROM profiles WHERE role = 'admin')
    OR auth.uid() IN (
      SELECT co_admin_id FROM co_admin_permissions 
      WHERE can_manage_live_classes = true
    )
  );

-- Add recorded_video_url column to live_video_classes table
ALTER TABLE live_video_classes 
ADD COLUMN IF NOT EXISTS recorded_video_url text;

-- Create storage bucket for recorded videos
INSERT INTO storage.buckets (id, name, public)
VALUES ('app-915j0x0mrvup_live_class_videos', 'app-915j0x0mrvup_live_class_videos', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for recorded videos
CREATE POLICY "Anyone can view recorded videos"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'app-915j0x0mrvup_live_class_videos');

CREATE POLICY "Admins can upload recorded videos"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'app-915j0x0mrvup_live_class_videos' 
    AND (
      auth.uid() IN (SELECT id FROM profiles WHERE role = 'admin')
      OR auth.uid() IN (
        SELECT co_admin_id FROM co_admin_permissions 
        WHERE can_manage_live_classes = true
      )
    )
  );

CREATE POLICY "Admins can delete recorded videos"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'app-915j0x0mrvup_live_class_videos' 
    AND (
      auth.uid() IN (SELECT id FROM profiles WHERE role = 'admin')
      OR auth.uid() IN (
        SELECT co_admin_id FROM co_admin_permissions 
        WHERE can_manage_live_classes = true
      )
    )
  );
