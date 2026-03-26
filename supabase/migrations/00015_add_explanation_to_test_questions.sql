-- Add explanation fields to test_questions table
ALTER TABLE test_questions 
ADD COLUMN IF NOT EXISTS explanation_en TEXT,
ADD COLUMN IF NOT EXISTS explanation_hi TEXT;