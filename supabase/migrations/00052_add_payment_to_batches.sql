-- Add payment columns to class_batches
ALTER TABLE public.class_batches 
ADD COLUMN IF NOT EXISTS is_paid BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS price NUMERIC(10,2) DEFAULT 0;

-- Create batch payments table to track student payments for batches
CREATE TABLE IF NOT EXISTS public.batch_payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    batch_id UUID REFERENCES public.class_batches(id) ON DELETE CASCADE,
    student_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    amount_paid NUMERIC(10,2) NOT NULL,
    payment_id TEXT,
    paid_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(batch_id, student_id)
);

-- Enable RLS for batch_payments
ALTER TABLE public.batch_payments ENABLE ROW LEVEL SECURITY;

-- Policies for batch_payments
CREATE POLICY "Students can view their own batch payments"
    ON public.batch_payments FOR SELECT
    USING (auth.uid() = student_id OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'co-admin')));

CREATE POLICY "Admins can manage batch payments"
    ON public.batch_payments FOR ALL
    USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'co-admin')));
