# PAYMENT SYSTEM - QUICK SETUP GUIDE

## Current Status: ✅ INSTALLED & OFF (FREE MODE)

The payment system is now installed and **disabled by default**. All content is FREE for all students.

---

## HOW TO ENABLE PAYMENTS

### Step 1: Access Payment Settings
1. Login as Admin (avisekh_sir)
2. Navigate to **Admin → Payments**
3. You'll see the Payment Settings page

### Step 2: Enable Payment System
1. Find "Global Payment System" card
2. Toggle "Payment System Status" to **ON**
3. Select payment provider (Razorpay recommended)
4. (Optional) Add fallback UPI ID
5. Click **Save Settings**

### Step 3: Set Pricing for Subjects
1. Go to "Subject Pricing" tab
2. For each subject:
   - Enter price in ₹ (e.g., 499)
   - Enter validity days (leave blank for lifetime)
   - Toggle switch to **ON** to mark as paid
3. Changes save automatically

### Step 4: Set Pricing for PDFs
1. Go to "PDF Pricing" tab
2. For each PDF:
   - Enter price in ₹ (e.g., 99)
   - Select access type (View or Download)
   - Toggle switch to **ON** to mark as paid
3. Changes save automatically

### Step 5: (Optional) Grant Free Access to Students
1. Go to "Student Access" tab
2. Find students who should get free access
3. Toggle switch to **ON** for "Free Access"
4. Those students will bypass all payment checks

---

## HOW TO DISABLE PAYMENTS (BACK TO FREE MODE)

### Quick Disable
1. Go to **Admin → Payments**
2. Toggle "Payment System Status" to **OFF**
3. Click **Save Settings**
4. All content becomes FREE immediately

---

## WHAT STUDENTS SEE

### When Payment is DISABLED (Current State)
- ✅ All subjects accessible
- ✅ All PDFs accessible
- ✅ No price badges
- ✅ No payment UI
- ✅ Everything is FREE

### When Payment is ENABLED
- 💰 Price badges on paid content (e.g., "₹499")
- 🔒 Paywall dialog when accessing paid content
- ✅ Free content remains accessible
- ✅ Students with "Free Access" bypass all payments

---

## PRICING EXAMPLES

### Example 1: Paid Subject with Time Limit
```
Subject: Mathematics
Price: ₹499
Validity: 30 days
Status: Paid (toggle ON)

Result: Students pay ₹499 to access for 30 days
```

### Example 2: Paid Subject with Lifetime Access
```
Subject: Physics
Price: ₹999
Validity: (leave blank)
Status: Paid (toggle ON)

Result: Students pay ₹999 for lifetime access
```

### Example 3: Paid PDF (Download Only)
```
PDF: Important Notes.pdf
Price: ₹99
Access Type: Download
Status: Paid (toggle ON)

Result: Students must pay ₹99 to download
```

### Example 4: Paid PDF (View Only)
```
PDF: Sample Paper.pdf
Price: ₹49
Access Type: View
Status: Paid (toggle ON)

Result: Students must pay ₹49 to view (cannot download)
```

### Example 5: Free Content
```
Subject: Chemistry
Status: Free (toggle OFF)

Result: All students can access for free
```

---

## STUDENT ACCESS SCENARIOS

### Scenario A: Regular Student (Paid Required)
```
Payment System: ON
Subject: Mathematics (₹499)
Student: Regular student

Result: Student must pay ₹499 to access
```

### Scenario B: Scholarship Student (Free Access)
```
Payment System: ON
Subject: Mathematics (₹499)
Student: Has "Free Access" toggle ON

Result: Student can access without payment
```

### Scenario C: Mixed Content
```
Payment System: ON
Subject 1: Mathematics (₹499) - Paid
Subject 2: Chemistry (Free) - Free
Student: Regular student

Result: 
- Must pay for Mathematics
- Can access Chemistry for free
```

---

## ADMIN DASHBOARD QUICK ACTIONS

### Check Payment Status
```
Admin → Payments → Global Payment System
Look for: "Enabled - Students must pay" or "Disabled - All content is FREE"
```

### Make All Content Free
```
Admin → Payments → Toggle OFF → Save Settings
```

### Make Specific Subject Paid
```
Admin → Payments → Subject Pricing Tab
Find subject → Enter price → Toggle ON
```

### Grant Free Access to Student
```
Admin → Payments → Student Access Tab
Find student → Toggle "Free Access" ON
```

---

## DATABASE VERIFICATION

### Check if Payment is Enabled
```sql
SELECT enabled FROM payment_settings LIMIT 1;
-- false = FREE MODE (default)
-- true = PAYMENT ENABLED
```

### Check Subject Pricing
```sql
SELECT s.title, ps.is_paid, ps.price_inr, ps.validity_days
FROM subjects s
LEFT JOIN pricing_subjects ps ON s.id = ps.subject_id;
```

### Check Student Access Overrides
```sql
SELECT p.email, sao.is_free_access
FROM profiles p
LEFT JOIN student_access_overrides sao ON p.id = sao.student_id
WHERE p.role = 'student';
```

### Check Transactions
```sql
SELECT 
  p.email,
  t.item_type,
  t.amount,
  t.status,
  t.created_at
FROM transactions t
JOIN profiles p ON t.student_id = p.id
ORDER BY t.created_at DESC;
```

---

## TESTING STEPS

### Test 1: Verify Free Mode (Current State)
1. Login as student
2. Try to access any subject
3. ✅ Should work without payment
4. Try to view/download any PDF
5. ✅ Should work without payment

### Test 2: Enable Payment System
1. Login as admin
2. Go to Payments
3. Toggle payment ON
4. Save settings
5. ✅ Payment system now enabled

### Test 3: Set Subject Pricing
1. Go to Subject Pricing tab
2. Set Mathematics to ₹499, 30 days
3. Toggle ON
4. ✅ Mathematics is now paid

### Test 4: Student Sees Paywall
1. Login as student
2. Try to access Mathematics
3. ✅ Should see price badge and paywall
4. Try to access free subjects
5. ✅ Should work without payment

### Test 5: Grant Free Access
1. Login as admin
2. Go to Student Access tab
3. Toggle free access ON for a student
4. Login as that student
5. ✅ Should access all content without payment

---

## IMPORTANT NOTES

### ⚠️ Payment Gateway Integration
The current implementation includes:
- ✅ Database schema
- ✅ Admin UI for pricing
- ✅ Access control logic
- ✅ Transaction tracking
- ❌ Payment gateway SDK integration (Phase 2)

To accept real payments, you need to:
1. Choose payment provider (Razorpay/Cashfree/etc.)
2. Add provider SDK to frontend
3. Create payment order API
4. Implement payment verification
5. Handle webhooks

### ⚠️ Environment Variables
Add payment gateway keys to `.env`:
```bash
VITE_RAZORPAY_KEY_ID=rzp_test_xxxxx
RAZORPAY_KEY_SECRET=xxxxx
```

### ⚠️ Security
- Never expose secret keys to frontend
- Always verify payments server-side
- Use webhooks for automatic verification
- Check transaction status before granting access

---

## SUPPORT

### Common Issues

**Q: Students can't access paid content after payment**
A: Check transactions table, ensure status = 'paid', then run create_entitlement_from_transaction()

**Q: Free access override not working**
A: Check student_access_overrides table, ensure is_free_access = true

**Q: Pricing not showing in admin UI**
A: Refresh page, check browser console for errors

**Q: Want to make everything free again**
A: Go to Payments → Toggle OFF → Save Settings

---

## NEXT STEPS

### Immediate (No Payment Gateway)
- ✅ System is ready to use in FREE MODE
- ✅ Admin can configure pricing
- ✅ Access control is enforced
- ⏸️ Manual payment tracking (admin creates entitlements)

### Phase 2 (With Payment Gateway)
- [ ] Integrate Razorpay/Cashfree SDK
- [ ] Create payment order API
- [ ] Implement payment verification
- [ ] Add webhook handling
- [ ] Test end-to-end payment flow

---

## SUMMARY

✅ **Installed**: Payment system is ready
✅ **Default**: OFF (FREE MODE)
✅ **Admin UI**: Available at Admin → Payments
✅ **Flexible**: Enable/disable anytime
✅ **Secure**: Server-side access control
✅ **Simple**: Easy to configure

**Current State**: All content is FREE. Enable payments when ready.
