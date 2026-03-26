# Course Management Module - Implementation Guide

## ✅ COMPLETED COMPONENTS

### Database & Backend (100% Complete)
- ✅ Database schema with 8 tables created
- ✅ Storage bucket for course media
- ✅ RLS policies for all tables
- ✅ Helper functions for enrollment and revenue
- ✅ Payment edge functions deployed:
  - `create_course_checkout` - Creates Stripe checkout session
  - `verify_course_payment` - Verifies payment and creates enrollment
- ✅ Type definitions added to types.ts
- ✅ Complete API functions in api.ts

### Admin Pages (Partially Complete)
- ✅ CourseCategoriesManagement.tsx - Full CRUD for categories
- ✅ ExamTypesManagement.tsx - Full CRUD for exam types
- ✅ CoursesManagement.tsx - Course listing with filters

### Student Pages (Partially Complete)
- ✅ StudentCourses.tsx - Course browsing with filters

## 🚧 REMAINING WORK

### Critical Pages Needed:

1. **Admin - Course Creation/Edit Form** (`/admin/courses/create` and `/admin/courses/:id/edit`)
   - Form with all course fields
   - Video upload section
   - Thumbnail upload
   - Price calculation logic
   - Discount management

2. **Admin - Course Details** (`/admin/courses/:id`)
   - View course details
   - Manage videos
   - View enrollments
   - Revenue statistics

3. **Student - Course Details** (`/student/courses/:id`)
   - Course information
   - Syllabus/video list
   - Bio-data form (mandatory before enroll/purchase)
   - Enroll button (free courses)
   - Buy button (paid courses)

4. **Student - Course Player** (`/student/courses/:id/learn`)
   - Video player with protection
   - Video list sidebar
   - Progress tracking
   - Access control

5. **Student - My Courses** (`/student/my-courses`)
   - List of enrolled courses
   - Continue learning
   - Progress indicators

6. **Payment Success Page** (`/student/courses/payment-success`)
   - Verify payment
   - Show success message
   - Redirect to course

7. **Bio-data Form Component**
   - Reusable form component
   - Validation
   - Save to database

## 📋 IMPLEMENTATION STEPS TO COMPLETE

### Step 1: Create Remaining Admin Pages
```bash
# Files to create:
- src/pages/admin/CourseForm.tsx (create/edit)
- src/pages/admin/CourseDetails.tsx
- src/pages/admin/CourseVideoManagement.tsx (component)
```

### Step 2: Create Remaining Student Pages
```bash
# Files to create:
- src/pages/student/CourseDetails.tsx
- src/pages/student/CoursePlayer.tsx
- src/pages/student/MyCourses.tsx
- src/pages/student/CoursePaymentSuccess.tsx
- src/components/courses/BiodataForm.tsx
```

### Step 3: Update Routes
Add all new routes to `src/routes.tsx`:
```typescript
// Admin routes
'/admin/courses' - CoursesManagement
'/admin/courses/categories' - CourseCategoriesManagement
'/admin/courses/exam-types' - ExamTypesManagement
'/admin/courses/create' - CourseForm
'/admin/courses/:id' - CourseDetails
'/admin/courses/:id/edit' - CourseForm

// Student routes
'/student/courses' - StudentCourses
'/student/courses/:id' - CourseDetails
'/student/courses/:id/learn' - CoursePlayer
'/student/my-courses' - MyCourses
'/student/courses/payment-success' - CoursePaymentSuccess
```

### Step 4: Update Navigation
- Add "Courses" menu item to AdminLayout
- Add "Courses" menu item to StudentLayout
- Add "My Courses" to StudentLayout

### Step 5: Payment Integration
- Configure STRIPE_SECRET_KEY environment variable
- Test payment flow end-to-end
- Verify enrollment creation after payment

## 🎯 KEY FEATURES TO IMPLEMENT

### Course Creation Flow (Admin)
1. Basic details (title, description, category, exam type)
2. Thumbnail upload with compression
3. Course type selection (free/paid)
4. Payment settings (price, discount)
5. Video management:
   - Upload videos to storage
   - Add video metadata (title, description, duration)
   - Reorder videos
   - Enable/disable videos

### Student Enrollment Flow
1. Browse courses with filters
2. View course details
3. Fill bio-data form (mandatory)
4. For FREE courses:
   - Click "Enroll Now"
   - Create enrollment directly
   - Redirect to course player
5. For PAID courses:
   - Click "Buy Now"
   - Create Stripe checkout session
   - Redirect to Stripe payment page
   - After payment, verify and create enrollment
   - Redirect to success page
   - Access course player

### Video Player Features
- Secure video playback
- Progress tracking
- Auto-save progress
- Mark as completed
- Next video navigation
- Access control (only enrolled users)

## 🔒 SECURITY CONSIDERATIONS

### Video Protection
- Check enrollment before allowing video access
- Use RLS policies to enforce access control
- Implement content protection features from existing TopicViewer

### Payment Security
- All payment logic in edge functions
- Never expose Stripe secret key to client
- Verify payment status before granting access
- Use Supabase service role for enrollment creation

## 📊 ADMIN DASHBOARD ENHANCEMENTS

Add course statistics to admin dashboard:
- Total courses (free/paid)
- Total enrollments
- Total revenue from courses
- Recent enrollments
- Popular courses

## 🎨 UI/UX GUIDELINES

### Design Consistency
- Use existing color scheme (primary blue, secondary green)
- Follow shadcn/ui component patterns
- Maintain responsive design (mobile + desktop)
- Use semantic tokens from index.css

### User Experience
- Clear FREE/PAID labels
- Back button on all pages
- Loading states for all async operations
- Error handling with toast notifications
- Confirmation dialogs for destructive actions

## 🧪 TESTING CHECKLIST

### Admin Testing
- [ ] Create course category
- [ ] Create exam type
- [ ] Create free course
- [ ] Create paid course with discount
- [ ] Upload course videos
- [ ] Edit course details
- [ ] Disable/enable course
- [ ] View enrollments
- [ ] View revenue

### Student Testing
- [ ] Browse courses
- [ ] Filter by category/exam type
- [ ] View course details
- [ ] Fill bio-data form
- [ ] Enroll in free course
- [ ] Purchase paid course
- [ ] Verify payment
- [ ] Access course videos
- [ ] Track progress
- [ ] View my courses

### Payment Testing
- [ ] Create checkout session
- [ ] Complete payment on Stripe
- [ ] Verify payment callback
- [ ] Check enrollment creation
- [ ] Verify course access granted

## 🚀 DEPLOYMENT NOTES

### Environment Variables Required
```
STRIPE_SECRET_KEY=sk_test_... (or sk_live_...)
```

### Supabase Configuration
- Ensure edge functions are deployed
- Verify storage bucket permissions
- Check RLS policies are active

### Post-Deployment Steps
1. Create initial course categories (SSC, Banking, etc.)
2. Create initial exam types (Prelims, Mains, etc.)
3. Test complete flow with test course
4. Configure Stripe webhook (optional, for production)

## 📝 NOTES

- Course videos can be uploaded to Supabase storage or use external URLs
- Video duration should be calculated and stored
- Discount codes can be validated in bio-data form
- Course progress is calculated as (completed videos / total videos) * 100
- Revenue tracking uses completed orders only

## 🔗 INTEGRATION POINTS

### Existing Features
- Uses existing auth system (AuthContext)
- Follows existing layout patterns (AdminLayout, StudentLayout)
- Uses existing UI components (shadcn/ui)
- Integrates with existing payment infrastructure

### New Features
- Separate from existing content management (subjects/chapters/topics)
- Independent enrollment system
- Dedicated video player for courses
- Course-specific progress tracking

## ⚠️ IMPORTANT REMINDERS

1. **Do NOT break existing features** - Course module is completely separate
2. **Follow role-based access** - Admin, Co-Admin, Student permissions
3. **Implement content protection** - Use existing security measures
4. **Test payment flow thoroughly** - Money is involved
5. **Validate all user inputs** - Especially bio-data form
6. **Handle errors gracefully** - Show user-friendly messages
7. **Optimize for mobile** - Many students use mobile devices

## 📞 SUPPORT

For issues or questions:
- Check database logs: `supabase_get_logs`
- Check edge function logs for payment issues
- Verify RLS policies if access denied
- Check enrollment status in database

---

**Status**: Core infrastructure complete, UI implementation in progress
**Next Steps**: Complete remaining pages and test end-to-end flow
