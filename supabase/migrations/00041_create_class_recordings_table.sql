CREATE TABLE IF NOT EXISTS public.class_recordings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id UUID NOT NULL REFERENCES public.live_video_classes(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  video_url TEXT NOT NULL,
  duration INTEGER, -- in seconds
  thumbnail_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.class_recordings ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Allow read for all authenticated users" 
ON public.class_recordings FOR SELECT 
TO authenticated 
USING (true);

CREATE POLICY "Allow insert for admin/co-admin" 
ON public.class_recordings FOR INSERT 
TO authenticated 
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND (role = 'admin' OR role = 'co-admin')
  )
);
