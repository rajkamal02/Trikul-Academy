# TRIKUL ACADEMY - Study Platform

A secure personal study platform for maintaining and updating study materials with comprehensive content protection measures.

## Features

### Authentication & Authorization
- Username + password authentication
- Role-based access control (Admin/Student)
- First registered user automatically becomes admin
- Secure session management

### Admin Panel
- **Dashboard**: Overview of all content and user statistics
- **Content Management**: 
  - Create and manage Subjects
  - Organize Chapters within subjects
  - Create Topics with videos and PDFs
  - Enable/disable content visibility
  - Drag-and-drop ordering
- **User Management**: View and manage user roles
- **Motivational Content**: Update STUDY STRATEGY SUCCESS section

### Student Panel
- **Dashboard**: Personalized learning overview with motivational content
- **Browse Content**: Hierarchical navigation (Subjects → Chapters → Topics)
- **Protected Video Player**: YouTube videos with security features
- **Secure PDF Viewer**: Protected PDF viewing
- **Bookmarks**: Save favorite topics for quick access
- **Progress Tracking**: Mark topics as completed
- **Search**: Find content across all materials
- **Recently Accessed**: Quick access to recent topics

### Security Features
- **Content Protection**:
  - Dynamic watermarks (username, email, timestamp)
  - Disabled right-click and context menu
  - Keyboard shortcut blocking (PrintScreen, Ctrl+S, Ctrl+P, F12, etc.)
  - DevTools detection with auto-pause
  - Screen recording detection
  - Tab switch blur
  - Copy/paste prevention
  - Print prevention
  
- **Activity Logging**:
  - Track all user actions
  - Log security violations
  - Monitor suspicious activity
  - Auto-logout after repeated violations

## Technology Stack

- **Frontend**: React 18 + TypeScript
- **UI Framework**: shadcn/ui + Tailwind CSS
- **Routing**: React Router v7
- **Backend**: Supabase (PostgreSQL + Auth + Storage)
- **Build Tool**: Vite
- **State Management**: React Context + Hooks

## Getting Started

### Prerequisites
- Node.js 18+ and pnpm
- Supabase account (automatically configured)

### Installation

1. The application is already set up and configured
2. Database schema is automatically created
3. Environment variables are configured

### First Time Setup

1. **Register First Admin**:
   - Navigate to the login page
   - Click "Sign Up"
   - Enter a username (letters, numbers, underscore only)
   - Enter a password (minimum 6 characters)
   - The first user to register becomes admin automatically

2. **Add Content as Admin**:
   - Login with admin credentials
   - Navigate to "Subjects" to create subjects
   - Click on a subject to add chapters
   - Click on a chapter to add topics
   - Add videos (YouTube URLs) and PDFs to topics

3. **Student Access**:
   - Students can register and login
   - Browse available content
   - Watch videos and view PDFs with security protection
   - Bookmark favorite topics
   - Track learning progress

## User Guide

### For Admins

#### Creating Content Structure
1. **Create Subject**: Admin → Subjects → Add Subject
2. **Add Chapters**: Click on subject → Add Chapter
3. **Add Topics**: Click on chapter → Add Topic
4. **Add Content**: Select topic → Add Video/PDF

#### Managing Users
- Navigate to Admin → Users
- View all registered users
- Change user roles (Student ↔ Admin)

#### Updating Motivational Content
- Navigate to Admin → Motivational Content
- Add/edit/delete motivational messages
- Set display order and active status

### For Students

#### Browsing Content
1. Login to student dashboard
2. Click "Browse Content"
3. Expand subjects and chapters
4. Click on topics to view content

#### Watching Protected Videos
- Videos include security watermarks
- Right-click and keyboard shortcuts are disabled
- DevTools detection is active
- Screen recording triggers warnings

#### Managing Bookmarks
- Click bookmark icon on any topic
- Access bookmarks from sidebar menu
- Quick access to saved topics

#### Tracking Progress
- Click "Mark Complete" on finished topics
- View completion stats on dashboard
- Recently accessed topics shown on dashboard

## Security Warnings

⚠️ **Important Security Notices**:
- Screen recording and screenshots are strictly prohibited
- Violations are logged and tracked
- Multiple violations result in automatic logout
- All activity is monitored for security purposes

## Database Schema

### Tables
- `profiles`: User information and roles
- `subjects`: Top-level content organization
- `chapters`: Subject subdivisions
- `topics`: Individual learning units
- `videos`: YouTube video links
- `pdfs`: PDF document links
- `bookmarks`: User saved topics
- `progress`: Learning progress tracking
- `activity_logs`: User activity and security events
- `motivational_content`: STUDY STRATEGY SUCCESS content

### Storage
- `app-915j0x0mrvup_content_images`: Image storage bucket

## API Endpoints

All API functions are available in `src/db/api.ts`:
- Profile management
- Content CRUD operations
- Bookmark management
- Progress tracking
- Activity logging
- Search functionality

## Development Notes

### Adding New Features
1. Update database schema via migrations
2. Add TypeScript types in `src/types/types.ts`
3. Create API functions in `src/db/api.ts`
4. Build UI components
5. Update routes in `src/routes.tsx`

### Security Considerations
- All content viewing is logged
- Security violations trigger warnings
- Watermarks are dynamically generated
- Multiple layers of content protection

## Troubleshooting

### Login Issues
- Ensure username contains only letters, numbers, and underscores
- Password must be at least 6 characters
- Check browser console for errors

### Content Not Showing
- Verify content is enabled in admin panel
- Check user role permissions
- Ensure proper content hierarchy (Subject → Chapter → Topic)

### Security Warnings
- Close DevTools if open
- Stop any screen recording software
- Disable browser extensions that may interfere
- Use a standard browser (Chrome, Firefox, Edge)

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review activity logs in admin panel
3. Verify database permissions
4. Check browser console for errors

## License

© 2026 TRIKUL ACADEMY - All Rights Reserved

---

**STUDY STRATEGY SUCCESS** 🎓
