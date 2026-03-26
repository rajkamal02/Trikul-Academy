-- Create storage bucket for PDFs
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'pdfs',
  'pdfs',
  false,
  52428800, -- 50MB limit
  ARRAY['application/pdf']::text[]
)
ON CONFLICT (id) DO NOTHING;

-- Create storage policies for PDFs bucket
CREATE POLICY "Admins can upload PDFs" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'pdfs' AND
    (EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'co-admin')
    ))
  );

CREATE POLICY "Admins can update PDFs" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'pdfs' AND (EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'co-admin')
  )));

CREATE POLICY "Admins can delete PDFs" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'pdfs' AND (EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'co-admin')
  )));

CREATE POLICY "Authenticated users can view PDFs" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'pdfs');