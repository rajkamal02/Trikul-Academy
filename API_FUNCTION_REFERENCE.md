# 📚 LIVE CLASS SESSION API FUNCTION REFERENCE

## ⚠️ IMPORTANT: Function Naming Convention

All Live Class Session API functions have been renamed with **"LiveClassSession"** prefix to avoid conflicts with the existing Live Video Classes system.

### Why the Rename?

The project has TWO different live class systems:

1. **Live Video Classes** (Existing) - YouTube video links organized by categories
   - Uses `live_video_classes` table
   - Functions: `createLiveClass()`, `getLiveClasses()`, etc.

2. **Live Class Sessions** (New) - Real-time video streaming with batches
   - Uses `live_classes` table
   - Functions: `createLiveClassSession()`, `getLiveClassSessions()`, etc.

---

## 📋 COMPLETE API FUNCTION LIST

### 🎓 Batch Management

```typescript
// Get all active batches
getLiveClassBatches(): Promise<ClassBatch[]>

// Create a new batch
createLiveClassBatch(
  name: string,
  description?: string
): Promise<ClassBatch>

// Add student to batch
addStudentToLiveClassBatch(
  batchId: string,
  studentId: string
): Promise<BatchStudent>

// Get all students in a batch
getLiveClassBatchStudents(
  batchId: string
): Promise<BatchStudent[]>
```

---

### 📹 Live Class Sessions

```typescript
// Create a new live class session
createLiveClassSession(classData: {
  title: string;
  subject: string;
  description?: string;
  batch_id: string;
  scheduled_start: string;
  scheduled_end: string;
  duration_minutes: number;
  allow_chat?: boolean;
  allow_questions?: boolean;
  max_participants?: number;
}): Promise<LiveClass>

// Get all live class sessions with optional filters
getLiveClassSessions(filters?: {
  status?: string;
  teacherId?: string;
  batchId?: string;
  upcoming?: boolean;
}): Promise<LiveClass[]>

// Get student's live class sessions
getStudentLiveClassSessions(
  studentId: string
): Promise<LiveClass[]>

// Get upcoming class sessions for student
getUpcomingLiveClassSessionsForStudent(
  studentId: string
): Promise<LiveClass[]>

// Get live class session by ID
getLiveClassSessionById(
  classId: string
): Promise<LiveClass | null>

// Update live class session
updateLiveClassSession(
  classId: string,
  updates: Partial<LiveClass>
): Promise<LiveClass>

// Start live class session
startLiveClassSession(
  classId: string
): Promise<LiveClass | null>

// End live class session
endLiveClassSession(
  classId: string
): Promise<LiveClass | null>

// Delete live class session
deleteLiveClassSession(
  classId: string
): Promise<void>
```

---

### 🎥 Recordings

```typescript
// Create a recording
createLiveClassSessionRecording(recordingData: {
  class_id: string;
  title: string;
  recording_url: string;
  thumbnail_url?: string;
  duration_seconds?: number;
  file_size_bytes?: number;
  quality?: string;
}): Promise<ClassRecording>

// Get recordings for a class session
getLiveClassSessionRecordings(
  classId: string
): Promise<ClassRecording[]>

// Get all recordings for a student
getStudentLiveClassSessionRecordings(
  studentId: string
): Promise<ClassRecording[]>

// Increment recording view count
incrementLiveClassSessionRecordingViews(
  recordingId: string
): Promise<void>
```

---

### ✅ Attendance

```typescript
// Mark student attendance (when joining)
markLiveClassSessionAttendance(
  classId: string,
  studentId: string
): Promise<ClassAttendance>

// Update attendance when student leaves
updateLiveClassSessionAttendanceOnLeave(
  attendanceId: string,
  durationMinutes: number
): Promise<ClassAttendance>

// Get attendance for a class session
getLiveClassSessionAttendance(
  classId: string
): Promise<ClassAttendance[]>

// Get student's attendance for a specific class
getStudentLiveClassSessionAttendance(
  classId: string,
  studentId: string
): Promise<ClassAttendance | null>
```

---

### 🔔 Notifications

```typescript
// Create notifications for all students in a batch
createLiveClassSessionNotificationsForBatch(
  classId: string,
  notificationType: string,
  title: string,
  message: string
): Promise<void>

// Get student's notifications
getStudentLiveClassSessionNotifications(
  studentId: string,
  unreadOnly?: boolean
): Promise<ClassNotification[]>

// Mark notification as read
markLiveClassSessionNotificationAsRead(
  notificationId: string
): Promise<void>

// Mark all notifications as read
markAllLiveClassSessionNotificationsAsRead(
  studentId: string
): Promise<void>
```

---

### 💬 Chat

```typescript
// Send chat message
sendLiveClassSessionChatMessage(
  classId: string,
  message: string,
  messageType?: string
): Promise<ClassChatMessage>

// Get chat messages for a class session
getLiveClassSessionChatMessages(
  classId: string
): Promise<ClassChatMessage[]>
```

---

### 📝 Notes

```typescript
// Create a note
createLiveClassSessionNote(
  classId: string,
  noteText: string,
  timestampSeconds?: number
): Promise<ClassNote>

// Get student's notes for a class
getLiveClassSessionNotes(
  classId: string,
  studentId: string
): Promise<ClassNote[]>

// Update a note
updateLiveClassSessionNote(
  noteId: string,
  noteText: string
): Promise<ClassNote>

// Delete a note
deleteLiveClassSessionNote(
  noteId: string
): Promise<void>
```

---

### 📊 Statistics

```typescript
// Get teacher's statistics
getTeacherLiveClassSessionStats(
  teacherId: string
): Promise<{
  total_classes: number;
  live_classes: number;
  completed_classes: number;
  average_attendance: number;
}>

// Get student's statistics
getStudentLiveClassSessionStats(
  studentId: string
): Promise<{
  classes_attended: number;
  total_duration_minutes: number;
  average_duration: number;
}>
```

---

## 💡 USAGE EXAMPLES

### Example 1: Create and Schedule a Class

```typescript
import { 
  createLiveClassBatch, 
  createLiveClassSession 
} from '@/db/api';

// Create a batch
const batch = await createLiveClassBatch(
  'Mathematics Batch 2026',
  'Advanced mathematics for competitive exams'
);

// Schedule a class
const startTime = new Date('2026-02-01T10:00:00');
const endTime = new Date('2026-02-01T11:30:00');

const liveClass = await createLiveClassSession({
  title: 'Calculus Fundamentals',
  subject: 'Mathematics',
  description: 'Introduction to differential calculus',
  batch_id: batch.id,
  scheduled_start: startTime.toISOString(),
  scheduled_end: endTime.toISOString(),
  duration_minutes: 90,
  allow_chat: true,
  allow_questions: true,
  max_participants: 50
});
```

### Example 2: Get Student's Upcoming Classes

```typescript
import { getUpcomingLiveClassSessionsForStudent } from '@/db/api';

const upcomingClasses = await getUpcomingLiveClassSessionsForStudent(
  studentId
);

upcomingClasses.forEach(cls => {
  console.log(`${cls.title} - ${new Date(cls.scheduled_start).toLocaleString()}`);
});
```

### Example 3: Start a Live Class

```typescript
import { 
  startLiveClassSession, 
  markLiveClassSessionAttendance 
} from '@/db/api';

// Teacher starts the class
const liveClass = await startLiveClassSession(classId);

// Student joins
const attendance = await markLiveClassSessionAttendance(
  classId,
  studentId
);
```

### Example 4: Send Chat Message

```typescript
import { sendLiveClassSessionChatMessage } from '@/db/api';

const message = await sendLiveClassSessionChatMessage(
  classId,
  'Can you explain this concept again?',
  'question'
);
```

### Example 5: Create Recording After Class

```typescript
import { 
  endLiveClassSession, 
  createLiveClassSessionRecording 
} from '@/db/api';

// End the class
await endLiveClassSession(classId);

// Save recording
const recording = await createLiveClassSessionRecording({
  class_id: classId,
  title: 'Calculus Fundamentals - Recording',
  recording_url: 'https://storage.supabase.co/recordings/class123.mp4',
  thumbnail_url: 'https://storage.supabase.co/thumbnails/class123.jpg',
  duration_seconds: 5400,
  file_size_bytes: 524288000,
  quality: '720p'
});
```

---

## 🔄 MIGRATION FROM OLD NAMES

If you have any code using the old function names, here's the mapping:

| Old Name | New Name |
|----------|----------|
| `getClassBatches()` | `getLiveClassBatches()` |
| `createClassBatch()` | `createLiveClassBatch()` |
| `addStudentToBatch()` | `addStudentToLiveClassBatch()` |
| `getBatchStudents()` | `getLiveClassBatchStudents()` |
| `createLiveClass()` | `createLiveClassSession()` |
| `getLiveClasses()` | `getLiveClassSessions()` |
| `getStudentLiveClasses()` | `getStudentLiveClassSessions()` |
| `getUpcomingClassesForStudent()` | `getUpcomingLiveClassSessionsForStudent()` |
| `getLiveClassById()` | `getLiveClassSessionById()` |
| `updateLiveClass()` | `updateLiveClassSession()` |
| `startLiveClass()` | `startLiveClassSession()` |
| `endLiveClass()` | `endLiveClassSession()` |
| `deleteLiveClass()` | `deleteLiveClassSession()` |
| `createClassRecording()` | `createLiveClassSessionRecording()` |
| `getClassRecordings()` | `getLiveClassSessionRecordings()` |
| `getStudentRecordings()` | `getStudentLiveClassSessionRecordings()` |
| `incrementRecordingViews()` | `incrementLiveClassSessionRecordingViews()` |
| `markAttendance()` | `markLiveClassSessionAttendance()` |
| `updateAttendanceOnLeave()` | `updateLiveClassSessionAttendanceOnLeave()` |
| `getClassAttendance()` | `getLiveClassSessionAttendance()` |
| `getStudentAttendance()` | `getStudentLiveClassSessionAttendance()` |
| `createClassNotificationsForBatch()` | `createLiveClassSessionNotificationsForBatch()` |
| `getStudentNotifications()` | `getStudentLiveClassSessionNotifications()` |
| `markNotificationAsRead()` | `markLiveClassSessionNotificationAsRead()` |
| `markAllNotificationsAsRead()` | `markAllLiveClassSessionNotificationsAsRead()` |
| `sendChatMessage()` | `sendLiveClassSessionChatMessage()` |
| `getClassChatMessages()` | `getLiveClassSessionChatMessages()` |
| `createClassNote()` | `createLiveClassSessionNote()` |
| `getClassNotes()` | `getLiveClassSessionNotes()` |
| `updateClassNote()` | `updateLiveClassSessionNote()` |
| `deleteClassNote()` | `deleteLiveClassSessionNote()` |
| `getTeacherClassStats()` | `getTeacherLiveClassSessionStats()` |
| `getStudentClassStats()` | `getStudentLiveClassSessionStats()` |

---

## ✅ CHECKLIST FOR DEVELOPERS

When implementing Live Class Session features:

- [ ] Use `createLiveClassSession()` NOT `createLiveClass()`
- [ ] Use `getLiveClassSessions()` NOT `getLiveClasses()`
- [ ] Use `startLiveClassSession()` NOT `startLiveClass()`
- [ ] Use `endLiveClassSession()` NOT `endLiveClass()`
- [ ] Import from `@/db/api`
- [ ] Check TypeScript types in `@/types`
- [ ] Test with real data
- [ ] Handle errors properly

---

**🎓 TRIKOL ACADEMY - LIVE CLASS SESSION API**

**All functions renamed to avoid conflicts with existing Live Video Classes system**
