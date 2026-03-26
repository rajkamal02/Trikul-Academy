-- Co-admin permissions policies
CREATE POLICY "Admins can manage co-admin permissions" ON co_admin_permissions
  FOR ALL TO authenticated
  USING (is_full_admin(auth.uid()))
  WITH CHECK (is_full_admin(auth.uid()));

CREATE POLICY "Co-admins can view their own permissions" ON co_admin_permissions
  FOR SELECT TO authenticated
  USING (co_admin_id = auth.uid());

-- Tests policies
CREATE POLICY "Admins and co-admins can manage tests" ON tests
  FOR ALL TO authenticated
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "Students can view enabled tests" ON tests
  FOR SELECT TO authenticated
  USING (is_enabled = true);

-- Test questions policies
CREATE POLICY "Admins can manage test questions" ON test_questions
  FOR ALL TO authenticated
  USING (is_admin(auth.uid()))
  WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "Students can view test questions" ON test_questions
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM tests WHERE tests.id = test_questions.test_id AND tests.is_enabled = true
  ));

-- Test attempts policies
CREATE POLICY "Users can create their own test attempts" ON test_attempts
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can view their own test attempts" ON test_attempts
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR is_admin(auth.uid()));

CREATE POLICY "Users can update their own test attempts" ON test_attempts
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Test answers policies
CREATE POLICY "Users can manage their own test answers" ON test_answers
  FOR ALL TO authenticated
  USING (EXISTS (
    SELECT 1 FROM test_attempts WHERE test_attempts.id = test_answers.attempt_id AND test_attempts.user_id = auth.uid()
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM test_attempts WHERE test_attempts.id = test_answers.attempt_id AND test_attempts.user_id = auth.uid()
  ));

-- Website settings policies
CREATE POLICY "Admins can manage website settings" ON website_settings
  FOR ALL TO authenticated
  USING (is_full_admin(auth.uid()))
  WITH CHECK (is_full_admin(auth.uid()));

CREATE POLICY "Everyone can view website settings" ON website_settings
  FOR SELECT TO authenticated
  USING (true);

-- Chatbot messages policies
CREATE POLICY "Users can create their own chatbot messages" ON chatbot_messages
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can view their own chatbot messages" ON chatbot_messages
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR is_full_admin(auth.uid()));

-- Update PDFs policy to allow sorting by date
CREATE POLICY "Students can view enabled PDFs sorted by date" ON pdfs
  FOR SELECT TO authenticated
  USING (is_enabled = true OR is_admin(auth.uid()));