-- Function to delete student and all related data
CREATE OR REPLACE FUNCTION delete_student_cascade(student_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Delete all related data
  DELETE FROM bookmarks WHERE user_id = student_id;
  DELETE FROM progress WHERE user_id = student_id;
  DELETE FROM activity_logs WHERE user_id = student_id;
  DELETE FROM doubts WHERE student_id = student_id;
  DELETE FROM chatbot_messages WHERE user_id = student_id;
  DELETE FROM test_attempts WHERE student_id = student_id;
  DELETE FROM test_answers WHERE student_id = student_id;
  
  -- Delete profile
  DELETE FROM profiles WHERE id = student_id;
  
  -- Delete auth user
  DELETE FROM auth.users WHERE id = student_id;
END;
$$;