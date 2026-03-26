-- Add ranking visibility toggle to tests table
ALTER TABLE tests ADD COLUMN IF NOT EXISTS show_rankings BOOLEAN DEFAULT true;

-- Create test_rankings table
CREATE TABLE IF NOT EXISTS test_rankings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  test_id UUID NOT NULL REFERENCES tests(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  attempt_id UUID NOT NULL REFERENCES test_attempts(id) ON DELETE CASCADE,
  rank INTEGER NOT NULL,
  score NUMERIC NOT NULL,
  total_marks NUMERIC NOT NULL,
  time_taken_minutes NUMERIC,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(test_id, user_id)
);

-- Create index for faster ranking queries
CREATE INDEX IF NOT EXISTS idx_test_rankings_test_id ON test_rankings(test_id);
CREATE INDEX IF NOT EXISTS idx_test_rankings_rank ON test_rankings(test_id, rank);

-- Function to calculate and update rankings for a test
CREATE OR REPLACE FUNCTION calculate_test_rankings(p_test_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Delete existing rankings for this test
  DELETE FROM test_rankings WHERE test_id = p_test_id;
  
  -- Insert new rankings based on score (desc) and time (asc)
  INSERT INTO test_rankings (test_id, user_id, attempt_id, rank, score, total_marks, time_taken_minutes)
  SELECT 
    ta.test_id,
    ta.user_id,
    ta.id as attempt_id,
    ROW_NUMBER() OVER (
      ORDER BY ta.score DESC, 
      COALESCE(ta.time_taken_minutes, 999999) ASC
    ) as rank,
    ta.score,
    ta.total_marks,
    ta.time_taken_minutes
  FROM test_attempts ta
  WHERE ta.test_id = p_test_id
    AND ta.submitted_at IS NOT NULL
  ORDER BY rank;
END;
$$;

-- Trigger to auto-update rankings when a test is submitted
CREATE OR REPLACE FUNCTION trigger_update_test_rankings()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Only recalculate if the attempt was just submitted
  IF NEW.submitted_at IS NOT NULL AND (OLD.submitted_at IS NULL OR OLD.submitted_at != NEW.submitted_at) THEN
    PERFORM calculate_test_rankings(NEW.test_id);
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS update_rankings_on_submit ON test_attempts;
CREATE TRIGGER update_rankings_on_submit
  AFTER INSERT OR UPDATE ON test_attempts
  FOR EACH ROW
  EXECUTE FUNCTION trigger_update_test_rankings();

-- RLS Policies for test_rankings
ALTER TABLE test_rankings ENABLE ROW LEVEL SECURITY;

-- Students can view rankings for tests they've attempted
CREATE POLICY "Students can view rankings for attempted tests"
  ON test_rankings FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM test_attempts ta
      WHERE ta.test_id = test_rankings.test_id
        AND ta.user_id = auth.uid()
        AND ta.submitted_at IS NOT NULL
    )
  );

-- Admins can view all rankings
CREATE POLICY "Admins can view all rankings"
  ON test_rankings FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role IN ('admin', 'co-admin')
    )
  );

-- Admins can manage rankings
CREATE POLICY "Admins can manage rankings"
  ON test_rankings FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role IN ('admin', 'co-admin')
    )
  );