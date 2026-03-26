-- Insert sample subjects
INSERT INTO public.subjects (title, description, is_enabled, display_order) VALUES
('Mathematics', 'गणित के मूलभूत और उन्नत विषय', true, 1),
('Science', 'विज्ञान - भौतिकी, रसायन और जीव विज्ञान', true, 2),
('English', 'अंग्रेजी व्याकरण और साहित्य', true, 3);

-- Insert sample chapters for Mathematics
INSERT INTO public.chapters (subject_id, title, description, is_enabled, display_order)
SELECT id, 'Algebra', 'बीजगणित के मूल सिद्धांत', true, 1
FROM public.subjects WHERE title = 'Mathematics';

INSERT INTO public.chapters (subject_id, title, description, is_enabled, display_order)
SELECT id, 'Geometry', 'ज्यामिति और आकृतियाँ', true, 2
FROM public.subjects WHERE title = 'Mathematics';

-- Insert sample chapters for Science
INSERT INTO public.chapters (subject_id, title, description, is_enabled, display_order)
SELECT id, 'Physics', 'भौतिकी के नियम', true, 1
FROM public.subjects WHERE title = 'Science';

-- Insert sample topics for Algebra
INSERT INTO public.topics (chapter_id, title, description, is_enabled, display_order)
SELECT id, 'Linear Equations', 'रैखिक समीकरण हल करना', true, 1
FROM public.chapters WHERE title = 'Algebra';

INSERT INTO public.topics (chapter_id, title, description, is_enabled, display_order)
SELECT id, 'Quadratic Equations', 'द्विघात समीकरण', true, 2
FROM public.chapters WHERE title = 'Algebra';

-- Insert sample topics for Geometry
INSERT INTO public.topics (chapter_id, title, description, is_enabled, display_order)
SELECT id, 'Triangles', 'त्रिभुज के गुण', true, 1
FROM public.chapters WHERE title = 'Geometry';

-- Insert sample topics for Physics
INSERT INTO public.topics (chapter_id, title, description, is_enabled, display_order)
SELECT id, 'Motion', 'गति के नियम', true, 1
FROM public.chapters WHERE title = 'Physics';

-- Insert sample videos
INSERT INTO public.videos (topic_id, title, youtube_url, description, is_enabled, display_order)
SELECT id, 'Introduction to Linear Equations', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'रैखिक समीकरण का परिचय', true, 1
FROM public.topics WHERE title = 'Linear Equations';

INSERT INTO public.videos (topic_id, title, youtube_url, description, is_enabled, display_order)
SELECT id, 'Understanding Triangles', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'त्रिभुज को समझना', true, 1
FROM public.topics WHERE title = 'Triangles';

INSERT INTO public.videos (topic_id, title, youtube_url, description, is_enabled, display_order)
SELECT id, 'Laws of Motion', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'गति के नियम', true, 1
FROM public.topics WHERE title = 'Motion';

-- Insert sample PDFs
INSERT INTO public.pdfs (topic_id, title, file_url, description, is_enabled, display_order)
SELECT id, 'Linear Equations Practice Sheet', 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', 'अभ्यास पत्र', true, 1
FROM public.topics WHERE title = 'Linear Equations';

INSERT INTO public.pdfs (topic_id, title, file_url, description, is_enabled, display_order)
SELECT id, 'Triangle Properties Notes', 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf', 'नोट्स', true, 1
FROM public.topics WHERE title = 'Triangles';