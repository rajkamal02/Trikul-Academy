-- Create student_sessions table
CREATE TABLE IF NOT EXISTS public.student_sessions (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
    last_active_at timestamptz DEFAULT now(),
    ip_address text,
    user_agent text,
    metadata jsonb DEFAULT '{}'::jsonb,
    created_at timestamptz DEFAULT now()
);

-- Create pdf_access_logs table
CREATE TABLE IF NOT EXISTS public.pdf_access_logs (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
    pdf_id uuid REFERENCES public.pdfs(id) ON DELETE CASCADE,
    access_at timestamptz DEFAULT now(),
    ip_address text,
    user_agent text,
    created_at timestamptz DEFAULT now()
);

-- Create pricing_courses table
CREATE TABLE IF NOT EXISTS public.pricing_courses (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    course_id uuid REFERENCES public.courses(id) ON DELETE CASCADE UNIQUE,
    amount numeric NOT NULL DEFAULT 0,
    currency text DEFAULT 'INR',
    discount_amount numeric DEFAULT 0,
    valid_days integer DEFAULT 365,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- Create course_access_accounts table
CREATE TABLE IF NOT EXISTS public.course_access_accounts (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    username text,
    password_hash text,
    expires_at timestamptz,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- Create test_results table (as per doc spec)
CREATE TABLE IF NOT EXISTS public.test_results (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    test_id uuid REFERENCES public.tests(id) ON DELETE CASCADE,
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
    attempt_id uuid REFERENCES public.test_attempts(id) ON DELETE CASCADE UNIQUE,
    final_score numeric,
    status text DEFAULT 'submitted',
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- Enable RLS for new tables
ALTER TABLE public.student_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pdf_access_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pricing_courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_access_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.test_results ENABLE ROW LEVEL SECURITY;

-- Basic policies
DO $$
BEGIN
    -- student_sessions
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admins can manage student sessions') THEN
        CREATE POLICY "Admins can manage student sessions" ON public.student_sessions FOR ALL TO authenticated USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Users can see their own sessions') THEN
        CREATE POLICY "Users can see their own sessions" ON public.student_sessions FOR SELECT TO authenticated USING (user_id = auth.uid());
    END IF;

    -- pdf_access_logs
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admins can view pdf access logs') THEN
        CREATE POLICY "Admins can view pdf access logs" ON public.pdf_access_logs FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));
    END IF;

    -- pricing_courses
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Anyone can view course pricing') THEN
        CREATE POLICY "Anyone can view course pricing" ON public.pricing_courses FOR SELECT TO authenticated USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admins can manage course pricing') THEN
        CREATE POLICY "Admins can manage course pricing" ON public.pricing_courses FOR ALL TO authenticated USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));
    END IF;

    -- course_access_accounts
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admins can manage course access accounts') THEN
        CREATE POLICY "Admins can manage course access accounts" ON public.course_access_accounts FOR ALL TO authenticated USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));
    END IF;

    -- test_results
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admins can manage test results') THEN
        CREATE POLICY "Admins can manage test results" ON public.test_results FOR ALL TO authenticated USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Users can see their own test results') THEN
        CREATE POLICY "Users can see their own test results" ON public.test_results FOR SELECT TO authenticated USING (user_id = auth.uid());
    END IF;
END
$$;
