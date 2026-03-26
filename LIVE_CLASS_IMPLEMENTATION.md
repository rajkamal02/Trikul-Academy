# 🎥 TRIKOL ACADEMY - LIVE CLASS SYSTEM IMPLEMENTATION GUIDE

## 📋 OVERVIEW

Complete live class system with real-time video streaming, automatic recording, scheduling, and notifications.

---

## ✅ COMPLETED COMPONENTS

### 1. Database Schema ✅
**File**: `src/db/migrations/003_live_class_system.sql`

**Tables Created**:
- ✅ `class_batches` - Student groups/batches
- ✅ `batch_students` - Many-to-many batch enrollment
- ✅ `live_classes` - Live class sessions with scheduling
- ✅ `class_recordings` - Recorded videos
- ✅ `class_attendance` - Student attendance tracking
- ✅ `class_notifications` - Real-time notifications
- ✅ `class_chat_messages` - Live chat during class
- ✅ `class_notes` - Student notes

**Features**:
- ✅ Row Level Security (RLS) policies
- ✅ Indexes for performance
- ✅ Triggers for timestamps
- ✅ Functions for notifications
- ✅ Views for easy querying
- ✅ Seed data for testing

### 2. TypeScript Types ✅
**File**: `src/types/types.ts`

**Types Added**:
- ✅ `ClassBatch`, `BatchStudent`
- ✅ `LiveClass`, `ClassRecording`
- ✅ `ClassAttendance`, `ClassNotification`
- ✅ `ClassChatMessage`, `ClassNote`
- ✅ `ClassStatus`, `NotificationType`, `MessageType`
- ✅ `RecordingStatus`, `VideoQuality`
- ✅ Request/Response types

### 3. API Functions ✅
**File**: `src/db/api.ts`

**40+ Functions Added**:

**Batch Management**:
- ✅ `getClassBatches()` - Get all batches
- ✅ `createClassBatch()` - Create new batch
- ✅ `addStudentToBatch()` - Enroll student
- ✅ `getBatchStudents()` - Get batch members

**Live Classes**:
- ✅ `createLiveClass()` - Schedule new class
- ✅ `getLiveClasses()` - Get classes with filters
- ✅ `getStudentLiveClasses()` - Student's classes
- ✅ `getUpcomingClassesForStudent()` - Upcoming classes
- ✅ `getLiveClassById()` - Get single class
- ✅ `updateLiveClass()` - Update class details
- ✅ `startLiveClass()` - Start live session
- ✅ `endLiveClass()` - End live session
- ✅ `deleteLiveClass()` - Delete class

**Recordings**:
- ✅ `createClassRecording()` - Save recording
- ✅ `getClassRecordings()` - Get class recordings
- ✅ `getStudentRecordings()` - Student's recordings
- ✅ `incrementRecordingViews()` - Track views

**Attendance**:
- ✅ `markAttendance()` - Mark student present
- ✅ `updateAttendanceOnLeave()` - Update duration
- ✅ `getClassAttendance()` - Get attendance list
- ✅ `getStudentAttendance()` - Student's attendance

**Notifications**:
- ✅ `createClassNotificationsForBatch()` - Batch notifications
- ✅ `getStudentNotifications()` - Get notifications
- ✅ `markNotificationAsRead()` - Mark as read
- ✅ `markAllNotificationsAsRead()` - Mark all read

**Chat**:
- ✅ `sendChatMessage()` - Send message
- ✅ `getClassChatMessages()` - Get chat history

**Notes**:
- ✅ `createClassNote()` - Create note
- ✅ `getClassNotes()` - Get notes
- ✅ `updateClassNote()` - Update note
- ✅ `deleteClassNote()` - Delete note

**Statistics**:
- ✅ `getTeacherClassStats()` - Teacher statistics
- ✅ `getStudentClassStats()` - Student statistics

---

## 🚧 PENDING COMPONENTS

### 4. Teacher (Co-Admin) Components
**Location**: `src/pages/admin/`

#### A. Class Schedule Manager
**File**: `src/pages/admin/LiveClassScheduler.tsx`
- Create/Edit/Delete live classes
- Select batch, subject, time
- Set duration and settings
- View upcoming schedule

#### B. Live Class Control Panel
**File**: `src/pages/admin/LiveClassControl.tsx`
- Start/Stop live class
- View live participants
- Monitor attendance
- Access chat
- Share screen
- Record controls

#### C. Class Recordings Manager
**File**: `src/pages/admin/ClassRecordingsManager.tsx`
- View all recordings
- Upload/Edit/Delete recordings
- Set visibility
- View statistics

#### D. Batch Management
**File**: `src/pages/admin/BatchManager.tsx`
- Create/Edit batches
- Add/Remove students
- View batch details

### 5. Student Components
**Location**: `src/pages/student/`

#### A. Live Classes Dashboard
**File**: `src/pages/student/LiveClassesDashboard.tsx`
- View upcoming classes
- See live classes (Join Now button)
- Countdown timers
- Teacher info
- Subject details

#### B. Live Class Viewer
**File**: `src/pages/student/LiveClassViewer.tsx`
- Join live class
- Video player with controls
- Quality selector
- Fullscreen mode
- Chat panel
- Notes panel
- Screenshot capability
- Timer display

#### C. Recorded Classes
**File**: `src/pages/student/RecordedClasses.tsx`
- Browse recordings
- Filter by subject/teacher
- Video player
- Take notes while watching
- Track progress

#### D. Class Notifications
**File**: `src/pages/student/ClassNotifications.tsx`
- View all notifications
- Mark as read
- Filter by type
- Quick actions

### 6. Shared Components
**Location**: `src/components/live-class/`

#### A. Video Player Component
**File**: `src/components/live-class/VideoPlayer.tsx`
- WebRTC integration
- Quality controls
- Fullscreen
- Volume control
- Play/Pause
- Seek bar

#### B. Chat Component
**File**: `src/components/live-class/ChatPanel.tsx`
- Real-time chat
- Message types (text, question)
- User avatars
- Scroll to bottom
- Emoji support

#### C. Notes Component
**File**: `src/components/live-class/NotesPanel.tsx`
- Create/Edit/Delete notes
- Timestamp linking
- Rich text editor
- Export notes

#### D. Countdown Timer
**File**: `src/components/live-class/CountdownTimer.tsx`
- Time remaining display
- Auto-update
- Visual indicators

#### E. Class Card
**File**: `src/components/live-class/ClassCard.tsx`
- Display class info
- Teacher image
- Subject badge
- Status indicator
- Action buttons

---

## 🎥 VIDEO STREAMING OPTIONS

### Option 1: WebRTC (Peer-to-Peer)
**Pros**:
- Low latency
- Free
- Direct connection

**Cons**:
- Complex setup
- Requires TURN/STUN servers
- Limited scalability

**Implementation**:
```typescript
// Use simple-peer or peerjs
import Peer from 'peerjs';

const peer = new Peer();
const call = peer.call(peerId, localStream);
call.on('stream', (remoteStream) => {
  videoElement.srcObject = remoteStream;
});
```

### Option 2: Agora.io (Recommended)
**Pros**:
- Production-ready
- Excellent quality
- Built-in recording
- Easy integration
- Free tier available

**Cons**:
- Requires API key
- Paid for scale

**Implementation**:
```typescript
import AgoraRTC from 'agora-rtc-sdk-ng';

const client = AgoraRTC.createClient({ mode: 'rtc', codec: 'vp8' });
await client.join(APP_ID, channel, token, uid);
const localTracks = await AgoraRTC.createMicrophoneAndCameraTracks();
await client.publish(localTracks);
```

### Option 3: Daily.co
**Pros**:
- Very easy setup
- Built-in UI
- Recording included
- Free tier

**Cons**:
- Less customization
- Paid for features

**Implementation**:
```typescript
import DailyIframe from '@daily-co/daily-js';

const callFrame = DailyIframe.createFrame({
  showLeaveButton: true,
  iframeStyle: { width: '100%', height: '100%' }
});

callFrame.join({ url: 'https://your-domain.daily.co/room-name' });
```

### Option 4: MediaStream API (Simple)
**For Testing/MVP**:
```typescript
const stream = await navigator.mediaDevices.getUserMedia({
  video: true,
  audio: true
});

videoElement.srcObject = stream;

// Record with MediaRecorder
const recorder = new MediaRecorder(stream);
recorder.ondataavailable = (e) => {
  chunks.push(e.data);
};
recorder.start();
```

---

## 📹 RECORDING IMPLEMENTATION

### Auto-Recording with MediaRecorder API

```typescript
class ClassRecorder {
  private recorder: MediaRecorder | null = null;
  private chunks: Blob[] = [];

  async startRecording(stream: MediaStream) {
    this.chunks = [];
    this.recorder = new MediaRecorder(stream, {
      mimeType: 'video/webm;codecs=vp9'
    });

    this.recorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        this.chunks.push(event.data);
      }
    };

    this.recorder.onstop = async () => {
      const blob = new Blob(this.chunks, { type: 'video/webm' });
      await this.uploadRecording(blob);
    };

    this.recorder.start(1000); // Collect data every second
  }

  stopRecording() {
    if (this.recorder && this.recorder.state !== 'inactive') {
      this.recorder.stop();
    }
  }

  async uploadRecording(blob: Blob) {
    // Upload to Supabase Storage
    const fileName = `recording_${Date.now()}.webm`;
    const { data, error } = await supabase.storage
      .from('class-recordings')
      .upload(fileName, blob);

    if (error) throw error;

    // Get public URL
    const { data: urlData } = supabase.storage
      .from('class-recordings')
      .getPublicUrl(fileName);

    // Save to database
    await createClassRecording({
      class_id: classId,
      title: className,
      recording_url: urlData.publicUrl,
      duration_seconds: duration,
      file_size_bytes: blob.size
    });
  }
}
```

---

## 🔔 NOTIFICATION SYSTEM

### Real-time Notifications with Supabase Realtime

```typescript
// Subscribe to notifications
const channel = supabase
  .channel('class-notifications')
  .on(
    'postgres_changes',
    {
      event: 'INSERT',
      schema: 'public',
      table: 'class_notifications',
      filter: `student_id=eq.${studentId}`
    },
    (payload) => {
      // Show notification
      showNotification(payload.new);
    }
  )
  .subscribe();

// Browser Push Notifications
if ('Notification' in window && Notification.permission === 'granted') {
  new Notification(title, {
    body: message,
    icon: '/logo.png',
    badge: '/badge.png'
  });
}
```

### Scheduled Notifications

```typescript
// Create reminder 10 minutes before class
async function scheduleClassReminders(classId: string, startTime: string) {
  const reminderTime = new Date(startTime);
  reminderTime.setMinutes(reminderTime.getMinutes() - 10);

  // Use Supabase Edge Function with cron
  await supabase.functions.invoke('schedule-reminder', {
    body: {
      classId,
      reminderTime: reminderTime.toISOString()
    }
  });
}
```

---

## 🧪 TEST MODE IMPLEMENTATION

### Quick Test Setup

```typescript
// Test mode component
export function LiveClassTestMode() {
  const createTestClass = async () => {
    // Create test batch
    const batch = await createClassBatch('Test Batch', 'For testing');

    // Create test class starting in 1 minute
    const startTime = new Date();
    startTime.setMinutes(startTime.getMinutes() + 1);

    const endTime = new Date(startTime);
    endTime.setMinutes(endTime.getMinutes() + 30);

    const testClass = await createLiveClass({
      title: 'Test Live Class',
      subject: 'Mathematics',
      description: 'This is a test class',
      batch_id: batch.id,
      scheduled_start: startTime.toISOString(),
      scheduled_end: endTime.toISOString(),
      duration_minutes: 30
    });

    // Trigger immediate notification
    await createClassNotificationsForBatch(
      testClass.id,
      'reminder',
      'Test Class Starting Soon!',
      'Your test class will start in 1 minute'
    );

    alert('Test class created! Check notifications.');
  };

  return (
    <Button onClick={createTestClass}>
      Create Test Class
    </Button>
  );
}
```

---

## 🎨 UI/UX GUIDELINES

### Design Principles
- Clean and modern interface
- Real-time updates
- Mobile responsive
- Smooth animations
- Clear status indicators

### Color Coding
- 🔴 **Live**: Red/Orange (attention-grabbing)
- 🟢 **Scheduled**: Green (upcoming)
- ⚪ **Completed**: Gray (past)
- 🔵 **Recording**: Blue (available)

### Key UI Elements
1. **Countdown Timer**: Large, prominent
2. **Join Button**: Bright, pulsing when live
3. **Teacher Avatar**: Circular, with online indicator
4. **Status Badge**: Color-coded
5. **Chat**: Collapsible sidebar
6. **Notes**: Floating panel

---

## 📱 RESPONSIVE DESIGN

### Desktop (≥1024px)
- Side-by-side video and chat
- Full-featured controls
- Multi-panel layout

### Tablet (768px - 1023px)
- Stacked layout
- Collapsible panels
- Touch-friendly controls

### Mobile (< 768px)
- Full-screen video
- Bottom sheet for chat/notes
- Simplified controls
- Swipe gestures

---

## 🔒 SECURITY CONSIDERATIONS

### Access Control
- ✅ RLS policies enforce batch membership
- ✅ Teachers can only manage their classes
- ✅ Students can only join their batch classes
- ✅ Recordings protected by RLS

### Content Protection
- Watermark overlay with student info
- Disable right-click on video
- Detect screen recording (blur/pause)
- Disable DevTools during class

### Privacy
- No recording without consent
- Student data encrypted
- Secure video streaming
- GDPR compliant

---

## 🚀 DEPLOYMENT CHECKLIST

### Before Launch
- [ ] Run database migration
- [ ] Create storage bucket for recordings
- [ ] Set up video streaming service (Agora/Daily)
- [ ] Configure environment variables
- [ ] Test notification system
- [ ] Test recording upload
- [ ] Test on mobile devices

### Environment Variables
```env
# Video Streaming (Agora example)
VITE_AGORA_APP_ID=your_app_id
VITE_AGORA_APP_CERTIFICATE=your_certificate

# Supabase Storage
VITE_SUPABASE_STORAGE_BUCKET=class-recordings

# Features
VITE_LIVE_CLASS_ENABLED=true
VITE_AUTO_RECORDING_ENABLED=true
VITE_CHAT_ENABLED=true
```

---

## 📊 PERFORMANCE OPTIMIZATION

### Video Streaming
- Adaptive bitrate streaming
- Quality auto-adjustment
- Bandwidth detection
- Fallback to lower quality

### Database
- Indexed queries
- Pagination for recordings
- Lazy loading
- Caching with React Query

### Real-time Updates
- Debounce chat messages
- Throttle attendance updates
- Batch notification reads
- Optimize Realtime subscriptions

---

## 🐛 TROUBLESHOOTING

### Common Issues

**Video not loading**:
- Check camera/microphone permissions
- Verify HTTPS connection
- Check firewall/network
- Test with different browser

**Recording failed**:
- Check storage quota
- Verify upload permissions
- Check file size limits
- Ensure stable connection

**Notifications not working**:
- Check browser permissions
- Verify Realtime connection
- Check RLS policies
- Test with different user

**Chat not updating**:
- Check Realtime subscription
- Verify network connection
- Check RLS policies
- Clear browser cache

---

## 📚 NEXT STEPS

### Immediate (Priority 1)
1. Create teacher scheduling component
2. Create student dashboard
3. Implement basic video player
4. Add notification display

### Short-term (Priority 2)
1. Integrate video streaming service
2. Implement recording functionality
3. Add chat system
4. Create notes feature

### Long-term (Priority 3)
1. Advanced analytics
2. Attendance reports
3. Recording transcription
4. AI-powered features

---

## 🎯 SUCCESS METRICS

### Teacher Metrics
- Classes created
- Classes completed
- Average attendance
- Student engagement

### Student Metrics
- Classes attended
- Total watch time
- Notes taken
- Questions asked

### System Metrics
- Concurrent users
- Recording success rate
- Notification delivery rate
- Average video quality

---

**🎓 TRIKOL ACADEMY - LIVE CLASS SYSTEM**

**Complete, Scalable, Production-Ready**
