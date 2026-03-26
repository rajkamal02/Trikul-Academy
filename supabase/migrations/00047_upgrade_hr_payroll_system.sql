-- 1. Extend hr_employees with salary structure and bank details
ALTER TABLE hr_employees 
ADD COLUMN IF NOT EXISTS salary_type TEXT CHECK (salary_type IN ('fixed', 'per_class', 'hourly')) DEFAULT 'fixed',
ADD COLUMN IF NOT EXISTS hra NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS allowances NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS bank_name TEXT,
ADD COLUMN IF NOT EXISTS account_number TEXT,
ADD COLUMN IF NOT EXISTS ifsc_code TEXT,
ADD COLUMN IF NOT EXISTS hourly_rate NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS per_class_rate NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS over_time_rate NUMERIC DEFAULT 0;

-- 2. Enhance hr_attendance for auto-tracking and late penalties
ALTER TABLE hr_attendance
ADD COLUMN IF NOT EXISTS check_in_time TIME,
ADD COLUMN IF NOT EXISTS check_out_time TIME,
ADD COLUMN IF NOT EXISTS total_hours NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS live_class_id UUID,
ADD COLUMN IF NOT EXISTS is_late BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS late_minutes INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS auto_marked BOOLEAN DEFAULT false;

-- 3. Create performance tracking table
CREATE TABLE IF NOT EXISTS hr_performance (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_id UUID REFERENCES hr_employees(id) ON DELETE CASCADE,
  month INTEGER NOT NULL,
  year INTEGER NOT NULL,
  classes_taken INTEGER DEFAULT 0,
  avg_student_rating NUMERIC DEFAULT 0,
  attendance_percentage NUMERIC DEFAULT 0,
  performance_score NUMERIC DEFAULT 0, -- 0 to 100
  bonus_amount NUMERIC DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(employee_id, month, year)
);

-- 4. Enhance hr_salary_records with breakdown
ALTER TABLE hr_salary_records
ADD COLUMN IF NOT EXISTS hra_amount NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS allowances_amount NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS overtime_hours NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS overtime_pay NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS bonus_amount NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS late_penalty_amount NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS tax_deduction NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS salary_breakdown JSONB DEFAULT '{}'::jsonb;

-- 5. Create HR audit logs
CREATE TABLE IF NOT EXISTS hr_audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id),
  action TEXT NOT NULL,
  table_name TEXT,
  record_id UUID,
  old_data JSONB,
  new_data JSONB,
  ip_address TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. Enable RLS for performance and audit logs
ALTER TABLE hr_performance ENABLE ROW LEVEL SECURITY;
ALTER TABLE hr_audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage performance" ON hr_performance
  FOR ALL TO authenticated USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Employees can view own performance" ON hr_performance
  FOR SELECT TO authenticated USING (
    employee_id IN (SELECT id FROM hr_employees WHERE profile_id = auth.uid())
  );

CREATE POLICY "Admins can view audit logs" ON hr_audit_logs
  FOR SELECT TO authenticated USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Function to auto-calculate performance score (simplified)
CREATE OR REPLACE FUNCTION calculate_hr_performance_score()
RETURNS TRIGGER AS $$
BEGIN
  -- Basic logic: 60% attendance, 40% classes/rating
  NEW.performance_score := (NEW.attendance_percentage * 0.6) + (LEAST(NEW.classes_taken * 5, 20)) + (NEW.avg_student_rating * 4);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tr_calculate_performance_score
BEFORE INSERT OR UPDATE ON hr_performance
FOR EACH ROW EXECUTE FUNCTION calculate_hr_performance_score();
