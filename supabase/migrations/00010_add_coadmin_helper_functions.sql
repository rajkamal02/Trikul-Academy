-- Helper function to update profile phone
CREATE OR REPLACE FUNCTION update_profile_phone(user_id uuid, new_phone text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE profiles
  SET phone = new_phone
  WHERE id = user_id;
END;
$$;

-- Helper function to create co-admin permissions
CREATE OR REPLACE FUNCTION create_coadmin_permissions(
  coadmin_id uuid,
  perms jsonb
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO co_admin_permissions (
    co_admin_id,
    can_manage_subjects,
    can_manage_chapters,
    can_manage_topics,
    can_manage_videos,
    can_manage_pdfs,
    can_manage_tests,
    can_view_users,
    can_view_doubts,
    can_answer_doubts
  ) VALUES (
    coadmin_id,
    COALESCE((perms->>'can_manage_subjects')::boolean, false),
    COALESCE((perms->>'can_manage_chapters')::boolean, false),
    COALESCE((perms->>'can_manage_topics')::boolean, false),
    COALESCE((perms->>'can_manage_videos')::boolean, false),
    COALESCE((perms->>'can_manage_pdfs')::boolean, false),
    COALESCE((perms->>'can_manage_tests')::boolean, false),
    COALESCE((perms->>'can_view_users')::boolean, false),
    COALESCE((perms->>'can_view_doubts')::boolean, false),
    COALESCE((perms->>'can_answer_doubts')::boolean, false)
  );
END;
$$;