-- Add bilingual columns to tests table
ALTER TABLE tests ADD COLUMN IF NOT EXISTS title_en text;
ALTER TABLE tests ADD COLUMN IF NOT EXISTS title_hi text;
ALTER TABLE tests ADD COLUMN IF NOT EXISTS description_en text;
ALTER TABLE tests ADD COLUMN IF NOT EXISTS description_hi text;

-- Add bilingual columns to test_questions table
ALTER TABLE test_questions ADD COLUMN IF NOT EXISTS question_text_en text;
ALTER TABLE test_questions ADD COLUMN IF NOT EXISTS question_text_hi text;
ALTER TABLE test_questions ADD COLUMN IF NOT EXISTS question_image_url text;
ALTER TABLE test_questions ADD COLUMN IF NOT EXISTS option_a_en text;
ALTER TABLE test_questions ADD COLUMN IF NOT EXISTS option_a_hi text;
ALTER TABLE test_questions ADD COLUMN IF NOT EXISTS option_b_en text;
ALTER TABLE test_questions ADD COLUMN IF NOT EXISTS option_b_hi text;
ALTER TABLE test_questions ADD COLUMN IF NOT EXISTS option_c_en text;
ALTER TABLE test_questions ADD COLUMN IF NOT EXISTS option_c_hi text;
ALTER TABLE test_questions ADD COLUMN IF NOT EXISTS option_d_en text;
ALTER TABLE test_questions ADD COLUMN IF NOT EXISTS option_d_hi text;

-- Add language column to test_attempts
ALTER TABLE test_attempts ADD COLUMN IF NOT EXISTS language char(2) DEFAULT 'en';
ALTER TABLE test_attempts ADD COLUMN IF NOT EXISTS correct_answers integer DEFAULT 0;
ALTER TABLE test_attempts ADD COLUMN IF NOT EXISTS wrong_answers integer DEFAULT 0;
ALTER TABLE test_attempts ADD COLUMN IF NOT EXISTS skipped_questions integer DEFAULT 0;
ALTER TABLE test_attempts ADD COLUMN IF NOT EXISTS total_questions integer DEFAULT 0;

-- Add selected_answer column to test_answers if not exists
ALTER TABLE test_answers ADD COLUMN IF NOT EXISTS selected_answer char(1);
ALTER TABLE test_answers ADD COLUMN IF NOT EXISTS is_correct boolean DEFAULT false;