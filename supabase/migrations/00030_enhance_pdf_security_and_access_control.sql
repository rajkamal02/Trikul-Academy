-- Drop existing PDF storage policies
DROP POLICY IF EXISTS "Authenticated users can view PDFs" ON storage.objects;
DROP POLICY IF EXISTS "Admins can upload PDFs" ON storage.objects;
DROP POLICY IF EXISTS "Admins can update PDFs" ON storage.objects;
DROP POLICY IF EXISTS "Admins can delete PDFs" ON storage.objects;

-- Create enhanced PDF storage policies with enrollment checks

-- Admin and Co-Admin can upload PDFs
CREATE POLICY "Admins and Co-Admins can upload PDFs" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'pdfs' AND
    (EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'co-admin')
    ))
  );

-- Admin and Co-Admin can update PDFs
CREATE POLICY "Admins and Co-Admins can update PDFs" ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id = 'pdfs' AND
    (EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'co-admin')
    ))
  );

-- Admin and Co-Admin can delete PDFs
CREATE POLICY "Admins and Co-Admins can delete PDFs" ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'pdfs' AND
    (EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'co-admin')
    ))
  );

-- Enhanced SELECT policy: Admins, Co-Admins, and enrolled students can view PDFs
CREATE POLICY "Enrolled users can view PDFs" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'pdfs' AND
    (
      -- Admins and Co-Admins have full access
      EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = auth.uid() 
        AND profiles.role IN ('admin', 'co-admin')
      )
      OR
      -- Students with active enrollments can access
      EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = auth.uid() 
        AND profiles.role = 'student'
        AND EXISTS (
          SELECT 1 FROM course_enrollments
          WHERE course_enrollments.user_id = auth.uid()
          AND course_enrollments.is_active = true
        )
      )
    )
  );

-- Create helper function to check PDF access
CREATE OR REPLACE FUNCTION public.check_pdf_access(user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  user_role TEXT;
  has_enrollment BOOLEAN;
BEGIN
  -- Get user role
  SELECT role INTO user_role
  FROM profiles
  WHERE id = user_id;

  -- Admin and Co-Admin always have access
  IF user_role IN ('admin', 'co-admin') THEN
    RETURN TRUE;
  END IF;

  -- Check if student has active enrollment
  IF user_role = 'student' THEN
    SELECT EXISTS (
      SELECT 1 FROM course_enrollments
      WHERE course_enrollments.user_id = user_id
      AND is_active = true
    ) INTO has_enrollment;
    
    RETURN has_enrollment;
  END IF;

  -- Default deny
  RETURN FALSE;
END;
$$;

-- Grant execute permission on the function
GRANT EXECUTE ON FUNCTION public.check_pdf_access(UUID) TO authenticated;