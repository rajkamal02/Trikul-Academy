-- Add batch_id to live_video_classes
ALTER TABLE public.live_video_classes 
ADD COLUMN IF NOT EXISTS batch_id UUID REFERENCES public.class_batches(id);

-- Create timetable table
CREATE TABLE IF NOT EXISTS public.timetable (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    teacher_id UUID REFERENCES public.profiles(id) NOT NULL,
    subject_id UUID REFERENCES public.subjects(id) NOT NULL,
    batch_id UUID REFERENCES public.class_batches(id) NOT NULL,
    day_of_week INTEGER NOT NULL, -- 0=Sunday, 1=Monday, etc.
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    repeat_type TEXT DEFAULT 'weekly', -- daily, weekly
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS for timetable
ALTER TABLE public.timetable ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Timetable is viewable by everyone" ON public.timetable
    FOR SELECT USING (true);

CREATE POLICY "Timetable is manageable by admins" ON public.timetable
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'co-admin')
        )
    );

-- Add teacher_id to live_video_classes to track which teacher is live
ALTER TABLE public.live_video_classes
ADD COLUMN IF NOT EXISTS teacher_id UUID REFERENCES public.profiles(id) DEFAULT auth.uid();
