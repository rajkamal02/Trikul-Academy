-- HR Salary Management System Schema

-- 1. Employees Table (Extends profiles/users)
CREATE TABLE IF NOT EXISTS public.hr_employees (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    base_salary DECIMAL(12, 2) NOT NULL DEFAULT 0,
    joining_date DATE NOT NULL DEFAULT CURRENT_DATE,
    pf_applicable BOOLEAN NOT NULL DEFAULT FALSE,
    pf_percentage DECIMAL(5, 2) DEFAULT 12.00,
    designation TEXT,
    bank_account_no TEXT,
    ifsc_code TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(profile_id)
);

-- 2. Attendance Table
CREATE TABLE IF NOT EXISTS public.hr_attendance (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_id UUID NOT NULL REFERENCES public.hr_employees(id) ON DELETE CASCADE,
    attendance_date DATE NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('present', 'absent', 'half_day', 'holiday', 'leave')),
    remark TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(employee_id, attendance_date)
);

-- 3. Leaves Table
CREATE TABLE IF NOT EXISTS public.hr_leaves (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_id UUID NOT NULL REFERENCES public.hr_employees(id) ON DELETE CASCADE,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    leave_type TEXT NOT NULL CHECK (leave_type IN ('paid', 'unpaid')),
    reason TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    approved_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Salary Records Table
CREATE TABLE IF NOT EXISTS public.hr_salary_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_id UUID NOT NULL REFERENCES public.hr_employees(id) ON DELETE CASCADE,
    month INTEGER NOT NULL CHECK (month >= 1 AND month <= 12),
    year INTEGER NOT NULL,
    total_working_days INTEGER NOT NULL DEFAULT 0,
    present_days DECIMAL(5, 2) NOT NULL DEFAULT 0,
    absent_days DECIMAL(5, 2) NOT NULL DEFAULT 0,
    paid_leaves DECIMAL(5, 2) NOT NULL DEFAULT 0,
    unpaid_leaves DECIMAL(5, 2) NOT NULL DEFAULT 0,
    gross_salary DECIMAL(12, 2) NOT NULL DEFAULT 0,
    pf_deduction DECIMAL(12, 2) NOT NULL DEFAULT 0,
    other_deductions DECIMAL(12, 2) DEFAULT 0,
    net_salary DECIMAL(12, 2) NOT NULL DEFAULT 0,
    payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid')),
    paid_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(employee_id, month, year)
);

-- RLS Policies
ALTER TABLE public.hr_employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hr_attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hr_leaves ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hr_salary_records ENABLE ROW LEVEL SECURITY;

-- Admin: Full Access
CREATE POLICY "Admin full access on hr_employees" ON public.hr_employees FOR ALL TO authenticated USING (auth.jwt() ->> 'role' = 'admin');
CREATE POLICY "Admin full access on hr_attendance" ON public.hr_attendance FOR ALL TO authenticated USING (auth.jwt() ->> 'role' = 'admin');
CREATE POLICY "Admin full access on hr_leaves" ON public.hr_leaves FOR ALL TO authenticated USING (auth.jwt() ->> 'role' = 'admin');
CREATE POLICY "Admin full access on hr_salary_records" ON public.hr_salary_records FOR ALL TO authenticated USING (auth.jwt() ->> 'role' = 'admin');

-- Co-admin (Teacher): View own salary and manage own leaves
CREATE POLICY "Co-admin view own employee profile" ON public.hr_employees FOR SELECT TO authenticated USING (profile_id = auth.uid());
CREATE POLICY "Co-admin view own attendance" ON public.hr_attendance FOR SELECT TO authenticated USING (employee_id IN (SELECT id FROM public.hr_employees WHERE profile_id = auth.uid()));
CREATE POLICY "Co-admin manage own leaves" ON public.hr_leaves FOR ALL TO authenticated USING (employee_id IN (SELECT id FROM public.hr_employees WHERE profile_id = auth.uid()));
CREATE POLICY "Co-admin view own salary records" ON public.hr_salary_records FOR SELECT TO authenticated USING (employee_id IN (SELECT id FROM public.hr_employees WHERE profile_id = auth.uid()));

-- Views for easier calculation
CREATE OR REPLACE VIEW public.view_hr_employee_details AS
SELECT 
    e.*,
    p.username,
    p.email,
    p.phone,
    p.avatar_url
FROM public.hr_employees e
JOIN public.profiles p ON e.profile_id = p.id;
