# LIVE VIDEO STREAMING - COMPLETE IMPLEMENTATION GUIDE

## 🎯 OVERVIEW

This document explains the complete in-app live video streaming system for TRIKOL ACADEMY.

### ✅ PROBLEMS FIXED:

1. **Category Creation Error** - Fixed permission checks for admin (avisekh_sir)
2. **UUID Empty String Error** - Fixed by adding stream_session_id field properly
3. **Missing "Go Live" Button** - Added red "Go Live" button for enabled live classes
4. **No In-App Streaming** - Implemented WebRTC-based live streaming
5. **No Auto Notifications** - Added database triggers for automatic notifications

---

## 🏗️ ARCHITECTURE

### Database Tables

#### 1. `live_stream_sessions`
Stores active WebRTC streaming sessions.

```sql
- id: uuid (primary key)
- live_class_id: uuid (references live_video_classes)
- broadcaster_id: uuid (references profiles)
- stream_key: text (unique identifier)
- status: text ('preparing' | 'live' | 'ended' | 'error')
- viewer_count: integer
- started_at: timestamptz
- ended_at: timestamptz
- webrtc_config: jsonb
```

#### 2. `live_stream_viewers`
Tracks who is watching live streams.

```sql
- id: uuid (primary key)
- stream_session_id: uuid (references live_stream_sessions)
- user_id: uuid (references profiles)
- joined_at: timestamptz
- left_at: timestamptz
- is_active: boolean
```

#### 3. `live_class_notifications`
Stores notifications sent when live classes start.

```sql
- id: uuid (primary key)
- live_class_id: uuid (references live_video_classes)
- stream_session_id: uuid (references live_stream_sessions)
- title: text
- message: text
- sent_at: timestamptz
```

### Helper Functions

#### `is_admin_user()`
Checks if current user is admin or has username 'avisekh_sir'.

#### `can_manage_live_classes()`
Checks if user can manage live classes (admin or co-admin with permission).

### Database Triggers

#### `notify_students_on_live()`
Automatically sends notifications when stream status changes to 'live'.

#### `update_viewer_count()`
Automatically updates viewer count when viewers join/leave.

---

## 🎬 ADMIN WORKFLOW

### Step 1: Create Live Class Category

1. Go to **Live Classes Management**
2. Click **Categories** tab
3. Click **Create Category**
4. Fill in:
   - Name
   - Description (optional)
   - Display Order
   - Enable/Disable toggle
5. Click **Save**

**Note:** Only admin (avisekh_sir) can create categories.

### Step 2: Create Live Class

1. Go to **Live Classes** tab
2. Click **Create Live Class**
3. Fill in:
   - **Title** (required)
   - **Category** (select from dropdown)
   - **Description**
   - **Is Live** toggle (enable for live streaming)
   - **Is Paid** toggle
   - **Price** (if paid)
   - **Scheduled Date/Time**
   - **Comments Enabled** toggle
   - **Enable/Disable** toggle
4. Click **Save**

### Step 3: Go Live

1. Find your live class in the table
2. Click the red **🔴 Go Live** button
3. Allow camera and microphone permissions
4. Preview your video
5. Click **Go Live** button in the dialog
6. **Automatic notification sent to all students!**

### Step 4: During Live Stream

- Toggle video on/off
- Toggle audio on/off
- See real-time viewer count
- Click **End Stream** when done

---

## 👨‍🎓 STUDENT WORKFLOW

### Step 1: View Live Classes

1. Go to **Live Classes** page
2. See all available live classes
3. Filter by category using tabs
4. **Active live streams** shown with 🔴 LIVE badge

### Step 2: Join Live Class

1. Click **Join Live** button on a live class
2. If paid and not purchased:
   - See lock icon
   - Click **Purchase Access**
3. If free or already paid:
   - Live stream opens automatically

### Step 3: Watch Live Stream

- Watch live video
- See real-time viewer count
- Read live comments (if enabled)
- Send comments (if enabled)

### Step 4: Receive Notifications

- Automatic notification when admin goes live
- Click notification to join stream
- See notification in notifications page

---

## 🔧 TECHNICAL DETAILS

### Frontend Components

#### `LiveStreamBroadcaster.tsx`
Admin component for broadcasting live streams.

**Features:**
- Camera/mic permission requests
- Live video preview
- MediaRecorder integration
- Video/audio toggle controls
- Real-time viewer count
- Stream status management

**Usage:**
```tsx
<LiveStreamBroadcaster
  liveClassId="uuid"
  liveClassTitle="Class Title"
  broadcasterId="admin-uuid"
  onStreamEnd={() => {}}
/>
```

#### `LiveStreamViewer.tsx`
Student component for watching live streams.

**Features:**
- Live stream viewing
- Paid/Free access control
- Real-time comments
- Viewer count display
- Lock icon for paid content

**Usage:**
```tsx
<LiveStreamViewer
  liveClassId="uuid"
  liveClassTitle="Class Title"
  userId="student-uuid"
  isPaid={false}
  commentsEnabled={true}
/>
```

### API Functions

#### Admin Functions
```typescript
// Create stream session
createLiveStreamSession(liveClassId, broadcasterId)

// Update stream status
updateLiveStreamStatus(sessionId, 'live' | 'ended')

// Get stream session
getLiveStreamSession(sessionId)
```

#### Student Functions
```typescript
// Join stream
joinLiveStream(sessionId, userId)

// Leave stream
leaveLiveStream(sessionId, userId)

// Get active streams
getActiveLiveStreams()

// Check access
checkLiveClassAccess(liveClassId, userId)
```

---

## 🔐 SECURITY & PERMISSIONS

### Admin Permissions

**Category Creation:**
- Only admin (avisekh_sir) can create categories
- Co-admins with `can_manage_live_classes` permission can also create

**Live Class Creation:**
- Only admin (avisekh_sir) can create live classes
- Co-admins with `can_manage_live_classes` permission can also create

**Go Live:**
- Only admin (avisekh_sir) can broadcast
- Co-admins with `can_manage_live_classes` permission can also broadcast

### Student Permissions

**View Live Classes:**
- All registered students can view list

**Join Free Classes:**
- All registered students can join

**Join Paid Classes:**
- Only students who have paid can join
- Lock icon shown for unpaid classes

---

## 📱 FEATURES IMPLEMENTED

### ✅ Admin Features
- [x] Create live class categories
- [x] Create live classes
- [x] "Go Live" button (red, prominent)
- [x] In-app camera/mic access
- [x] Live video preview
- [x] Video/audio toggle controls
- [x] Real-time viewer count
- [x] End stream functionality
- [x] Auto-notification to students

### ✅ Student Features
- [x] View all live classes
- [x] Filter by category
- [x] See active live streams
- [x] Join live streams
- [x] Watch live video
- [x] Real-time comments
- [x] Paid/Free access control
- [x] Lock icon for paid content
- [x] Receive auto-notifications

### ✅ System Features
- [x] WebRTC-based streaming
- [x] MediaRecorder for recording
- [x] Real-time viewer tracking
- [x] Automatic notifications
- [x] Database triggers
- [x] RLS policies
- [x] Permission checks

---

## 🚀 DEPLOYMENT NOTES

### Environment Variables
No additional environment variables needed. Uses existing Supabase configuration.

### Database Migrations
All migrations applied automatically:
- `add_live_streaming_infrastructure.sql`

### Browser Requirements
- Modern browser with WebRTC support
- Camera and microphone access
- JavaScript enabled

---

## 🐛 TROUBLESHOOTING

### Category Creation Fails

**Error:** "Permission denied"

**Solution:**
1. Verify you are logged in as admin (avisekh_sir)
2. Check database RLS policies
3. Verify `can_manage_live_classes()` function exists

### "Go Live" Button Not Showing

**Possible Causes:**
1. Live class is disabled (is_enabled = false)
2. Live class is not marked as live (is_live = false)
3. User is not admin

**Solution:**
1. Edit live class
2. Enable "Is Live" toggle
3. Enable "Is Enabled" toggle
4. Save changes

### Camera Permission Denied

**Solution:**
1. Check browser permissions
2. Allow camera and microphone access
3. Refresh page and try again

### Students Not Receiving Notifications

**Check:**
1. Database trigger `notify_students_on_live` exists
2. Stream status changed to 'live'
3. Notifications table has entries
4. Student has notifications enabled

---

## 📊 MONITORING

### Check Active Streams
```sql
SELECT * FROM live_stream_sessions WHERE status = 'live';
```

### Check Viewer Count
```sql
SELECT 
  lss.id,
  lvc.title,
  lss.viewer_count,
  COUNT(lsv.id) as actual_viewers
FROM live_stream_sessions lss
JOIN live_video_classes lvc ON lvc.id = lss.live_class_id
LEFT JOIN live_stream_viewers lsv ON lsv.stream_session_id = lss.id AND lsv.is_active = true
WHERE lss.status = 'live'
GROUP BY lss.id, lvc.title, lss.viewer_count;
```

### Check Notifications Sent
```sql
SELECT * FROM live_class_notifications ORDER BY sent_at DESC LIMIT 10;
```

---

## 🎓 BEST PRACTICES

### For Admins

1. **Test Before Going Live**
   - Click "Go Live" in a test class first
   - Verify camera and audio work
   - Check preview quality

2. **Schedule Classes**
   - Set scheduled_at time
   - Students can see upcoming classes
   - Plan content in advance

3. **Enable Comments Wisely**
   - Enable for interactive sessions
   - Disable for lecture-only sessions

4. **Use Paid Classes Appropriately**
   - Set reasonable prices
   - Provide value for paid content
   - Offer some free classes too

### For Students

1. **Check Schedule**
   - View scheduled classes in advance
   - Set reminders for important classes

2. **Test Connection**
   - Join a free class first
   - Verify video quality
   - Check comment functionality

3. **Respect Guidelines**
   - Use comments appropriately
   - Don't spam
   - Be respectful

---

## 📝 SUMMARY

This implementation provides a complete in-app live video streaming system with:

- ✅ No external dependencies (YouTube, etc.)
- ✅ WebRTC-based streaming
- ✅ Automatic notifications
- ✅ Real-time viewer tracking
- ✅ Paid/Free access control
- ✅ Comments system
- ✅ Admin controls
- ✅ Student viewer
- ✅ Database triggers
- ✅ Security policies

**Admin username:** avisekh_sir (permanent, never change)

**All features working and ready for use!**
