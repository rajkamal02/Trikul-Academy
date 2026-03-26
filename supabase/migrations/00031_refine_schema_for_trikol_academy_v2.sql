-- Add bilingual columns to content tables
ALTER TABLE subjects ADD COLUMN IF NOT EXISTS title_hi TEXT;
ALTER TABLE subjects ADD COLUMN IF NOT EXISTS title_en TEXT;

ALTER TABLE chapters ADD COLUMN IF NOT EXISTS title_hi TEXT;
ALTER TABLE chapters ADD COLUMN IF NOT EXISTS title_en TEXT;

ALTER TABLE topics ADD COLUMN IF NOT EXISTS title_hi TEXT;
ALTER TABLE topics ADD COLUMN IF NOT EXISTS title_en TEXT;

ALTER TABLE videos ADD COLUMN IF NOT EXISTS title_hi TEXT;
ALTER TABLE videos ADD COLUMN IF NOT EXISTS title_en TEXT;

ALTER TABLE pdfs ADD COLUMN IF NOT EXISTS title_hi TEXT;
ALTER TABLE pdfs ADD COLUMN IF NOT EXISTS title_en TEXT;

-- Ensure profiles and handle_new_user trigger follow auth requirements
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  user_count int;
BEGIN
  SELECT COUNT(*) INTO user_count FROM profiles;
  -- Insert a profile synced with fields collected at signup.
  INSERT INTO public.profiles (id, username, email, phone, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', NEW.email),
    NEW.email,
    NEW.phone,
    CASE WHEN user_count = 0 THEN 'admin'::public.user_role ELSE 'student'::public.user_role END
  );
  RETURN NEW;
END;
$$;

-- Note: The instructions say "Run only when confirmed_at goes from NULL -> NOT NULL."
-- But the user's requirement mentions email/password and optional OTP.
-- Let's use the standard Miaoda trigger logic for auth sync.
DROP TRIGGER IF EXISTS on_auth_user_confirmed ON auth.users;
CREATE TRIGGER on_auth_user_confirmed
  AFTER UPDATE ON auth.users
  FOR EACH ROW
  WHEN (OLD.confirmed_at IS NULL AND NEW.confirmed_at IS NOT NULL)
  EXECUTE FUNCTION handle_new_user();

-- Helper function is_admin
CREATE OR REPLACE FUNCTION public.is_admin(uid uuid)
RETURNS boolean LANGUAGE sql SECURITY DEFINER AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles p
    WHERE p.id = uid AND (p.role = 'admin'::user_role OR p.role = 'co-admin'::user_role)
  );
$$;

-- Add RLS for content (Public READ, Admin WRITE)
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE pdfs ENABLE ROW LEVEL SECURITY;
ALTER TABLE motivational_content ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read subjects" ON subjects;
CREATE POLICY "Allow public read subjects" ON subjects FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "Allow admin manage subjects" ON subjects;
CREATE POLICY "Allow admin manage subjects" ON subjects FOR ALL TO authenticated USING (is_admin(auth.uid()));

DROP POLICY IF EXISTS "Allow public read chapters" ON chapters;
CREATE POLICY "Allow public read chapters" ON chapters FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "Allow admin manage chapters" ON chapters;
CREATE POLICY "Allow admin manage chapters" ON chapters FOR ALL TO authenticated USING (is_admin(auth.uid()));

DROP POLICY IF EXISTS "Allow public read topics" ON topics;
CREATE POLICY "Allow public read topics" ON topics FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "Allow admin manage topics" ON topics;
CREATE POLICY "Allow admin manage topics" ON topics FOR ALL TO authenticated USING (is_admin(auth.uid()));

DROP POLICY IF EXISTS "Allow public read videos" ON videos;
CREATE POLICY "Allow public read videos" ON videos FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "Allow admin manage videos" ON videos;
CREATE POLICY "Allow admin manage videos" ON videos FOR ALL TO authenticated USING (is_admin(auth.uid()));

DROP POLICY IF EXISTS "Allow public read pdfs" ON pdfs;
CREATE POLICY "Allow public read pdfs" ON pdfs FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "Allow admin manage pdfs" ON pdfs;
CREATE POLICY "Allow admin manage pdfs" ON pdfs FOR ALL TO authenticated USING (is_admin(auth.uid()));

DROP POLICY IF EXISTS "Allow public read motivational" ON motivational_content;
CREATE POLICY "Allow public read motivational" ON motivational_content FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "Allow admin manage motivational" ON motivational_content;
CREATE POLICY "Allow admin manage motivational" ON motivational_content FOR ALL TO authenticated USING (is_admin(auth.uid()));

-- Activity logs
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow admin read activity logs" ON activity_logs;
CREATE POLICY "Allow admin read activity logs" ON activity_logs FOR SELECT TO authenticated USING (is_admin(auth.uid()));
DROP POLICY IF EXISTS "Allow authenticated insert activity logs" ON activity_logs;
CREATE POLICY "Allow authenticated insert activity logs" ON activity_logs FOR INSERT TO authenticated WITH CHECK (true);

-- Profiles policies
DROP POLICY IF EXISTS "Admins have full access to profiles" ON profiles;
CREATE POLICY "Admins have full access to profiles" ON profiles
  FOR ALL TO authenticated USING (is_admin(auth.uid()));

DROP POLICY IF EXISTS "Users can view their own profile" ON profiles;
CREATE POLICY "Users can view their own profile" ON profiles
  FOR SELECT TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update their own profile" ON profiles;
CREATE POLICY "Users can update their own profile" ON profiles
  FOR UPDATE TO authenticated USING (auth.uid() = id)
  WITH CHECK (role IS NOT DISTINCT FROM (SELECT role FROM profiles WHERE id = auth.uid()));

-- Storage Buckets
-- Buckets: study_materials_images, study_materials_pdfs
INSERT INTO storage.buckets (id, name, public) VALUES ('study_materials_images', 'study_materials_images', true) ON CONFLICT DO NOTHING;
INSERT INTO storage.buckets (id, name, public) VALUES ('study_materials_pdfs', 'study_materials_pdfs', false) ON CONFLICT DO NOTHING;

-- Storage policies
DROP POLICY IF EXISTS "Public read images" ON storage.objects;
CREATE POLICY "Public read images" ON storage.objects FOR SELECT USING (bucket_id = 'study_materials_images');
DROP POLICY IF EXISTS "Admin manage images" ON storage.objects;
CREATE POLICY "Admin manage images" ON storage.objects FOR ALL TO authenticated USING (bucket_id = 'study_materials_images' AND is_admin(auth.uid()));

DROP POLICY IF EXISTS "Authenticated read pdfs" ON storage.objects;
CREATE POLICY "Authenticated read pdfs" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'study_materials_pdfs');
DROP POLICY IF EXISTS "Admin manage pdfs" ON storage.objects;
CREATE POLICY "Admin manage pdfs" ON storage.objects FOR ALL TO authenticated USING (bucket_id = 'study_materials_pdfs' AND is_admin(auth.uid()));
