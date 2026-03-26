-- ============================================
-- PAYMENT & SUBSCRIPTION SYSTEM
-- Default: OFF (FREE MODE)
-- ============================================

-- 1) PAYMENT SETTINGS (Global Configuration)
CREATE TABLE IF NOT EXISTS public.payment_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  enabled BOOLEAN NOT NULL DEFAULT false,
  provider TEXT DEFAULT 'razorpay' CHECK (provider IN ('razorpay', 'cashfree', 'payu', 'phonepe')),
  upi_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert default settings (payment disabled)
INSERT INTO public.payment_settings (enabled, provider)
VALUES (false, 'razorpay')
ON CONFLICT DO NOTHING;

-- 2) PRICING FOR SUBJECTS
CREATE TABLE IF NOT EXISTS public.pricing_subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
  is_paid BOOLEAN NOT NULL DEFAULT false,
  price_inr INTEGER DEFAULT 0,
  validity_days INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(subject_id)
);

-- 3) PRICING FOR PDFS
CREATE TABLE IF NOT EXISTS public.pricing_pdfs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pdf_id UUID NOT NULL REFERENCES public.pdfs(id) ON DELETE CASCADE,
  is_paid BOOLEAN NOT NULL DEFAULT false,
  price_inr INTEGER DEFAULT 0,
  access_type TEXT DEFAULT 'download' CHECK (access_type IN ('view', 'download')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(pdf_id)
);

-- 4) STUDENT ACCESS OVERRIDES
CREATE TABLE IF NOT EXISTS public.student_access_overrides (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  is_free_access BOOLEAN NOT NULL DEFAULT false,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(student_id)
);

-- 5) TRANSACTIONS (Payment Records)
CREATE TABLE IF NOT EXISTS public.transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  item_type TEXT NOT NULL CHECK (item_type IN ('subject', 'pdf')),
  item_id UUID NOT NULL,
  amount INTEGER NOT NULL,
  currency TEXT DEFAULT 'INR',
  status TEXT NOT NULL DEFAULT 'created' CHECK (status IN ('created', 'pending', 'paid', 'failed', 'refunded')),
  provider TEXT,
  provider_order_id TEXT,
  provider_payment_id TEXT,
  provider_signature TEXT,
  payment_method TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_transactions_student ON public.transactions(student_id);
CREATE INDEX IF NOT EXISTS idx_transactions_status ON public.transactions(status);
CREATE INDEX IF NOT EXISTS idx_transactions_item ON public.transactions(item_type, item_id);

-- 6) ENTITLEMENTS (What Students Have Access To)
CREATE TABLE IF NOT EXISTS public.entitlements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  item_type TEXT NOT NULL CHECK (item_type IN ('subject', 'pdf')),
  item_id UUID NOT NULL,
  transaction_id UUID REFERENCES public.transactions(id),
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(student_id, item_type, item_id)
);

CREATE INDEX IF NOT EXISTS idx_entitlements_student ON public.entitlements(student_id);
CREATE INDEX IF NOT EXISTS idx_entitlements_item ON public.entitlements(item_type, item_id);
CREATE INDEX IF NOT EXISTS idx_entitlements_expires ON public.entitlements(expires_at);

-- ============================================
-- RLS POLICIES
-- ============================================

-- Payment Settings: Only admins can view/modify
ALTER TABLE public.payment_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view payment settings" ON public.payment_settings
  FOR SELECT TO authenticated
  USING (is_admin(auth.uid()));

CREATE POLICY "Admins can update payment settings" ON public.payment_settings
  FOR UPDATE TO authenticated
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

-- Pricing Subjects: Admins manage, students can view
ALTER TABLE public.pricing_subjects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Everyone can view subject pricing" ON public.pricing_subjects
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Admins can manage subject pricing" ON public.pricing_subjects
  FOR ALL TO authenticated
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

-- Pricing PDFs: Admins manage, students can view
ALTER TABLE public.pricing_pdfs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Everyone can view PDF pricing" ON public.pricing_pdfs
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Admins can manage PDF pricing" ON public.pricing_pdfs
  FOR ALL TO authenticated
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

-- Student Access Overrides: Only admins
ALTER TABLE public.student_access_overrides ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view access overrides" ON public.student_access_overrides
  FOR SELECT TO authenticated
  USING (is_admin(auth.uid()));

CREATE POLICY "Admins can manage access overrides" ON public.student_access_overrides
  FOR ALL TO authenticated
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

-- Transactions: Students see their own, admins see all
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can view their transactions" ON public.transactions
  FOR SELECT TO authenticated
  USING (student_id = auth.uid() OR is_admin(auth.uid()));

CREATE POLICY "Students can create transactions" ON public.transactions
  FOR INSERT TO authenticated
  WITH CHECK (student_id = auth.uid());

CREATE POLICY "Admins can manage all transactions" ON public.transactions
  FOR ALL TO authenticated
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

-- Entitlements: Students see their own, admins see all
ALTER TABLE public.entitlements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students can view their entitlements" ON public.entitlements
  FOR SELECT TO authenticated
  USING (student_id = auth.uid() OR is_admin(auth.uid()));

CREATE POLICY "System can create entitlements" ON public.entitlements
  FOR INSERT TO authenticated
  WITH CHECK (true);

CREATE POLICY "Admins can manage all entitlements" ON public.entitlements
  FOR ALL TO authenticated
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

-- ============================================
-- HELPER FUNCTIONS
-- ============================================

-- Check if student has access to an item
CREATE OR REPLACE FUNCTION check_student_access(
  p_student_id UUID,
  p_item_type TEXT,
  p_item_id UUID
)
RETURNS BOOLEAN AS $$
DECLARE
  v_payment_enabled BOOLEAN;
  v_is_free_access BOOLEAN;
  v_is_paid BOOLEAN;
  v_has_entitlement BOOLEAN;
BEGIN
  -- Check if payment system is enabled
  SELECT enabled INTO v_payment_enabled
  FROM payment_settings
  LIMIT 1;
  
  -- If payment disabled, everyone has access
  IF NOT v_payment_enabled THEN
    RETURN true;
  END IF;
  
  -- Check if student has free access override
  SELECT is_free_access INTO v_is_free_access
  FROM student_access_overrides
  WHERE student_id = p_student_id;
  
  IF v_is_free_access THEN
    RETURN true;
  END IF;
  
  -- Check if item is paid
  IF p_item_type = 'subject' THEN
    SELECT is_paid INTO v_is_paid
    FROM pricing_subjects
    WHERE subject_id = p_item_id;
  ELSIF p_item_type = 'pdf' THEN
    SELECT is_paid INTO v_is_paid
    FROM pricing_pdfs
    WHERE pdf_id = p_item_id;
  END IF;
  
  -- If item is not paid, everyone has access
  IF NOT COALESCE(v_is_paid, false) THEN
    RETURN true;
  END IF;
  
  -- Check if student has valid entitlement
  SELECT EXISTS(
    SELECT 1 FROM entitlements
    WHERE student_id = p_student_id
    AND item_type = p_item_type
    AND item_id = p_item_id
    AND (expires_at IS NULL OR expires_at > NOW())
  ) INTO v_has_entitlement;
  
  RETURN v_has_entitlement;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Get pricing info for an item
CREATE OR REPLACE FUNCTION get_item_pricing(
  p_item_type TEXT,
  p_item_id UUID
)
RETURNS JSON AS $$
DECLARE
  v_result JSON;
BEGIN
  IF p_item_type = 'subject' THEN
    SELECT json_build_object(
      'is_paid', COALESCE(is_paid, false),
      'price_inr', COALESCE(price_inr, 0),
      'validity_days', validity_days
    ) INTO v_result
    FROM pricing_subjects
    WHERE subject_id = p_item_id;
  ELSIF p_item_type = 'pdf' THEN
    SELECT json_build_object(
      'is_paid', COALESCE(is_paid, false),
      'price_inr', COALESCE(price_inr, 0),
      'access_type', access_type
    ) INTO v_result
    FROM pricing_pdfs
    WHERE pdf_id = p_item_id;
  END IF;
  
  RETURN COALESCE(v_result, json_build_object('is_paid', false, 'price_inr', 0));
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create entitlement after successful payment
CREATE OR REPLACE FUNCTION create_entitlement_from_transaction(
  p_transaction_id UUID
)
RETURNS JSON AS $$
DECLARE
  v_transaction RECORD;
  v_validity_days INTEGER;
  v_expires_at TIMESTAMPTZ;
BEGIN
  -- Get transaction details
  SELECT * INTO v_transaction
  FROM transactions
  WHERE id = p_transaction_id
  AND status = 'paid';
  
  IF NOT FOUND THEN
    RETURN json_build_object('success', false, 'error', 'Transaction not found or not paid');
  END IF;
  
  -- Get validity days if subject
  IF v_transaction.item_type = 'subject' THEN
    SELECT validity_days INTO v_validity_days
    FROM pricing_subjects
    WHERE subject_id = v_transaction.item_id;
    
    IF v_validity_days IS NOT NULL THEN
      v_expires_at := NOW() + (v_validity_days || ' days')::INTERVAL;
    END IF;
  END IF;
  
  -- Create or update entitlement
  INSERT INTO entitlements (student_id, item_type, item_id, transaction_id, expires_at)
  VALUES (v_transaction.student_id, v_transaction.item_type, v_transaction.item_id, p_transaction_id, v_expires_at)
  ON CONFLICT (student_id, item_type, item_id)
  DO UPDATE SET
    transaction_id = p_transaction_id,
    expires_at = EXCLUDED.expires_at,
    created_at = NOW();
  
  RETURN json_build_object('success', true, 'message', 'Entitlement created successfully');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;