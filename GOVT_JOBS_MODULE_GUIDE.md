# Latest Govt Jobs Module - Complete Guide

## Overview

The Latest Govt Jobs module is a new feature added to TRIKOL ACADEMY that allows administrators to share government job notifications with students. The module includes a feature toggle, role-based permissions, and a simple, beginner-friendly interface.

## Features

### 1. Feature Toggle
- **Location**: Admin Settings (via database)
- **Setting Key**: `enable_govt_jobs_module`
- **Default**: Disabled (`false`)
- **Behavior**:
  - When disabled: No one sees the module (admin, co-admin, or student)
  - When enabled: Visible based on role and permissions

### 2. Role-Based Access

#### Admin
- Always has full access when module is enabled
- Can create, edit, and delete categories
- Can create, edit, and delete job items
- Can enable/disable the module

#### Co-Admin
- Requires specific permission: `can_manage_jobs`
- If permission granted: Same access as admin
- If permission not granted: Cannot see or access the module
- Permission can be set in Users Management page

#### Student
- Read-only access when module is enabled
- Can view all categories and job items
- Can click "Apply / View" to open official job links in new tab
- Cannot create, edit, or delete anything

### 3. Data Structure

#### Categories (govt_job_categories)
- Unlimited categories can be created
- Each category has:
  - `name_hi`: Hindi name (optional)
  - `name_en`: English name (optional)
  - At least one name (Hindi or English) is required
- Examples:
  - State-wise: MP, UP, Delhi, Rajasthan
  - Exam-wise: SSC, Railway, Police, Banking
  - Location-wise: Bhopal, Indore, Mumbai

#### Job Items (govt_job_items)
- Unlimited jobs per category
- Each job has:
  - `job_title_hi`: Hindi title (optional)
  - `job_title_en`: English title (optional)
  - `official_link`: URL to official notification (required)
  - `publish_date`: Date of publication (optional, defaults to today)
  - At least one title (Hindi or English) is required

## User Interface

### Admin/Co-Admin Interface (`/admin/jobs`)

#### Layout
- **Left Panel**: Category List
  - Add Category button
  - List of all categories
  - Click to select a category
  - Edit and Delete buttons for each category

- **Right Panel**: Jobs List for Selected Category
  - Add Job button (only when category is selected)
  - Table showing:
    - Job Title (English/Hindi)
    - Publish Date
    - Open Link button
    - Edit and Delete buttons

#### Module Toggle
- Switch at the top right to enable/disable the entire module
- Changes take effect immediately

#### Add/Edit Category Dialog
- Fields:
  - Name (Hindi) - optional
  - Name (English) - optional
- Validation: At least one name required
- Save button

#### Add/Edit Job Dialog
- Fields:
  - Job Title (Hindi) - optional
  - Job Title (English) - optional
  - Official Link - required, must be valid URL
  - Publish Date - optional, defaults to today
- Validation:
  - At least one title required
  - Valid URL format required
- Save button

### Student Interface (`/student/jobs`)

#### Layout
- Category cards displayed vertically
- Each card shows:
  - Category name (in selected language)
  - List of jobs in that category
  - Each job shows:
    - Job title (in selected language)
    - Publish date
    - "Apply / View" button

#### Behavior
- Clicking "Apply / View" opens the official link in a new tab
- If module is disabled: Shows "Module Not Available" message
- If no categories: Shows "No Jobs Available" message
- Disclaimer at bottom about verifying details on official website

## Database Schema

### Tables Created

#### govt_job_categories
```sql
- id: UUID (primary key)
- name_hi: TEXT (Hindi name)
- name_en: TEXT (English name)
- created_at: TIMESTAMPTZ
- updated_at: TIMESTAMPTZ
```

#### govt_job_items
```sql
- id: UUID (primary key)
- category_id: UUID (foreign key to govt_job_categories)
- job_title_hi: TEXT (Hindi title)
- job_title_en: TEXT (English title)
- official_link: TEXT (required)
- publish_date: DATE (defaults to current date)
- created_at: TIMESTAMPTZ
- updated_at: TIMESTAMPTZ
```

### Permissions

#### co_admin_permissions table
- Added column: `can_manage_jobs` (BOOLEAN, default false)

### Settings

#### website_settings table
- Added row: `enable_govt_jobs_module` = 'false'

### Row Level Security (RLS)

#### Categories
- **SELECT**: Anyone can read (public)
- **INSERT/UPDATE/DELETE**: Admin or co-admin with `can_manage_jobs` permission

#### Job Items
- **SELECT**: Anyone can read (public)
- **INSERT/UPDATE/DELETE**: Admin or co-admin with `can_manage_jobs` permission

## API Functions

All functions are in `/src/db/api.ts`:

### Category Functions
- `getAllGovtJobCategories()`: Get all categories
- `getGovtJobCategory(id)`: Get single category
- `createGovtJobCategory(category)`: Create new category
- `updateGovtJobCategory(id, updates)`: Update category
- `deleteGovtJobCategory(id)`: Delete category (cascades to job items)

### Job Item Functions
- `getGovtJobItemsByCategory(categoryId)`: Get all jobs in a category
- `getAllGovtJobCategoriesWithItems()`: Get categories with their job items
- `createGovtJobItem(item)`: Create new job item
- `updateGovtJobItem(id, updates)`: Update job item
- `deleteGovtJobItem(id)`: Delete job item

### Settings Functions
- `getWebsiteSetting(key)`: Get setting value
- `updateWebsiteSetting(key, value)`: Update setting value

## How to Use

### For Admin

#### 1. Enable the Module
1. Go to `/admin/jobs`
2. Toggle "Enable Module" switch to ON
3. Module is now visible to students

#### 2. Create Categories
1. Click "Add" button in Categories section
2. Enter Hindi and/or English name
3. Click "Save Category"
4. Category appears in the list

#### 3. Add Jobs to Category
1. Click on a category to select it
2. Click "Add Job" button in Jobs section
3. Fill in the form:
   - Job Title (Hindi and/or English)
   - Official Link (required)
   - Publish Date (optional)
4. Click "Save Job"
5. Job appears in the table

#### 4. Edit/Delete
- Click Edit icon to modify category or job
- Click Delete icon to remove (confirmation required)
- Deleting a category removes all its jobs

### For Co-Admin

#### 1. Get Permission
- Admin must grant "Manage Latest Jobs" permission
- Set in Users Management page

#### 2. Access Module
- If permission granted: Same as admin
- If not granted: Menu item won't appear

### For Students

#### 1. View Jobs
1. Go to `/student/jobs` or click "Latest Jobs" in menu
2. Browse categories and jobs
3. Click "Apply / View" to open official link

#### 2. Language Support
- Interface shows titles in selected language (Hindi/English)
- Falls back to available language if preferred not available

## Security Features

### Permission Checking
- AdminLayout filters menu items based on permissions
- JobsManagement page checks permissions on load
- Database RLS policies enforce access control
- API functions respect role-based access

### URL Validation
- Official links must be valid URLs
- Validated on frontend before submission
- Opens in new tab for security

### Data Validation
- At least one name/title required (Hindi or English)
- Official link is mandatory
- Publish date defaults to today if not provided

## Navigation

### Admin Menu
- Position: Between "Payments" and "Users"
- Icon: Briefcase
- Label: "Latest Jobs"
- Visible: Admin always, Co-admin with permission

### Student Menu
- Position: Between "Tests" and "Bookmarks"
- Icon: Briefcase
- Label: "Latest Jobs"
- Visible: Always (module status checked on page)

## Files Modified/Created

### Created Files
1. `/src/pages/admin/JobsManagement.tsx` - Admin interface
2. `/src/pages/student/StudentJobsView.tsx` - Student interface
3. Database migration for tables and permissions

### Modified Files
1. `/src/types/types.ts` - Added new interfaces
2. `/src/db/api.ts` - Added API functions
3. `/src/routes.tsx` - Added new routes
4. `/src/components/layouts/AdminLayout.tsx` - Added menu item with permission check
5. `/src/components/layouts/StudentLayout.tsx` - Added menu item
6. `/src/pages/admin/UsersManagement.tsx` - Added permission checkbox

## Testing Checklist

### Admin Testing
- [ ] Enable/disable module toggle works
- [ ] Create category with Hindi name only
- [ ] Create category with English name only
- [ ] Create category with both names
- [ ] Edit category
- [ ] Delete category (confirms and removes jobs)
- [ ] Add job to category
- [ ] Edit job
- [ ] Delete job
- [ ] Open official link in new tab

### Co-Admin Testing
- [ ] Without permission: Menu item not visible
- [ ] Grant permission in Users Management
- [ ] With permission: Menu item visible
- [ ] Can perform all admin actions
- [ ] Revoke permission: Menu item disappears

### Student Testing
- [ ] Module disabled: Shows "Module Not Available"
- [ ] Module enabled: Shows categories and jobs
- [ ] Click "Apply / View" opens link in new tab
- [ ] Language toggle shows correct titles
- [ ] No categories: Shows "No Jobs Available"
- [ ] Empty category: Shows "No jobs in this category"

### Security Testing
- [ ] Co-admin without permission cannot access `/admin/jobs`
- [ ] Students cannot access admin interface
- [ ] Invalid URLs are rejected
- [ ] Empty titles are rejected
- [ ] Database RLS policies work correctly

## Troubleshooting

### Module Not Visible
- Check if module is enabled in database
- Check user role and permissions
- Verify navigation menu is updated

### Permission Issues
- Verify co-admin has `can_manage_jobs` permission
- Check database RLS policies
- Ensure profile includes permissions object

### Jobs Not Showing
- Verify category is selected
- Check if jobs exist in database
- Ensure module is enabled for students

### Link Not Opening
- Verify URL format is correct
- Check browser popup blocker
- Ensure target="_blank" is set

## Future Enhancements

Possible improvements:
1. Search and filter jobs
2. Job expiry dates
3. Email notifications for new jobs
4. Job application tracking
5. Bookmark favorite jobs
6. Share jobs on social media
7. Download job details as PDF
8. Job categories with icons
9. Advanced filtering (by date, location, etc.)
10. Analytics dashboard for job views

## Support

For issues or questions:
1. Check this documentation
2. Review database schema
3. Check console for errors
4. Verify permissions and settings
5. Test with different roles

---

**Module Version**: 1.0  
**Last Updated**: 2026-01-19  
**Status**: Production Ready
