-- Update handle_new_user function to properly handle role from metadata
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  user_count int;
  extracted_username text;
  user_role public.user_role;
BEGIN
  SELECT COUNT(*) INTO user_count FROM profiles;
  
  -- Extract username from email (format: username@miaoda.com or student_xxx@temp.miaoda.com)
  extracted_username := split_part(NEW.email, '@', 1);
  
  -- Check if role is specified in user metadata
  IF NEW.raw_user_meta_data->>'role' IS NOT NULL THEN
    user_role := (NEW.raw_user_meta_data->>'role')::public.user_role;
  -- Check if username is specified in metadata (for students)
  ELSIF NEW.raw_user_meta_data->>'username' IS NOT NULL THEN
    extracted_username := NEW.raw_user_meta_data->>'username';
    user_role := 'student'::public.user_role;
  -- First user becomes admin
  ELSIF user_count = 0 THEN
    user_role := 'admin'::public.user_role;
  -- Default to student
  ELSE
    user_role := 'student'::public.user_role;
  END IF;
  
  INSERT INTO public.profiles (id, username, email, role)
  VALUES (
    NEW.id,
    extracted_username,
    NEW.email,
    user_role
  );
  
  RETURN NEW;
END;
$$;