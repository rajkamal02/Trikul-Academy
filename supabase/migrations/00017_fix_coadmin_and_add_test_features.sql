-- ============================================
-- A) FIX CO-ADMIN CREATION "user not allow" ERROR
-- ============================================

-- The issue: RLS policy blocks profile creation when using admin.createUser
-- because the profile is created via trigger, and RLS checks the session user
-- Solution: Update the policy to allow admins to insert co-admin profiles

DROP POLICY IF EXISTS "Only full admin can create co-admin accounts" ON profiles;

CREATE POLICY "Only full admin can create co-admin accounts" ON profiles
  FOR INSERT TO authenticated 
  WITH CHECK (
    -- Allow if creating a student (self-registration)
    (role = 'student'::user_role)
    OR
    -- Allow if creating first admin (bootstrap)
    (role = 'admin'::user_role AND NOT EXISTS (SELECT 1 FROM profiles WHERE role = 'admin'::user_role))
    OR
    -- Allow if session user is full admin creating co-admin
    (role = 'co-admin'::user_role AND is_full_admin(auth.uid()))
  );

-- Also ensure admins can read all profiles (needed for user management)
DROP POLICY IF EXISTS "Admins can view all profiles" ON profiles;

CREATE POLICY "Admins can view all profiles" ON profiles
  FOR SELECT TO authenticated
  USING (
    auth.uid() = id 
    OR is_admin(auth.uid())
  );

-- ============================================
-- C) TEST ASSIGNMENT TO STUDENTS
-- ============================================

-- Create test_assignments table
CREATE TABLE IF NOT EXISTS public.test_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  test_id UUID NOT NULL REFERENCES public.tests(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  assigned_by UUID REFERENCES public.profiles(id),
  UNIQUE(test_id, student_id)
);

-- Add index for faster queries
CREATE INDEX IF NOT EXISTS idx_test_assignments_test_id ON public.test_assignments(test_id);
CREATE INDEX IF NOT EXISTS idx_test_assignments_student_id ON public.test_assignments(student_id);

-- RLS policies for test_assignments
ALTER TABLE public.test_assignments ENABLE ROW LEVEL SECURITY;

-- Students can view their own assignments
CREATE POLICY "Students can view their assignments" ON public.test_assignments
  FOR SELECT TO authenticated
  USING (
    student_id = auth.uid()
    OR is_admin(auth.uid())
  );

-- Admins can manage all assignments
CREATE POLICY "Admins can manage assignments" ON public.test_assignments
  FOR ALL TO authenticated
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

-- ============================================
-- E) ADMIN APPROVAL FOR TEST RESULTS
-- ============================================

-- Add approval_status to test_attempts
ALTER TABLE public.test_attempts 
ADD COLUMN IF NOT EXISTS approval_status TEXT DEFAULT 'pending_review' CHECK (approval_status IN ('pending_review', 'approved', 'rejected'));

ALTER TABLE public.test_attempts 
ADD COLUMN IF NOT EXISTS approved_by UUID REFERENCES public.profiles(id);

ALTER TABLE public.test_attempts 
ADD COLUMN IF NOT EXISTS approved_at TIMESTAMPTZ;

-- Add index for filtering by approval status
CREATE INDEX IF NOT EXISTS idx_test_attempts_approval_status ON public.test_attempts(approval_status);

-- ============================================
-- HELPER FUNCTIONS
-- ============================================

-- Function to assign test to students
CREATE OR REPLACE FUNCTION assign_test_to_students(
  p_test_id UUID,
  p_student_ids UUID[]
)
RETURNS JSON AS $$
DECLARE
  v_student_id UUID;
  v_assigned_count INT := 0;
BEGIN
  -- Check if caller is admin
  IF NOT is_admin(auth.uid()) THEN
    RETURN json_build_object(
      'success', false,
      'error', 'Only administrators can assign tests'
    );
  END IF;

  -- Delete existing assignments for this test
  DELETE FROM test_assignments WHERE test_id = p_test_id;

  -- Insert new assignments
  FOREACH v_student_id IN ARRAY p_student_ids
  LOOP
    INSERT INTO test_assignments (test_id, student_id, assigned_by)
    VALUES (p_test_id, v_student_id, auth.uid())
    ON CONFLICT (test_id, student_id) DO NOTHING;
    
    v_assigned_count := v_assigned_count + 1;
  END LOOP;

  RETURN json_build_object(
    'success', true,
    'assigned_count', v_assigned_count
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object(
      'success', false,
      'error', SQLERRM
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to approve test attempt
CREATE OR REPLACE FUNCTION approve_test_attempt(
  p_attempt_id UUID
)
RETURNS JSON AS $$
BEGIN
  -- Check if caller is admin
  IF NOT is_admin(auth.uid()) THEN
    RETURN json_build_object(
      'success', false,
      'error', 'Only administrators can approve test attempts'
    );
  END IF;

  -- Update attempt status
  UPDATE test_attempts
  SET 
    approval_status = 'approved',
    approved_by = auth.uid(),
    approved_at = NOW()
  WHERE id = p_attempt_id;

  IF NOT FOUND THEN
    RETURN json_build_object(
      'success', false,
      'error', 'Test attempt not found'
    );
  END IF;

  RETURN json_build_object(
    'success', true,
    'message', 'Test attempt approved successfully'
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object(
      'success', false,
      'error', SQLERRM
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get assigned tests for a student
CREATE OR REPLACE FUNCTION get_student_assigned_tests(p_student_id UUID)
RETURNS TABLE (
  test_id UUID,
  test_title_en TEXT,
  test_title_hi TEXT,
  topic_id UUID,
  duration_minutes INT,
  total_marks INT,
  passing_marks INT,
  assigned_at TIMESTAMPTZ,
  has_attempted BOOLEAN
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    t.id,
    t.title_en,
    t.title_hi,
    t.topic_id,
    t.duration_minutes,
    t.total_marks,
    t.passing_marks,
    ta.assigned_at,
    EXISTS(
      SELECT 1 FROM test_attempts att 
      WHERE att.test_id = t.id 
      AND att.user_id = p_student_id
    ) as has_attempted
  FROM tests t
  INNER JOIN test_assignments ta ON ta.test_id = t.id
  WHERE ta.student_id = p_student_id
  AND t.is_enabled = true
  ORDER BY ta.assigned_at DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;