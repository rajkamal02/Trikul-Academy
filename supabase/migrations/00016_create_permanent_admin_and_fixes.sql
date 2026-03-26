-- ============================================
-- MODULE 0: CREATE PERMANENT ADMIN ACCOUNT
-- ============================================

-- First, check if avisekh_sir already exists and delete if present
DO $$
DECLARE
  v_user_id UUID;
BEGIN
  -- Find user by username
  SELECT id INTO v_user_id FROM profiles WHERE username = 'avisekh_sir';
  
  IF v_user_id IS NOT NULL THEN
    -- Delete from auth.users (will cascade to profiles)
    DELETE FROM auth.users WHERE id = v_user_id;
  END IF;
END $$;

-- Create the permanent admin user in auth.users
DO $$
DECLARE
  v_user_id UUID;
  v_encrypted_password TEXT;
BEGIN
  -- Generate a fixed UUID for the permanent admin
  v_user_id := 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'::UUID;
  
  -- Hash the password (trikulavi@2026)
  v_encrypted_password := crypt('trikulavi@2026', gen_salt('bf'));
  
  -- Insert into auth.users
  INSERT INTO auth.users (
    id,
    instance_id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    created_at,
    updated_at,
    confirmation_token,
    recovery_token,
    email_change_token_new,
    email_change
  ) VALUES (
    v_user_id,
    '00000000-0000-0000-0000-000000000000',
    'authenticated',
    'authenticated',
    'avisekh_sir@miaoda.com',
    v_encrypted_password,
    NOW(),
    NOW(),
    NOW(),
    '',
    '',
    '',
    ''
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    encrypted_password = EXCLUDED.encrypted_password,
    updated_at = NOW();
  
  -- Insert into profiles
  INSERT INTO profiles (
    id,
    username,
    email,
    role,
    created_at,
    updated_at
  ) VALUES (
    v_user_id,
    'avisekh_sir',
    'avisekh_sir@miaoda.com',
    'admin',
    NOW(),
    NOW()
  )
  ON CONFLICT (id) DO UPDATE SET
    username = EXCLUDED.username,
    email = EXCLUDED.email,
    role = 'admin',
    updated_at = NOW();
END $$;

-- ============================================
-- PROTECT PERMANENT ADMIN FROM DELETION
-- ============================================

-- Create function to prevent deletion of permanent admin
CREATE OR REPLACE FUNCTION prevent_permanent_admin_deletion()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.username = 'avisekh_sir' THEN
    RAISE EXCEPTION 'Cannot delete permanent admin account (avisekh_sir)';
  END IF;
  RETURN OLD;
END;
$$ LANGUAGE plpgsql;

-- Drop trigger if exists
DROP TRIGGER IF EXISTS protect_permanent_admin ON profiles;

-- Create trigger to protect permanent admin
CREATE TRIGGER protect_permanent_admin
  BEFORE DELETE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION prevent_permanent_admin_deletion();

-- ============================================
-- FIX CO-ADMIN DELETE FUNCTION
-- ============================================

-- Drop existing function
DROP FUNCTION IF EXISTS delete_coadmin(UUID);

-- Create improved delete co-admin function
CREATE OR REPLACE FUNCTION delete_coadmin(coadmin_id UUID)
RETURNS JSON AS $$
DECLARE
  v_username TEXT;
  v_role user_role;
  v_result JSON;
BEGIN
  -- Check if caller is full admin
  IF NOT is_full_admin(auth.uid()) THEN
    RETURN json_build_object(
      'success', false,
      'error', 'Only full administrators can delete co-admin accounts'
    );
  END IF;
  
  -- Get co-admin details
  SELECT username, role INTO v_username, v_role
  FROM profiles
  WHERE id = coadmin_id;
  
  -- Check if user exists
  IF v_username IS NULL THEN
    RETURN json_build_object(
      'success', false,
      'error', 'User not found'
    );
  END IF;
  
  -- Check if trying to delete permanent admin
  IF v_username = 'avisekh_sir' THEN
    RETURN json_build_object(
      'success', false,
      'error', 'Cannot delete permanent admin account'
    );
  END IF;
  
  -- Check if user is co-admin
  IF v_role != 'co-admin' THEN
    RETURN json_build_object(
      'success', false,
      'error', 'Can only delete co-admin accounts'
    );
  END IF;
  
  -- Delete from auth.users (will cascade to profiles)
  DELETE FROM auth.users WHERE id = coadmin_id;
  
  RETURN json_build_object(
    'success', true,
    'message', 'Co-admin deleted successfully'
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN json_build_object(
      'success', false,
      'error', SQLERRM
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;