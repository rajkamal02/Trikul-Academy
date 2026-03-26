-- Function to delete co-admin and all related data
CREATE OR REPLACE FUNCTION delete_coadmin_cascade(coadmin_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Delete co-admin permissions
  DELETE FROM coadmin_permissions WHERE co_admin_id = coadmin_id;
  
  -- Delete profile
  DELETE FROM profiles WHERE id = coadmin_id;
  
  -- Delete auth user
  DELETE FROM auth.users WHERE id = coadmin_id;
END;
$$;