# Latest Govt Jobs Module - Quick Reference

## Quick Start

### Enable the Module (Admin Only)
1. Go to `/admin/jobs`
2. Toggle "Enable Module" switch to ON

### Add a Category
1. Click "Add" in Categories section
2. Enter name (Hindi and/or English)
3. Click "Save Category"

### Add a Job
1. Select a category
2. Click "Add Job"
3. Fill in:
   - Job Title (Hindi/English)
   - Official Link (required)
   - Publish Date (optional)
4. Click "Save Job"

### Grant Co-Admin Permission
1. Go to `/admin/users`
2. Create or edit co-admin
3. Check "Manage Latest Jobs" permission
4. Save

## Key URLs

- **Admin Interface**: `/admin/jobs`
- **Student Interface**: `/student/jobs`
- **User Management**: `/admin/users`

## Database Tables

- `govt_job_categories` - Job categories
- `govt_job_items` - Individual job postings
- `co_admin_permissions.can_manage_jobs` - Permission flag
- `website_settings.enable_govt_jobs_module` - Feature toggle

## Access Control

| Role | Access | Condition |
|------|--------|-----------|
| Admin | Full | Always (when module enabled) |
| Co-Admin | Full | Requires `can_manage_jobs` permission |
| Student | Read-only | Module must be enabled |

## Validation Rules

### Category
- At least one name (Hindi or English) required
- Both names optional but one must be provided

### Job Item
- At least one title (Hindi or English) required
- Official link is mandatory
- Link must be valid URL format
- Publish date optional (defaults to today)

## Common Tasks

### Disable Module Temporarily
1. Go to `/admin/jobs`
2. Toggle "Enable Module" to OFF
3. Students will see "Module Not Available"

### Delete Category with Jobs
1. Select category
2. Click Delete icon
3. Confirm deletion
4. All jobs in category are also deleted

### Change Job Link
1. Select category
2. Find job in table
3. Click Edit icon
4. Update official link
5. Click "Save Job"

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Menu not visible | Check module enabled + permissions |
| Can't add job | Select a category first |
| Link won't open | Check URL format (must include https://) |
| Permission denied | Admin must grant "Manage Latest Jobs" |

## API Functions (for developers)

```typescript
// Categories
getAllGovtJobCategories()
createGovtJobCategory({ name_hi, name_en })
updateGovtJobCategory(id, updates)
deleteGovtJobCategory(id)

// Jobs
getGovtJobItemsByCategory(categoryId)
createGovtJobItem({ category_id, job_title_hi, job_title_en, official_link, publish_date })
updateGovtJobItem(id, updates)
deleteGovtJobItem(id)

// Settings
getWebsiteSetting('enable_govt_jobs_module')
updateWebsiteSetting('enable_govt_jobs_module', 'true')
```

## Example Data

### Sample Categories
```
State-wise:
- Madhya Pradesh / मध्य प्रदेश
- Uttar Pradesh / उत्तर प्रदेश
- Delhi / दिल्ली

Exam-wise:
- SSC / एसएससी
- Railway / रेलवे
- Police / पुलिस
```

### Sample Job
```
Title (Hindi): पुलिस कांस्टेबल भर्ती 2026
Title (English): Police Constable Recruitment 2026
Link: https://mponline.gov.in/police-recruitment-2026
Date: 2026-01-19
```

## Best Practices

1. **Always provide both Hindi and English** for better accessibility
2. **Use official government URLs** only
3. **Update publish date** to actual notification date
4. **Delete expired jobs** regularly
5. **Organize categories logically** (by state, exam type, or department)
6. **Test links** before publishing
7. **Keep titles concise** and clear
8. **Use consistent naming** across categories

## Security Notes

- All links open in new tab for security
- Students cannot modify any data
- Co-admins need explicit permission
- Database RLS policies enforce access control
- URL validation prevents invalid links

---

For detailed documentation, see `GOVT_JOBS_MODULE_GUIDE.md`
