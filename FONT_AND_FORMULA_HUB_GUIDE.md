# Font Customization & Formula Calculator Hub - Complete Guide

## Overview

This document provides a comprehensive guide to the newly implemented Font Customization and Formula & Calculator Hub modules for TRIKOL ACADEMY.

---

## 1. Global Font & UI Customization

### Access
- **URL**: `/admin/font-settings`
- **Access Level**: Admin Only (hidden from Co-Admins and Students)

### Features

#### Font Customization
1. **Font Family**
   - 15 Google Fonts available
   - Options: Inter, Roboto, Open Sans, Lato, Montserrat, Poppins, Raleway, Ubuntu, Nunito, Playfair Display, Merriweather, PT Sans, Noto Sans, Source Sans Pro, Oswald
   - Fonts are dynamically loaded from Google Fonts

2. **Font Size**
   - Small (14px)
   - Medium (16px) - Default
   - Large (18px)
   - Extra Large (20px)

3. **Font Color**
   - Color picker with visual selection
   - Hex code input (#000000 format)
   - Real-time preview

4. **Font Weight**
   - Normal (400)
   - Medium (500)
   - Semi Bold (600)
   - Bold (700)

5. **Font Style**
   - Normal
   - Italic

#### Live Preview
- Real-time preview of font settings
- Sample text with different sizes
- Preview of greeting message
- Current settings display

#### Greeting Message
- Customizable welcome message
- Displayed on Admin Dashboard
- Supports multi-line text
- Default: "Welcome to TRIKOL ACADEMY"

#### Admin Dashboard Enhancements
- **Real-time Clock**: Updates every second
- **Date Display**: Full date format (e.g., "Monday, January 19, 2026")
- **Time Display**: 24-hour format (HH:mm:ss)
- **Greeting Card**: Shows customized greeting message

### How to Use

1. Navigate to `/admin/font-settings`
2. Select desired font family from dropdown
3. Choose font size
4. Pick font color using color picker or enter hex code
5. Select font weight and style
6. Edit greeting message if desired
7. Click "Show Preview" to see changes
8. Click "Save Settings" to apply globally
9. Refresh the page to see changes applied

### Technical Details
- Settings stored in `website_design_settings` table
- Global application via `FontProvider` context
- Google Fonts loaded dynamically
- CSS custom properties for styling

---

## 2. Formula & Calculator Hub

### Access Levels

#### Admin
- **URL**: `/admin/formula-hub`
- **Permissions**: Full CRUD access to all features

#### Co-Admin
- **URL**: `/admin/formula-hub`
- **Permissions**: Access based on `can_manage_formula_hub` permission
- **Setup**: Admin must enable this permission in User Management

#### Student
- **URL**: `/student/formula-hub`
- **Permissions**: Read-only (view formulas, use calculators)

---

## 3. Admin/Co-Admin Features

### Category Management

#### Create Category
1. Click "Add Category" button
2. Fill in:
   - Name (English) - Required
   - Name (Hindi) - Optional
   - Description - Optional
   - Enabled toggle
3. Click "Save"

#### Edit Category
1. Click edit icon on category card
2. Modify fields
3. Click "Save"

#### Delete Category
1. Click delete icon on category card
2. Confirm deletion
3. **Warning**: All formulas and calculators in this category will be deleted

### Formula Management

#### Create Formula
1. Select a category
2. Go to "Formulas" tab
3. Click "Add Formula"
4. Fill in:
   - Title (English) - Required
   - Title (Hindi) - Optional
   - Formula Content (English) - Required
   - Formula Content (Hindi) - Optional (with voice input icon)
   - Explanation (English) - Optional
   - Explanation (Hindi) - Optional
   - Image URL - Optional
   - Enabled toggle
5. Click "Save"

#### Voice Input (Hindi)
- Click microphone icon next to Hindi content field
- Feature placeholder for future voice-to-text integration

#### Edit/Delete Formula
- Use edit/delete buttons on formula cards
- Changes apply immediately

### Calculator Management

#### Calculator Types

1. **Simple Calculator**
   - Basic arithmetic operations
   - Coming soon placeholder

2. **Scientific Calculator**
   - Advanced mathematical functions
   - Coming soon placeholder

3. **Custom Formula Calculator**
   - Admin-defined input fields
   - Custom JavaScript formula logic
   - Instant calculation results

#### Create Custom Calculator
1. Select a category
2. Go to "Calculators" tab
3. Click "Add Calculator"
4. Fill in:
   - Name (English) - Required
   - Name (Hindi) - Optional
   - Description - Optional
   - Calculator Type: Select "Custom Formula Calculator"
5. Add Input Fields:
   - Click "Add Field"
   - Enter field name (e.g., "length")
   - Enter label (e.g., "Length")
   - Enter Hindi label (optional)
   - Repeat for all required inputs
6. Enter Formula Logic:
   - JavaScript expression
   - Use field names as variables
   - Example: `return length * width;`
7. Toggle settings:
   - Enabled
   - Allow in Tests
8. Click "Save"

#### Formula Logic Examples

**Area of Rectangle**:
```javascript
return length * width;
```

**Pythagorean Theorem**:
```javascript
return Math.sqrt(a * a + b * b);
```

**Quadratic Formula**:
```javascript
const discriminant = b * b - 4 * a * c;
if (discriminant < 0) return "No real roots";
return (-b + Math.sqrt(discriminant)) / (2 * a);
```

**Speed Calculation**:
```javascript
return distance / time;
```

---

## 4. Student Features

### Browse Categories
1. Navigate to `/student/formula-hub`
2. View all enabled categories
3. Click on a category to view its content

### View Formulas
1. Select a category
2. Go to "Formulas" tab
3. View formula details:
   - Title (in selected language)
   - Formula content
   - Explanation (if available)
   - Image (if available)

### Use Calculators
1. Select a category
2. Go to "Calculators" tab
3. Click "Open Calculator" on desired calculator
4. Enter values in input fields
5. Click "Calculate"
6. View result

### Search Functionality
- Search bar at top of page
- Searches across:
  - Formula titles (English & Hindi)
  - Formula content (English & Hindi)
  - Calculator names (English & Hindi)
  - Calculator descriptions

### Language Support
- Interface respects user's language preference
- Automatically displays Hindi content when Hindi is selected
- Falls back to English if Hindi content not available

---

## 5. Permission Management

### Enable Formula Hub for Co-Admin

1. Login as Admin
2. Navigate to `/admin/users`
3. Find the Co-Admin user
4. Click "Edit Permissions"
5. Check "Manage Formula Hub" checkbox
6. Click "Save"

### Permission Effects
- **Enabled**: Co-Admin can access `/admin/formula-hub` and manage all content
- **Disabled**: Co-Admin cannot see Formula Hub in navigation

---

## 6. Database Schema

### Tables

#### website_design_settings
```sql
- id (UUID, Primary Key)
- font_family (VARCHAR)
- font_size (VARCHAR)
- font_color (VARCHAR)
- font_weight (VARCHAR)
- font_style (VARCHAR)
- greeting_message (TEXT)
- created_at (TIMESTAMPTZ)
- updated_at (TIMESTAMPTZ)
```

#### formula_categories
```sql
- id (UUID, Primary Key)
- name (VARCHAR, Required)
- name_hindi (VARCHAR)
- description (TEXT)
- display_order (INT)
- is_enabled (BOOLEAN)
- created_by (UUID, Foreign Key)
- created_at (TIMESTAMPTZ)
- updated_at (TIMESTAMPTZ)
```

#### formulas
```sql
- id (UUID, Primary Key)
- category_id (UUID, Foreign Key)
- title (VARCHAR, Required)
- title_hindi (VARCHAR)
- content (TEXT, Required)
- content_hindi (TEXT)
- explanation (TEXT)
- explanation_hindi (TEXT)
- image_url (TEXT)
- display_order (INT)
- is_enabled (BOOLEAN)
- created_by (UUID, Foreign Key)
- created_at (TIMESTAMPTZ)
- updated_at (TIMESTAMPTZ)
```

#### calculators
```sql
- id (UUID, Primary Key)
- category_id (UUID, Foreign Key)
- name (VARCHAR, Required)
- name_hindi (VARCHAR)
- description (TEXT)
- calculator_type (VARCHAR: 'simple', 'scientific', 'custom')
- input_fields (JSONB)
- formula_logic (TEXT)
- is_enabled (BOOLEAN)
- allow_in_tests (BOOLEAN)
- display_order (INT)
- created_by (UUID, Foreign Key)
- created_at (TIMESTAMPTZ)
- updated_at (TIMESTAMPTZ)
```

### RLS Policies

#### Admin
- Full CRUD access to all tables

#### Co-Admin
- CRUD access based on `can_manage_formula_hub` permission

#### Student
- Read-only access to enabled content only

---

## 7. API Functions

### Font Settings
- `getWebsiteDesignSettings()` - Get current settings
- `updateWebsiteDesignSettings(settings)` - Update settings

### Formula Categories
- `getFormulaCategories()` - Get all categories
- `getFormulaCategoriesWithContent()` - Get categories with counts
- `getFormulaCategory(id)` - Get single category
- `createFormulaCategory(category)` - Create new category
- `updateFormulaCategory(id, updates)` - Update category
- `deleteFormulaCategory(id)` - Delete category

### Formulas
- `getFormulasByCategory(categoryId)` - Get formulas by category
- `getFormula(id)` - Get single formula
- `createFormula(formula)` - Create new formula
- `updateFormula(id, updates)` - Update formula
- `deleteFormula(id)` - Delete formula

### Calculators
- `getCalculatorsByCategory(categoryId)` - Get calculators by category
- `getCalculator(id)` - Get single calculator
- `createCalculator(calculator)` - Create new calculator
- `updateCalculator(id, updates)` - Update calculator
- `deleteCalculator(id)` - Delete calculator

---

## 8. Best Practices

### For Admins

1. **Font Settings**
   - Test font changes with preview before saving
   - Choose readable fonts for educational content
   - Maintain good contrast between text and background
   - Keep greeting message concise and welcoming

2. **Formula Management**
   - Always provide English content (required)
   - Add Hindi translations for better accessibility
   - Include explanations for complex formulas
   - Use clear, descriptive titles
   - Add images for visual learners

3. **Calculator Management**
   - Test formula logic before enabling
   - Provide clear input labels
   - Use meaningful field names
   - Add descriptions to explain calculator purpose
   - Enable "Allow in Tests" only for appropriate calculators

### For Students

1. **Using Formulas**
   - Switch language preference for bilingual content
   - Use search to quickly find specific formulas
   - Bookmark important categories for quick access

2. **Using Calculators**
   - Fill all required fields before calculating
   - Double-check input values
   - Understand the formula being used
   - Use calculators as learning tools, not just for answers

---

## 9. Troubleshooting

### Font Changes Not Appearing
- **Solution**: Refresh the page after saving settings
- Font settings are applied on page load

### Calculator Not Working
- **Check**: All required input fields are filled
- **Check**: Formula logic is valid JavaScript
- **Check**: Calculator is enabled

### Permission Issues
- **Check**: User role (Admin/Co-Admin/Student)
- **Check**: Co-Admin has `can_manage_formula_hub` permission enabled
- **Check**: Content is enabled (not hidden)

### Content Not Visible to Students
- **Check**: Category is enabled
- **Check**: Formula/Calculator is enabled
- **Check**: RLS policies are correctly applied

---

## 10. Future Enhancements

### Planned Features
1. Voice-to-text input for Hindi content
2. Simple calculator implementation
3. Scientific calculator implementation
4. Formula image upload from device
5. Calculator history/saved calculations
6. Export formulas as PDF
7. Formula sharing between students
8. Calculator usage analytics

---

## 11. Support

For technical issues or questions:
1. Check this documentation first
2. Review error messages in browser console
3. Verify database permissions
4. Check user role and permissions
5. Contact system administrator

---

## 12. Summary

The Font Customization and Formula & Calculator Hub modules provide:

✅ **Global Font Control**: Customize entire website appearance
✅ **Bilingual Support**: English and Hindi throughout
✅ **Role-Based Access**: Proper permissions for Admin, Co-Admin, Student
✅ **Flexible Formula Management**: Unlimited categories and formulas
✅ **Custom Calculators**: Admin-defined logic for any calculation
✅ **Student-Friendly**: Clean, intuitive interface
✅ **Mobile Responsive**: Works on all devices
✅ **Secure**: RLS policies enforce proper access control

---

**Version**: 1.0
**Last Updated**: January 19, 2026
**Status**: Production Ready 🚀
