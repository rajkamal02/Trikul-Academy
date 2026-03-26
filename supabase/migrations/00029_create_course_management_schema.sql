-- Course Management Module Schema

-- Course Categories (SSC, Banking, Railway, NEET, JEE, etc.)
CREATE TABLE IF NOT EXISTS public.course_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  display_order INTEGER DEFAULT 0,
  is_enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Exam Types (Prelims, Mains, Foundation, Full Course, etc.)
CREATE TABLE IF NOT EXISTS public.exam_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  display_order INTEGER DEFAULT 0,
  is_enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Courses Table
CREATE TABLE IF NOT EXISTS public.courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  category_id UUID REFERENCES public.course_categories(id) ON DELETE CASCADE,
  exam_type_id UUID REFERENCES public.exam_types(id) ON DELETE CASCADE,
  thumbnail_url TEXT,
  course_type TEXT NOT NULL CHECK (course_type IN ('free', 'paid')),
  payment_enabled BOOLEAN DEFAULT false,
  original_price NUMERIC(10, 2) DEFAULT 0,
  discount_type TEXT CHECK (discount_type IN ('flat', 'percentage', 'none')),
  discount_value NUMERIC(10, 2) DEFAULT 0,
  final_price NUMERIC(10, 2) DEFAULT 0,
  is_enabled BOOLEAN DEFAULT true,
  total_videos INTEGER DEFAULT 0,
  total_duration INTEGER DEFAULT 0,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Course Videos Table
CREATE TABLE IF NOT EXISTS public.course_videos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID REFERENCES public.courses(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  video_url TEXT NOT NULL,
  thumbnail_url TEXT,
  duration INTEGER DEFAULT 0,
  display_order INTEGER DEFAULT 0,
  is_enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Student Bio-data Table
CREATE TABLE IF NOT EXISTS public.student_biodata (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  course_id UUID REFERENCES public.courses(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  mobile_number TEXT NOT NULL,
  gender TEXT CHECK (gender IN ('male', 'female', 'other')),
  age INTEGER,
  state TEXT,
  discount_code TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, course_id)
);

-- Course Enrollments Table
CREATE TABLE IF NOT EXISTS public.course_enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  course_id UUID REFERENCES public.courses(id) ON DELETE CASCADE,
  enrollment_type TEXT NOT NULL CHECK (enrollment_type IN ('free', 'paid')),
  payment_status TEXT CHECK (payment_status IN ('pending', 'completed', 'failed')),
  amount_paid NUMERIC(10, 2) DEFAULT 0,
  stripe_session_id TEXT,
  stripe_payment_intent_id TEXT,
  enrolled_at TIMESTAMPTZ DEFAULT now(),
  expires_at TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, course_id)
);

-- Course Orders Table
CREATE TABLE IF NOT EXISTS public.course_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  course_id UUID REFERENCES public.courses(id) ON DELETE CASCADE,
  biodata_id UUID REFERENCES public.student_biodata(id),
  order_amount NUMERIC(10, 2) NOT NULL,
  discount_applied NUMERIC(10, 2) DEFAULT 0,
  final_amount NUMERIC(10, 2) NOT NULL,
  currency TEXT DEFAULT 'inr',
  status TEXT NOT NULL CHECK (status IN ('pending', 'completed', 'cancelled', 'refunded')),
  stripe_session_id TEXT UNIQUE,
  stripe_payment_intent_id TEXT,
  customer_email TEXT,
  customer_name TEXT,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Video Progress Tracking
CREATE TABLE IF NOT EXISTS public.course_video_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  course_id UUID REFERENCES public.courses(id) ON DELETE CASCADE,
  video_id UUID REFERENCES public.course_videos(id) ON DELETE CASCADE,
  progress_seconds INTEGER DEFAULT 0,
  completed BOOLEAN DEFAULT false,
  last_watched_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, video_id)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_courses_category ON public.courses(category_id);
CREATE INDEX IF NOT EXISTS idx_courses_exam_type ON public.courses(exam_type_id);
CREATE INDEX IF NOT EXISTS idx_courses_type ON public.courses(course_type);
CREATE INDEX IF NOT EXISTS idx_course_videos_course ON public.course_videos(course_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_user ON public.course_enrollments(user_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_course ON public.course_enrollments(course_id);
CREATE INDEX IF NOT EXISTS idx_orders_user ON public.course_orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.course_orders(status);
CREATE INDEX IF NOT EXISTS idx_biodata_user ON public.student_biodata(user_id);
CREATE INDEX IF NOT EXISTS idx_video_progress_user ON public.course_video_progress(user_id);

-- Create storage bucket for course media
INSERT INTO storage.buckets (id, name, public)
VALUES ('course_media', 'course_media', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for course media
CREATE POLICY "Anyone can view course media"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'course_media');

CREATE POLICY "Admins can upload course media"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'course_media' AND
    (
      EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = auth.uid()
        AND profiles.role IN ('admin', 'co-admin')
      )
    )
  );

CREATE POLICY "Admins can update course media"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'course_media' AND
    (
      EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = auth.uid()
        AND profiles.role IN ('admin', 'co-admin')
      )
    )
  );

CREATE POLICY "Admins can delete course media"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'course_media' AND
    (
      EXISTS (
        SELECT 1 FROM profiles
        WHERE profiles.id = auth.uid()
        AND profiles.role IN ('admin', 'co-admin')
      )
    )
  );

-- Enable RLS on all tables
ALTER TABLE public.course_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exam_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_biodata ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_video_progress ENABLE ROW LEVEL SECURITY;

-- RLS Policies for course_categories
CREATE POLICY "Anyone can view enabled categories"
  ON public.course_categories FOR SELECT
  USING (is_enabled = true OR EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'co-admin')
  ));

CREATE POLICY "Admins can manage categories"
  ON public.course_categories FOR ALL
  USING (EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'co-admin')
  ));

-- RLS Policies for exam_types
CREATE POLICY "Anyone can view enabled exam types"
  ON public.exam_types FOR SELECT
  USING (is_enabled = true OR EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'co-admin')
  ));

CREATE POLICY "Admins can manage exam types"
  ON public.exam_types FOR ALL
  USING (EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'co-admin')
  ));

-- RLS Policies for courses
CREATE POLICY "Anyone can view enabled courses"
  ON public.courses FOR SELECT
  USING (is_enabled = true OR EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'co-admin')
  ));

CREATE POLICY "Admins can manage courses"
  ON public.courses FOR ALL
  USING (EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'co-admin')
  ));

-- RLS Policies for course_videos
CREATE POLICY "Enrolled users can view videos"
  ON public.course_videos FOR SELECT
  USING (
    is_enabled = true AND (
      EXISTS (
        SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'co-admin')
      ) OR
      EXISTS (
        SELECT 1 FROM course_enrollments
        WHERE course_enrollments.user_id = auth.uid()
        AND course_enrollments.course_id = course_videos.course_id
        AND course_enrollments.is_active = true
      )
    )
  );

CREATE POLICY "Admins can manage videos"
  ON public.course_videos FOR ALL
  USING (EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'co-admin')
  ));

-- RLS Policies for student_biodata
CREATE POLICY "Users can view own biodata"
  ON public.student_biodata FOR SELECT
  USING (user_id = auth.uid() OR EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'co-admin')
  ));

CREATE POLICY "Users can insert own biodata"
  ON public.student_biodata FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own biodata"
  ON public.student_biodata FOR UPDATE
  USING (user_id = auth.uid());

CREATE POLICY "Admins can view all biodata"
  ON public.student_biodata FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'co-admin')
  ));

-- RLS Policies for course_enrollments
CREATE POLICY "Users can view own enrollments"
  ON public.course_enrollments FOR SELECT
  USING (user_id = auth.uid() OR EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'co-admin')
  ));

CREATE POLICY "Service role can manage enrollments"
  ON public.course_enrollments FOR ALL
  USING (auth.jwt()->>'role' = 'service_role');

-- RLS Policies for course_orders
CREATE POLICY "Users can view own orders"
  ON public.course_orders FOR SELECT
  USING (user_id = auth.uid() OR EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'co-admin')
  ));

CREATE POLICY "Service role can manage orders"
  ON public.course_orders FOR ALL
  USING (auth.jwt()->>'role' = 'service_role');

-- RLS Policies for course_video_progress
CREATE POLICY "Users can view own progress"
  ON public.course_video_progress FOR SELECT
  USING (user_id = auth.uid() OR EXISTS (
    SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'co-admin')
  ));

CREATE POLICY "Users can manage own progress"
  ON public.course_video_progress FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own progress"
  ON public.course_video_progress FOR UPDATE
  USING (user_id = auth.uid());

-- Helper function to check enrollment
CREATE OR REPLACE FUNCTION public.is_enrolled_in_course(p_user_id UUID, p_course_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM course_enrollments
    WHERE user_id = p_user_id
    AND course_id = p_course_id
    AND is_active = true
  );
END;
$$;

-- Helper function to get course revenue
CREATE OR REPLACE FUNCTION public.get_course_revenue(p_course_id UUID)
RETURNS NUMERIC
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  total_revenue NUMERIC;
BEGIN
  SELECT COALESCE(SUM(final_amount), 0)
  INTO total_revenue
  FROM course_orders
  WHERE course_id = p_course_id
  AND status = 'completed';
  
  RETURN total_revenue;
END;
$$;

-- Helper function to get total revenue
CREATE OR REPLACE FUNCTION public.get_total_course_revenue()
RETURNS NUMERIC
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  total_revenue NUMERIC;
BEGIN
  SELECT COALESCE(SUM(final_amount), 0)
  INTO total_revenue
  FROM course_orders
  WHERE status = 'completed';
  
  RETURN total_revenue;
END;
$$;

-- Trigger to update course total_videos count
CREATE OR REPLACE FUNCTION update_course_video_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE courses
    SET total_videos = total_videos + 1,
        total_duration = total_duration + COALESCE(NEW.duration, 0),
        updated_at = now()
    WHERE id = NEW.course_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE courses
    SET total_videos = GREATEST(total_videos - 1, 0),
        total_duration = GREATEST(total_duration - COALESCE(OLD.duration, 0), 0),
        updated_at = now()
    WHERE id = OLD.course_id;
  ELSIF TG_OP = 'UPDATE' THEN
    UPDATE courses
    SET total_duration = total_duration - COALESCE(OLD.duration, 0) + COALESCE(NEW.duration, 0),
        updated_at = now()
    WHERE id = NEW.course_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_course_video_count
AFTER INSERT OR DELETE OR UPDATE OF duration ON course_videos
FOR EACH ROW
EXECUTE FUNCTION update_course_video_count();

-- Insert sample data
INSERT INTO public.course_categories (name, description, display_order) VALUES
  ('SSC', 'Staff Selection Commission Exams', 1),
  ('Banking', 'Banking Sector Exams', 2),
  ('Railway', 'Railway Recruitment Exams', 3),
  ('NEET', 'National Eligibility cum Entrance Test', 4),
  ('JEE', 'Joint Entrance Examination', 5)
ON CONFLICT (name) DO NOTHING;

INSERT INTO public.exam_types (name, description, display_order) VALUES
  ('Prelims', 'Preliminary Examination', 1),
  ('Mains', 'Main Examination', 2),
  ('Foundation', 'Foundation Course', 3),
  ('Full Course', 'Complete Course Package', 4),
  ('Crash Course', 'Intensive Short Duration Course', 5)
ON CONFLICT (name) DO NOTHING;