-- Update the is_admin function to include co-admin
CREATE OR REPLACE FUNCTION is_admin(uid uuid)
RETURNS boolean LANGUAGE sql SECURITY DEFINER AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles p
    WHERE p.id = uid AND p.role IN ('admin'::user_role, 'co-admin'::user_role)
  );
$$;

-- Create function to check if user is full admin (not co-admin)
CREATE OR REPLACE FUNCTION is_full_admin(uid uuid)
RETURNS boolean LANGUAGE sql SECURITY DEFINER AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles p
    WHERE p.id = uid AND p.role = 'admin'::user_role
  );
$$;

-- Drop existing policy if exists
DROP POLICY IF EXISTS "Only full admin can create co-admin accounts" ON profiles;

-- Add policy for co-admin creation (only full admin can create co-admin)
CREATE POLICY "Only full admin can create co-admin accounts" ON profiles
  FOR INSERT TO authenticated 
  WITH CHECK (
    (role = 'co-admin'::user_role AND is_full_admin(auth.uid()))
    OR (role = 'student'::user_role)
    OR (role = 'admin'::user_role AND NOT EXISTS (SELECT 1 FROM profiles))
  );