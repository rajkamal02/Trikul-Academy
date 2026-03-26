-- Create doubts table for student questions
CREATE TABLE IF NOT EXISTS public.doubts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_name TEXT NOT NULL,
  student_session_id TEXT,
  subject TEXT,
  topic_id UUID REFERENCES public.topics(id) ON DELETE SET NULL,
  doubt_text TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'answered', 'closed')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  answered_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  answer_text TEXT,
  answered_at TIMESTAMPTZ
);

-- Create index for faster queries
CREATE INDEX idx_doubts_status ON public.doubts(status);
CREATE INDEX idx_doubts_created_at ON public.doubts(created_at DESC);
CREATE INDEX idx_doubts_topic ON public.doubts(topic_id);

-- RLS Policies for doubts
ALTER TABLE public.doubts ENABLE ROW LEVEL SECURITY;

-- Anyone can insert doubts (students don't need login)
CREATE POLICY "Anyone can submit doubts" ON public.doubts
  FOR INSERT TO anon, authenticated
  WITH CHECK (true);

-- Admins can view all doubts
CREATE POLICY "Admins can view all doubts" ON public.doubts
  FOR SELECT TO authenticated
  USING (is_admin(auth.uid()));

-- Admins can update doubts (answer them)
CREATE POLICY "Admins can update doubts" ON public.doubts
  FOR UPDATE TO authenticated
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

-- Admins can delete doubts
CREATE POLICY "Admins can delete doubts" ON public.doubts
  FOR DELETE TO authenticated
  USING (is_admin(auth.uid()));