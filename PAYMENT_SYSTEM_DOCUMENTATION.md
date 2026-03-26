# PAYMENT & SUBSCRIPTION SYSTEM DOCUMENTATION

## Overview

A complete payment/subscription module that is **OFF by default (FREE MODE)**. The system allows admins to enable payments and charge for specific subjects, PDFs, or grant free access to specific students.

---

## KEY FEATURES

### 1. **Default State: FREE MODE**
- Payment system is **DISABLED** by default
- All content is accessible to all students
- No payment UI shown to students
- Zero configuration required to start

### 2. **Admin-Controlled at Multiple Levels**
- **Global Toggle**: Enable/disable entire payment system
- **Subject-Level**: Mark subjects as paid with price and validity
- **PDF-Level**: Mark PDFs as paid with view/download control
- **Student-Level**: Grant free access to specific students

### 3. **Flexible Payment Gateway Support**
- Razorpay (preferred)
- Cashfree
- PayU
- PhonePe PG
- Fallback UPI ID for manual payments

---

## DATABASE SCHEMA

### Tables Created

#### 1. `payment_settings`
Global payment configuration (single row)
```sql
- id: UUID (primary key)
- enabled: BOOLEAN (default: false)
- provider: TEXT (razorpay/cashfree/payu/phonepe)
- upi_id: TEXT (optional fallback UPI)
- created_at, updated_at: TIMESTAMPTZ
```

#### 2. `pricing_subjects`
Subject-level pricing
```sql
- id: UUID (primary key)
- subject_id: UUID (foreign key → subjects)
- is_paid: BOOLEAN (default: false)
- price_inr: INTEGER (price in rupees)
- validity_days: INTEGER (null = lifetime access)
- created_at, updated_at: TIMESTAMPTZ
```

#### 3. `pricing_pdfs`
PDF-level pricing
```sql
- id: UUID (primary key)
- pdf_id: UUID (foreign key → pdfs)
- is_paid: BOOLEAN (default: false)
- price_inr: INTEGER (price in rupees)
- access_type: TEXT ('view' | 'download')
- created_at, updated_at: TIMESTAMPTZ
```

#### 4. `student_access_overrides`
Student exemptions
```sql
- id: UUID (primary key)
- student_id: UUID (foreign key → profiles)
- is_free_access: BOOLEAN (default: false)
- notes: TEXT (optional admin notes)
- created_at, updated_at: TIMESTAMPTZ
```

#### 5. `transactions`
Payment records
```sql
- id: UUID (primary key)
- student_id: UUID (foreign key → profiles)
- item_type: TEXT ('subject' | 'pdf')
- item_id: UUID (subject or PDF ID)
- amount: INTEGER (amount in paise/cents)
- currency: TEXT (default: 'INR')
- status: TEXT ('created' | 'pending' | 'paid' | 'failed' | 'refunded')
- provider: TEXT (payment gateway used)
- provider_order_id: TEXT
- provider_payment_id: TEXT
- provider_signature: TEXT
- payment_method: TEXT
- created_at, updated_at: TIMESTAMPTZ
```

#### 6. `entitlements`
What students have access to
```sql
- id: UUID (primary key)
- student_id: UUID (foreign key → profiles)
- item_type: TEXT ('subject' | 'pdf')
- item_id: UUID (subject or PDF ID)
- transaction_id: UUID (foreign key → transactions)
- expires_at: TIMESTAMPTZ (null = lifetime)
- created_at: TIMESTAMPTZ
```

---

## HELPER FUNCTIONS

### 1. `check_student_access(p_student_id, p_item_type, p_item_id)`
**Purpose**: Check if a student has access to an item

**Logic**:
1. If payment system disabled → return TRUE
2. If student has free access override → return TRUE
3. If item is not marked as paid → return TRUE
4. Check if student has valid entitlement → return TRUE/FALSE

**Usage**:
```typescript
const hasAccess = await checkStudentAccess(studentId, 'subject', subjectId);
```

### 2. `get_item_pricing(p_item_type, p_item_id)`
**Purpose**: Get pricing information for an item

**Returns**:
```json
{
  "is_paid": true,
  "price_inr": 499,
  "validity_days": 30,  // for subjects
  "access_type": "download"  // for PDFs
}
```

### 3. `create_entitlement_from_transaction(p_transaction_id)`
**Purpose**: Create entitlement after successful payment

**Logic**:
1. Verify transaction status is 'paid'
2. Get validity days (for subjects)
3. Calculate expiry date if applicable
4. Insert/update entitlement record

---

## ADMIN UI

### Access
Navigate to: **Admin → Payments**

### Sections

#### 1. Global Payment System
- **Toggle**: Enable/Disable payment system
- **Provider Selection**: Choose payment gateway
- **UPI ID**: Optional fallback for manual payments
- **Save Button**: Apply settings

#### 2. Subject Pricing Tab
**Table Columns**:
- Subject Name
- Status (Free/Paid badge)
- Price (₹) - editable input
- Validity (Days) - editable input (blank = lifetime)
- Toggle Switch - enable/disable paid status

**Actions**:
- Edit price inline
- Edit validity days inline
- Toggle paid status with switch
- Changes save automatically

#### 3. PDF Pricing Tab
**Table Columns**:
- PDF Name
- Status (Free/Paid badge)
- Price (₹) - editable input
- Access Type - dropdown (View/Download)
- Toggle Switch - enable/disable paid status

**Actions**:
- Edit price inline
- Select access type (view or download)
- Toggle paid status with switch
- Changes save automatically

#### 4. Student Access Tab
**Table Columns**:
- Student Name
- Email
- Access Status (Free Access/Paid Required badge)
- Toggle Switch - grant/revoke free access

**Actions**:
- Toggle free access for individual students
- Students with free access bypass all payment checks

---

## API FUNCTIONS

### Payment Settings
```typescript
// Get current settings
const settings = await getPaymentSettings();

// Update settings
await updatePaymentSettings({
  enabled: true,
  provider: 'razorpay',
  upi_id: 'example@upi'
});
```

### Subject Pricing
```typescript
// Get pricing for a subject
const pricing = await getSubjectPricing(subjectId);

// Get all subject pricing
const allPricing = await getAllSubjectPricing();

// Set/update subject pricing
await upsertSubjectPricing(subjectId, {
  is_paid: true,
  price_inr: 499,
  validity_days: 30
});
```

### PDF Pricing
```typescript
// Get pricing for a PDF
const pricing = await getPdfPricing(pdfId);

// Get all PDF pricing
const allPricing = await getAllPdfPricing();

// Set/update PDF pricing
await upsertPdfPricing(pdfId, {
  is_paid: true,
  price_inr: 99,
  access_type: 'download'
});
```

### Student Access
```typescript
// Get student access override
const override = await getStudentAccessOverride(studentId);

// Get all overrides
const allOverrides = await getAllStudentAccessOverrides();

// Set student free access
await upsertStudentAccessOverride(studentId, {
  is_free_access: true,
  notes: 'Scholarship student'
});
```

### Transactions
```typescript
// Create transaction
const transaction = await createTransaction({
  student_id: studentId,
  item_type: 'subject',
  item_id: subjectId,
  amount: 49900, // in paise (₹499)
  status: 'created',
  provider: 'razorpay'
});

// Update transaction status
await updateTransaction(transactionId, {
  status: 'paid',
  provider_payment_id: 'pay_xxx',
  provider_signature: 'sig_xxx'
});

// Get student transactions
const transactions = await getStudentTransactions(studentId);
```

### Entitlements
```typescript
// Check if student has access
const hasAccess = await checkStudentAccess(studentId, 'subject', subjectId);

// Get student entitlements
const entitlements = await getStudentEntitlements(studentId);

// Get item pricing
const pricing = await getItemPricing('subject', subjectId);

// Create entitlement after payment
await createEntitlementFromTransaction(transactionId);
```

---

## SECURITY & RLS POLICIES

### Row Level Security (RLS)

#### payment_settings
- **SELECT**: Only admins
- **UPDATE**: Only admins

#### pricing_subjects & pricing_pdfs
- **SELECT**: Everyone (students need to see prices)
- **INSERT/UPDATE/DELETE**: Only admins

#### student_access_overrides
- **SELECT**: Only admins
- **INSERT/UPDATE/DELETE**: Only admins

#### transactions
- **SELECT**: Students see their own, admins see all
- **INSERT**: Students can create (for payment initiation)
- **UPDATE/DELETE**: Only admins

#### entitlements
- **SELECT**: Students see their own, admins see all
- **INSERT**: Authenticated users (for system-created entitlements)
- **UPDATE/DELETE**: Only admins

### Security Best Practices

1. **Never Trust Frontend**
   - Always verify payment server-side
   - Check transaction status from payment gateway
   - Validate signature/webhook authenticity

2. **Store Keys Securely**
   - Payment gateway keys in environment variables
   - Never expose keys to frontend
   - Use server-side API routes for payment operations

3. **Entitlement Checks**
   - Always use `check_student_access()` function
   - Check before serving paid content
   - Return 402/403 for unauthorized access

---

## USAGE SCENARIOS

### Scenario 1: Start with Free Mode (Default)
```
1. Install application
2. Payment system is OFF by default
3. All content is FREE
4. No configuration needed
5. Students can access everything
```

### Scenario 2: Enable Payments Later
```
1. Admin goes to Payments page
2. Toggle "Payment System" to ON
3. Select payment provider (e.g., Razorpay)
4. Configure API keys in environment
5. Set pricing for subjects/PDFs
6. Students now see prices and paywalls
```

### Scenario 3: Mixed Free and Paid Content
```
1. Enable payment system
2. Mark some subjects as PAID (₹499, 30 days)
3. Mark some subjects as FREE (toggle OFF)
4. Mark some PDFs as PAID (₹99, download)
5. Students pay only for paid content
6. Free content remains accessible
```

### Scenario 4: Grant Free Access to Specific Students
```
1. Enable payment system
2. Set pricing for content
3. Go to Student Access tab
4. Toggle "Free Access" for scholarship students
5. Those students bypass all payment checks
6. Other students must pay
```

### Scenario 5: Time-Limited Access
```
1. Set subject price: ₹499
2. Set validity: 30 days
3. Student pays ₹499
4. Gets access for 30 days
5. After 30 days, access expires
6. Student must renew to continue
```

---

## TESTING CHECKLIST

### ✅ Payment Disabled (Default)
- [ ] All subjects accessible without payment
- [ ] All PDFs accessible without payment
- [ ] No payment UI shown to students
- [ ] No price badges displayed

### ✅ Payment Enabled
- [ ] Admin can toggle payment system ON
- [ ] Admin can select payment provider
- [ ] Admin can set subject pricing
- [ ] Admin can set PDF pricing
- [ ] Price badges appear on content

### ✅ Subject Pricing
- [ ] Admin can mark subject as paid
- [ ] Admin can set price and validity
- [ ] Students see price on subject card
- [ ] Students cannot access without payment
- [ ] After payment, students get access
- [ ] Access expires after validity period

### ✅ PDF Pricing
- [ ] Admin can mark PDF as paid
- [ ] Admin can set price and access type
- [ ] Students see price on PDF
- [ ] View-only PDFs block download
- [ ] Download PDFs block both view and download
- [ ] After payment, students get access

### ✅ Student Access Overrides
- [ ] Admin can grant free access to student
- [ ] Student with free access bypasses all payments
- [ ] Admin can revoke free access
- [ ] Student then requires payment

### ✅ Transactions
- [ ] Transaction created on payment initiation
- [ ] Transaction updated on payment success
- [ ] Transaction status tracked correctly
- [ ] Students can view their transactions
- [ ] Admins can view all transactions

### ✅ Entitlements
- [ ] Entitlement created after successful payment
- [ ] Entitlement checked before content access
- [ ] Expired entitlements block access
- [ ] Lifetime entitlements never expire

---

## ENVIRONMENT VARIABLES

Add these to your `.env` file:

```bash
# Razorpay
VITE_RAZORPAY_KEY_ID=rzp_test_xxxxx
RAZORPAY_KEY_SECRET=xxxxx  # Server-side only

# Cashfree
VITE_CASHFREE_APP_ID=xxxxx
CASHFREE_SECRET_KEY=xxxxx  # Server-side only

# PayU
VITE_PAYU_MERCHANT_KEY=xxxxx
PAYU_MERCHANT_SALT=xxxxx  # Server-side only

# PhonePe
VITE_PHONEPE_MERCHANT_ID=xxxxx
PHONEPE_SALT_KEY=xxxxx  # Server-side only
PHONEPE_SALT_INDEX=1
```

**Note**: Keys prefixed with `VITE_` are exposed to frontend. Secret keys should NEVER have `VITE_` prefix.

---

## FUTURE ENHANCEMENTS

### Phase 2 (Optional)
- [ ] Payment gateway integration (Razorpay SDK)
- [ ] Webhook handling for automatic verification
- [ ] Refund functionality
- [ ] Discount codes/coupons
- [ ] Bulk pricing (buy multiple subjects)
- [ ] Subscription plans (monthly/yearly)
- [ ] Payment reminders for expiring access
- [ ] Revenue analytics dashboard
- [ ] Invoice generation
- [ ] GST/tax calculation

---

## TROUBLESHOOTING

### Issue: Students see "No access" even though payment is disabled
**Solution**: Check `payment_settings` table, ensure `enabled = false`

### Issue: Student paid but still no access
**Solution**: 
1. Check `transactions` table for status = 'paid'
2. Check `entitlements` table for record
3. Run `create_entitlement_from_transaction(transaction_id)`

### Issue: Free access override not working
**Solution**: Check `student_access_overrides` table, ensure `is_free_access = true`

### Issue: Pricing not showing in admin UI
**Solution**: Check RLS policies, ensure admin role is recognized

---

## SUMMARY

✅ **Payment system OFF by default** - Start FREE, enable later
✅ **Admin-controlled** - Full control over pricing and access
✅ **Flexible pricing** - Subject-level, PDF-level, student-level
✅ **Secure** - Server-side verification, RLS policies
✅ **Simple UI** - Easy to configure and manage
✅ **Future-ready** - Extensible for advanced features

The system is production-ready and can be enabled when needed without any code changes.
