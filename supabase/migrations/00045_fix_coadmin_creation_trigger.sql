-- Fix handle_new_user trigger to handle conflicts gracefully
-- This prevents "Database error creating new user" when both on_created and on_confirmed triggers fire
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  user_count int;
BEGIN
  SELECT COUNT(*) INTO user_count FROM public.profiles;
  
  INSERT INTO public.profiles (id, username, email, phone, role, state, city, dob, address, profile_completed)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', NEW.email),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'phone', NEW.phone),
    COALESCE(
      (NEW.raw_user_meta_data->>'role')::public.user_role, 
      CASE WHEN user_count = 0 THEN 'admin'::public.user_role ELSE 'student'::public.user_role END
    ),
    NEW.raw_user_meta_data->>'state',
    NEW.raw_user_meta_data->>'city',
    (NEW.raw_user_meta_data->>'dob')::DATE,
    NEW.raw_user_meta_data->>'address',
    CASE WHEN (
      NEW.raw_user_meta_data->>'state' IS NOT NULL AND 
      NEW.raw_user_meta_data->>'city' IS NOT NULL AND 
      NEW.raw_user_meta_data->>'dob' IS NOT NULL AND
      NEW.raw_user_meta_data->>'address' IS NOT NULL
    ) THEN true ELSE false END
  )
  ON CONFLICT (id) DO UPDATE SET
    username = EXCLUDED.username,
    role = EXCLUDED.role,
    phone = COALESCE(EXCLUDED.phone, profiles.phone),
    updated_at = NOW();
    
  RETURN NEW;
END;
$$;

-- Drop redundant trigger that causes double insertion attempts
DROP TRIGGER IF EXISTS on_auth_user_confirmed ON auth.users;

-- Ensure on_auth_user_created exists
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
