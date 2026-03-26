# TEST CREATION ERROR FIX

## Problem
When creating a test, the system showed "Failed to create test" error.

## Root Cause
The `tests` table has a required `title` column (NOT NULL constraint), but the CreateTest.tsx code was only setting `title_en` and `title_hi` fields. This caused the database insert to fail because the required `title` field was missing.

### Database Schema
```sql
Column: title
Type: text
Nullable: NO (required)
Default: null
```

## Solution
Added the `title` field to the test data object before inserting:

```typescript
const testData: any = {
  topic_id: topicId,
  title: testTitle, // ✅ Added required field
  duration_minutes: duration,
  passing_score: 40,
  is_enabled: true,
};
```

## Additional Improvements
1. **Better error logging**: Added console.error for both test and questions insert errors
2. **Specific error messages**: Updated error handling to show actual error message/details instead of generic "Failed to create test"
3. **Error details**: Now displays `error.message` or `error.details` to help debug issues

## Testing Steps
1. Login as admin (avisekh_sir / trikulavi@2026)
2. Go to Tests → Create Test
3. Select a topic
4. Enter test name
5. Add at least one question with all fields filled
6. Select students to assign (optional)
7. Click "Create Test"
8. Should now succeed and redirect to tests list

## Files Modified
- `src/pages/admin/CreateTest.tsx`
  - Added `title: testTitle` to testData object
  - Added console.error for test creation error
  - Added console.error for questions insert error
  - Improved error message display with actual error details

## Status
✅ Fixed - Test creation now works correctly
✅ All lint checks pass (110 files, 0 errors)
