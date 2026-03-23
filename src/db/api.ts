import { supabase } from './supabase';
import type {
  Profile,
  CoAdminPermissions,
  Subject,
  Chapter,
  Topic,
  Video,
  PDF,
  Bookmark,
  Progress,
  ActivityLog,
  MotivationalContent,
  Doubt,
  SubjectWithStats,
  ChapterWithStats,
  TopicWithContent,
  DashboardStats,
  GovtJobCategory,
  GovtJobItem,
  GovtJobCategoryWithItems,
  DailyCurrentAffair,
  WhatsAppWebhookLog,
  SocialMediaCategory,
  SocialMediaLink,
  SocialMediaCategoryWithLinks,
  LiveVideoClassCategory,
  LiveVideoClass,
  LiveVideoClassWithCategory,
  LiveClassComment,
  LiveClassAssignment,
  LiveStreamSession,
  LiveStreamViewer,
  LiveClassNotification,
  Notification,
  NotificationWithReadStatus,
  NotificationRead,
  TestRanking,
  TestWithRankings,
  WebRTCPeerConnection,
  WebsiteDesignSettings,
  FormulaCategory,
  Formula,
  Calculator,
  FormulaCategoryWithContent,
  CourseCategory,
  ExamType,
  Course,
  CourseVideo,
  StudentBiodata,
  CourseEnrollment,
  ExamCategory,
  Exam,
  MockTest,
  MockTestQuestion,
  TestAttempt,
  TestAnswer,
  CalculatorSettings,
  ClassBatch,
  BatchStudent,
  LiveClass,
  ClassRecording,
  ClassAttendance,
  ClassNotification,
  ClassChatMessage,
  ClassNote,
  CourseOrder,
  CourseVideoProgress,
  CourseWithDetails,
  CourseCategoryWithCount,
  ExamTypeWithCount,
  CourseEnrollmentWithDetails,
  CourseOrderWithDetails,
  HREmployee,
  HRAttendance,
  HRLeave,
  HRPerformance,
  HRSalaryRecord,
  AttendanceStatus,
  LeaveType,
  LeaveStatus,
  HRAuditLog,
  AnswerOption
} from '@/types/types';

// Profile APIs
export async function getProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    console.error('Error fetching profile:', error);
    return null;
  }
  return data;
}
export async function getAllProfiles(): Promise<Profile[]> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching profiles:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function updateProfileRole(userId: string, role: 'student' | 'admin'): Promise<boolean> {
  const { error } = await supabase
    .from('profiles')
    .update({ role, updated_at: new Date().toISOString() })
    .eq('id', userId);

  if (error) {
    console.error('Error updating profile role:', error);
    return false;
  }
  return true;
}

export async function updateProfileTheme(userId: string, theme: 'light' | 'dark'): Promise<boolean> {
  const { error } = await supabase
    .from('profiles')
    .update({ theme_mode: theme, updated_at: new Date().toISOString() })
    .eq('id', userId);

  if (error) {
    console.error('Error updating profile theme:', error);
    return false;
  }
  return true;
}

// Subject APIs
export async function getAllSubjects(): Promise<SubjectWithStats[]> {
  const { data, error } = await supabase
    .from('subjects')
    .select('*')
    .order('display_order', { ascending: true });

  if (error) {
    console.error('Error fetching subjects:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function getSubject(id: string): Promise<Subject | null> {
  const { data, error } = await supabase
    .from('subjects')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('Error fetching subject:', error);
    return null;
  }
  return data;
}

export async function createSubject(subject: Omit<Subject, 'id' | 'created_at' | 'updated_at'>): Promise<{ data: Subject | null, error: any }> {
  const { data, error } = await supabase
    .from('subjects')
    .insert(subject)
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error creating subject:', error);
    return { data: null, error };
  }
  return { data, error: null };
}

export async function updateSubject(id: string, updates: Partial<Subject>): Promise<boolean> {
  const { error } = await supabase
    .from('subjects')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) {
    console.error('Error updating subject:', error);
    return false;
  }
  return true;
}

export async function deleteSubject(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('subjects')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting subject:', error);
    return false;
  }
  return true;
}

// Chapter APIs
export async function getChaptersBySubject(subjectId: string): Promise<ChapterWithStats[]> {
  const { data, error } = await supabase
    .from('chapters')
    .select('*')
    .eq('subject_id', subjectId)
    .order('display_order', { ascending: true });

  if (error) {
    console.error('Error fetching chapters:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function getChapter(id: string): Promise<Chapter | null> {
  const { data, error } = await supabase
    .from('chapters')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('Error fetching chapter:', error);
    return null;
  }
  return data;
}

export async function createChapter(chapter: Omit<Chapter, 'id' | 'created_at' | 'updated_at'>): Promise<Chapter | null> {
  const { data, error } = await supabase
    .from('chapters')
    .insert(chapter)
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error creating chapter:', error);
    return null;
  }
  return data;
}

export async function updateChapter(id: string, updates: Partial<Chapter>): Promise<boolean> {
  const { error } = await supabase
    .from('chapters')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) {
    console.error('Error updating chapter:', error);
    return false;
  }
  return true;
}

export async function deleteChapter(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('chapters')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting chapter:', error);
    return false;
  }
  return true;
}

// Topic APIs
export async function getTopicsByChapter(chapterId: string): Promise<TopicWithContent[]> {
  const { data, error } = await supabase
    .from('topics')
    .select('*')
    .eq('chapter_id', chapterId)
    .order('display_order', { ascending: true });

  if (error) {
    console.error('Error fetching topics:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function getTopic(id: string): Promise<Topic | null> {
  const { data, error } = await supabase
    .from('topics')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('Error fetching topic:', error);
    return null;
  }
  return data;
}

export async function getTopicWithContent(topicId: string, userId?: string): Promise<TopicWithContent | null> {
  const { data: topic, error: topicError } = await supabase
    .from('topics')
    .select('*')
    .eq('id', topicId)
    .maybeSingle();

  if (topicError || !topic) {
    console.error('Error fetching topic:', topicError);
    return null;
  }

  const { data: videos } = await supabase
    .from('videos')
    .select('*')
    .eq('topic_id', topicId)
    .order('display_order', { ascending: true });

  const { data: pdfs } = await supabase
    .from('pdfs')
    .select('*')
    .eq('topic_id', topicId)
    .order('display_order', { ascending: true });

  let isBookmarked = false;
  if (userId) {
    const { data: bookmark } = await supabase
      .from('bookmarks')
      .select('id')
      .eq('user_id', userId)
      .eq('topic_id', topicId)
      .maybeSingle();
    isBookmarked = !!bookmark;
  }

  return {
    ...topic,
    videos: Array.isArray(videos) ? videos : [],
    pdfs: Array.isArray(pdfs) ? pdfs : [],
    is_bookmarked: isBookmarked,
  };
}

export async function createTopic(topic: Omit<Topic, 'id' | 'created_at' | 'updated_at'>): Promise<Topic | null> {
  const { data, error } = await supabase
    .from('topics')
    .insert(topic)
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error creating topic:', error);
    return null;
  }
  return data;
}

export async function updateTopic(id: string, updates: Partial<Topic>): Promise<boolean> {
  const { error } = await supabase
    .from('topics')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) {
    console.error('Error updating topic:', error);
    return false;
  }
  return true;
}

export async function deleteTopic(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('topics')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting topic:', error);
    return false;
  }
  return true;
}

// Video APIs
export async function getVideosByTopic(topicId: string): Promise<Video[]> {
  const { data, error } = await supabase
    .from('videos')
    .select('*')
    .eq('topic_id', topicId)
    .order('display_order', { ascending: true });

  if (error) {
    console.error('Error fetching videos:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function createVideo(video: Omit<Video, 'id' | 'created_at' | 'updated_at'>): Promise<Video | null> {
  const { data, error } = await supabase
    .from('videos')
    .insert(video)
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error creating video:', error);
    return null;
  }
  return data;
}

export async function updateVideo(id: string, updates: Partial<Video>): Promise<boolean> {
  const { error } = await supabase
    .from('videos')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) {
    console.error('Error updating video:', error);
    return false;
  }
  return true;
}

export async function deleteVideo(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('videos')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting video:', error);
    return false;
  }
  return true;
}

// PDF APIs
export async function getPDFsByTopic(topicId: string): Promise<PDF[]> {
  const { data, error } = await supabase
    .from('pdfs')
    .select('*')
    .eq('topic_id', topicId)
    .order('display_order', { ascending: true });

  if (error) {
    console.error('Error fetching PDFs:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function createPDF(pdf: Omit<PDF, 'id' | 'created_at' | 'updated_at'>): Promise<PDF | null> {
  const { data, error } = await supabase
    .from('pdfs')
    .insert(pdf)
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error creating PDF:', error);
    return null;
  }
  return data;
}

export async function updatePDF(id: string, updates: Partial<PDF>): Promise<boolean> {
  const { error } = await supabase
    .from('pdfs')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) {
    console.error('Error updating PDF:', error);
    return false;
  }
  return true;
}

export async function deletePDF(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('pdfs')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting PDF:', error);
    return false;
  }
  return true;
}

// Bookmark APIs
export async function getBookmarksByUser(userId: string): Promise<TopicWithContent[]> {
  const { data, error } = await supabase
    .from('bookmarks')
    .select('topic_id')
    .eq('user_id', userId);

  if (error || !data) {
    console.error('Error fetching bookmarks:', error);
    return [];
  }

  const topicIds = data.map(b => b.topic_id);
  if (topicIds.length === 0) return [];

  const { data: topics } = await supabase
    .from('topics')
    .select('*')
    .in('id', topicIds);

  return Array.isArray(topics) ? topics : [];
}

export async function toggleBookmark(userId: string, topicId: string): Promise<boolean> {
  const { data: existing } = await supabase
    .from('bookmarks')
    .select('id')
    .eq('user_id', userId)
    .eq('topic_id', topicId)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase
      .from('bookmarks')
      .delete()
      .eq('user_id', userId)
      .eq('topic_id', topicId);
    return !error;
  }

  const { error } = await supabase
    .from('bookmarks')
    .insert({ user_id: userId, topic_id: topicId });

  return !error;
}

// Progress APIs
export async function getProgressByUser(userId: string): Promise<Progress[]> {
  const { data, error } = await supabase
    .from('progress')
    .select('*')
    .eq('user_id', userId)
    .order('last_accessed_at', { ascending: false });

  if (error) {
    console.error('Error fetching progress:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function getRecentlyAccessedTopics(userId: string, limit = 10): Promise<TopicWithContent[]> {
  const { data, error } = await supabase
    .from('progress')
    .select('topic_id')
    .eq('user_id', userId)
    .order('last_accessed_at', { ascending: false })
    .limit(limit);

  if (error || !data) {
    console.error('Error fetching recent topics:', error);
    return [];
  }

  const topicIds = data.map(p => p.topic_id);
  if (topicIds.length === 0) return [];

  const { data: topics } = await supabase
    .from('topics')
    .select('*')
    .in('id', topicIds);

  return Array.isArray(topics) ? topics : [];
}

export async function updateProgress(
  userId: string,
  topicId: string,
  videoId?: string,
  pdfId?: string,
  isCompleted = false
): Promise<boolean> {
  const { data: existing } = await supabase
    .from('progress')
    .select('id')
    .eq('user_id', userId)
    .eq('topic_id', topicId)
    .eq('video_id', videoId || null)
    .eq('pdf_id', pdfId || null)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase
      .from('progress')
      .update({
        is_completed: isCompleted,
        last_accessed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', existing.id);
    return !error;
  }

  const { error } = await supabase
    .from('progress')
    .insert({
      user_id: userId,
      topic_id: topicId,
      video_id: videoId || null,
      pdf_id: pdfId || null,
      is_completed: isCompleted,
    });

  return !error;
}

// Activity Log APIs
export async function createActivityLog(log: Omit<ActivityLog, 'id' | 'created_at'>): Promise<boolean> {
  const { error } = await supabase
    .from('activity_logs')
    .insert(log);

  if (error) {
    console.error('Error creating activity log:', error);
    return false;
  }
  return true;
}

export async function getActivityLogsByUser(userId: string, limit = 50): Promise<ActivityLog[]> {
  const { data, error } = await supabase
    .from('activity_logs')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error fetching activity logs:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function getAllActivityLogs(limit = 100): Promise<ActivityLog[]> {
  const { data, error } = await supabase
    .from('activity_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error fetching activity logs:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

// Motivational Content APIs
export async function getActiveMotivationalContent(): Promise<MotivationalContent[]> {
  const { data, error } = await supabase
    .from('motivational_content')
    .select('*')
    .eq('is_active', true)
    .order('display_order', { ascending: true });

  if (error) {
    console.error('Error fetching motivational content:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function getAllMotivationalContent(): Promise<MotivationalContent[]> {
  const { data, error } = await supabase
    .from('motivational_content')
    .select('*')
    .order('display_order', { ascending: true });

  if (error) {
    console.error('Error fetching motivational content:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function createMotivationalContent(
  content: Omit<MotivationalContent, 'id' | 'created_at' | 'updated_at'>
): Promise<MotivationalContent | null> {
  const { data, error } = await supabase
    .from('motivational_content')
    .insert(content)
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error creating motivational content:', error);
    return null;
  }
  return data;
}

export async function updateMotivationalContent(id: string, updates: Partial<MotivationalContent>): Promise<boolean> {
  const { error } = await supabase
    .from('motivational_content')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) {
    console.error('Error updating motivational content:', error);
    return false;
  }
  return true;
}

export async function deleteMotivationalContent(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('motivational_content')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting motivational content:', error);
    return false;
  }
  return true;
}

// Dashboard Stats APIs
export async function getAdminDashboardStats(): Promise<DashboardStats> {
  const [subjects, chapters, topics, videos, pdfs, students] = await Promise.all([
    supabase.from('subjects').select('id', { count: 'exact', head: true }),
    supabase.from('chapters').select('id', { count: 'exact', head: true }),
    supabase.from('topics').select('id', { count: 'exact', head: true }),
    supabase.from('videos').select('id', { count: 'exact', head: true }),
    supabase.from('pdfs').select('id', { count: 'exact', head: true }),
    supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'student'),
  ]);

  return {
    total_subjects: subjects.count || 0,
    total_chapters: chapters.count || 0,
    total_topics: topics.count || 0,
    total_videos: videos.count || 0,
    total_pdfs: pdfs.count || 0,
    total_students: students.count || 0,
  };
}

export async function getStudentDashboardStats(userId: string): Promise<DashboardStats> {
  const [subjects, chapters, topics, videos, pdfs, completed, bookmarked] = await Promise.all([
    supabase.from('subjects').select('id', { count: 'exact', head: true }).eq('is_enabled', true),
    supabase.from('chapters').select('id', { count: 'exact', head: true }).eq('is_enabled', true),
    supabase.from('topics').select('id', { count: 'exact', head: true }).eq('is_enabled', true),
    supabase.from('videos').select('id', { count: 'exact', head: true }).eq('is_enabled', true),
    supabase.from('pdfs').select('id', { count: 'exact', head: true }).eq('is_enabled', true),
    supabase.from('progress').select('id', { count: 'exact', head: true }).eq('user_id', userId).eq('is_completed', true),
    supabase.from('bookmarks').select('id', { count: 'exact', head: true }).eq('user_id', userId),
  ]);

  return {
    total_subjects: subjects.count || 0,
    total_chapters: chapters.count || 0,
    total_topics: topics.count || 0,
    total_videos: videos.count || 0,
    total_pdfs: pdfs.count || 0,
    completed_topics: completed.count || 0,
    bookmarked_topics: bookmarked.count || 0,
  };
}

// Search API
export async function searchContent(query: string): Promise<{
  subjects: Subject[];
  chapters: Chapter[];
  topics: Topic[];
}> {
  const searchPattern = `%${query}%`;

  const [subjectsResult, chaptersResult, topicsResult] = await Promise.all([
    supabase
      .from('subjects')
      .select('*')
      .or(`title.ilike.${searchPattern},description.ilike.${searchPattern}`)
      .eq('is_enabled', true)
      .limit(10),
    supabase
      .from('chapters')
      .select('*')
      .or(`title.ilike.${searchPattern},description.ilike.${searchPattern}`)
      .eq('is_enabled', true)
      .limit(10),
    supabase
      .from('topics')
      .select('*')
      .or(`title.ilike.${searchPattern},description.ilike.${searchPattern}`)
      .eq('is_enabled', true)
      .limit(10),
  ]);

  return {
    subjects: Array.isArray(subjectsResult.data) ? subjectsResult.data : [],
    chapters: Array.isArray(chaptersResult.data) ? chaptersResult.data : [],
    topics: Array.isArray(topicsResult.data) ? topicsResult.data : [],
  };
}

// Image upload helper
export async function uploadImage(file: File, path: string): Promise<string | null> {
  const fileExt = file.name.split('.').pop();
  const fileName = `${Math.random().toString(36).substring(2)}_${Date.now()}.${fileExt}`;
  const filePath = `${path}/${fileName}`;

  const { error } = await supabase.storage
    .from('app-915j0x0mrvup_content_images')
    .upload(filePath, file);

  if (error) {
    console.error('Error uploading image:', error);
    return null;
  }

  const { data } = supabase.storage
    .from('app-915j0x0mrvup_content_images')
    .getPublicUrl(filePath);

  return data.publicUrl;
}

// Doubt APIs
export async function submitDoubt(doubt: {
  student_name: string;
  student_session_id?: string;
  subject?: string;
  topic_id?: string;
  doubt_text: string;
}): Promise<boolean> {
  const { error } = await supabase
    .from('doubts')
    .insert({
      student_name: doubt.student_name,
      student_session_id: doubt.student_session_id || null,
      subject: doubt.subject || null,
      topic_id: doubt.topic_id || null,
      doubt_text: doubt.doubt_text,
      status: 'pending',
    });

  if (error) {
    console.error('Error submitting doubt:', error);
    return false;
  }
  return true;
}

export async function getAllDoubts(): Promise<Doubt[]> {
  const { data, error } = await supabase
    .from('doubts')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching doubts:', error);
    return [];
  }
  return data || [];
}

export async function getDoubtsByStatus(status: string): Promise<Doubt[]> {
  const { data, error } = await supabase
    .from('doubts')
    .select('*')
    .eq('status', status)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching doubts by status:', error);
    return [];
  }
  return data || [];
}

export async function answerDoubt(
  doubtId: string,
  answeredBy: string,
  answerText: string
): Promise<boolean> {
  const { error } = await supabase
    .from('doubts')
    .update({
      status: 'answered',
      answered_by: answeredBy,
      answer_text: answerText,
      answered_at: new Date().toISOString(),
    })
    .eq('id', doubtId);

  if (error) {
    console.error('Error answering doubt:', error);
    return false;
  }
  return true;
}

export async function updateDoubtStatus(
  doubtId: string,
  status: 'pending' | 'answered' | 'closed'
): Promise<boolean> {
  const { error } = await supabase
    .from('doubts')
    .update({ status })
    .eq('id', doubtId);

  if (error) {
    console.error('Error updating doubt status:', error);
    return false;
  }
  return true;
}

export async function deleteDoubt(doubtId: string): Promise<boolean> {
  const { error } = await supabase
    .from('doubts')
    .delete()
    .eq('id', doubtId);

  if (error) {
    console.error('Error deleting doubt:', error);
    return false;
  }
  return true;
}

export async function getPendingDoubtsCount(): Promise<number> {
  const { count, error } = await supabase
    .from('doubts')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'pending');

  if (error) {
    console.error('Error fetching pending doubts count:', error);
    return 0;
  }
  return count || 0;
}

// Co-Admin Management APIs
export async function updateProfilePhone(userId: string, phone: string): Promise<boolean> {
  const { error } = await supabase.rpc('update_profile_phone', {
    user_id: userId,
    new_phone: phone
  } as any);

  if (error) {
    console.error('Error updating phone:', error);
    return false;
  }
  return true;
}

export async function createCoAdminPermissions(coAdminId: string, permissions: any): Promise<boolean> {
  const { error } = await supabase.rpc('create_coadmin_permissions', {
    coadmin_id: coAdminId,
    perms: permissions
  } as any);

  if (error) {
    console.error('Error creating permissions:', error);
    return false;
  }
  return true;
}

// Delete student and all related data

export async function updateCoAdminPermissions(coAdminId: string, permissions: any): Promise<boolean> {
  const { error } = await supabase
    .from('co_admin_permissions')
    .update(permissions)
    .eq('co_admin_id', coAdminId);

  if (error) {
    console.error('Error updating permissions:', error);
    return false;
  }
  return true;
}

export async function getCoAdminPermissions(coAdminId: string): Promise<CoAdminPermissions | null> {
  const { data, error } = await supabase
    .from('co_admin_permissions')
    .select('*')
    .eq('co_admin_id', coAdminId)
    .maybeSingle();

  if (error) {
    console.error('Error fetching permissions:', error);
    return null;
  }
  return data;
}

export async function updateProfile(userId: string, updates: Partial<Profile>): Promise<boolean> {
  const { error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId);

  if (error) {
    console.error('Error updating profile:', error);
    return false;
  }
  return true;
}

export async function deleteStudent(studentId: string): Promise<boolean> {
  const { error } = await supabase.rpc('delete_student_cascade', {
    student_id: studentId
  } as any);

  if (error) {
    console.error('Error deleting student:', error);
    return false;
  }
  return true;
}

// Delete co-admin and all related data
export async function deleteCoAdmin(coAdminId: string): Promise<boolean> {
  try {
    const { data, error } = await supabase.rpc('delete_coadmin', {
      coadmin_id: coAdminId
    });

    if (error) {
      console.error('Error deleting co-admin:', error);
      return false;
    }

    // Check if the function returned success
    if (data && typeof data === 'object' && 'success' in data) {
      return data.success === true;
    }

    return true;
  } catch (error) {
    console.error('Error deleting co-admin:', error);
    return false;
  }
}

// Upload profile avatar
export async function uploadProfileAvatar(userId: string, file: File): Promise<string | null> {
  try {
    // Create file name
    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}/${Date.now()}.${fileExt}`;

    // Remove old file
    const { data: existingFiles } = await supabase.storage
      .from('avatars')
      .list(userId);

    if (existingFiles && existingFiles.length > 0) {
      const filesToDelete = existingFiles.map(f => `${userId}/${f.name}`);
      await supabase.storage.from('avatars').remove(filesToDelete);
    }

    // Upload new file
    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: true
      });

    if (uploadError) {
      console.error('Error uploading avatar:', uploadError);
      return null;
    }

    // Get public URL
    const { data } = supabase.storage
      .from('avatars')
      .getPublicUrl(fileName);

    // Update URL in profile
    const { error: updateError } = await supabase
      .from('profiles')
      .update({ avatar_url: data.publicUrl } as any)
      .eq('id', userId);

    if (updateError) {
      console.error('Error updating profile:', updateError);
      return null;
    }

    return data.publicUrl;
  } catch (error) {
    console.error('Error in uploadProfileAvatar:', error);
    return null;
  }
}

// Delete profile avatar
export async function deleteProfileAvatar(userId: string): Promise<boolean> {
  try {
    // Remove files from storage
    const { data: files } = await supabase.storage
      .from('avatars')
      .list(userId);

    if (files && files.length > 0) {
      const filesToDelete = files.map(f => `${userId}/${f.name}`);
      await supabase.storage.from('avatars').remove(filesToDelete);
    }

    // Remove URL from profile
    const { error } = await supabase
      .from('profiles')
      .update({ avatar_url: null } as any)
      .eq('id', userId);

    if (error) {
      console.error('Error removing avatar from profile:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error in deleteProfileAvatar:', error);
    return false;
  }
}

// ============================================
// TEST ASSIGNMENT APIs
// ============================================

export async function assignTestToStudents(testId: string, studentIds: string[]): Promise<boolean> {
  try {
    const { data, error } = await supabase.rpc('assign_test_to_students', {
      p_test_id: testId,
      p_student_ids: studentIds
    });

    if (error) {
      console.error('Error assigning test to students:', error);
      return false;
    }

    return data?.success === true;
  } catch (error) {
    console.error('Error in assignTestToStudents:', error);
    return false;
  }
}

export async function getTestAssignments(testId: string): Promise<string[]> {
  try {
    const { data, error } = await supabase
      .from('test_assignments')
      .select('student_id')
      .eq('test_id', testId);

    if (error) {
      console.error('Error fetching test assignments:', error);
      return [];
    }

    return Array.isArray(data) ? data.map(a => a.student_id) : [];
  } catch (error) {
    console.error('Error in getTestAssignments:', error);
    return [];
  }
}

export async function getStudentAssignedTests(studentId: string): Promise<any[]> {
  try {
    const { data, error } = await supabase.rpc('get_student_assigned_tests', {
      p_student_id: studentId
    });

    if (error) {
      console.error('Error fetching student assigned tests:', error);
      return [];
    }

    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('Error in getStudentAssignedTests:', error);
    return [];
  }
}

// ============================================
// TEST ATTEMPT APPROVAL APIs
// ============================================

export async function approveTestAttempt(attemptId: string): Promise<boolean> {
  try {
    const { data, error } = await supabase.rpc('approve_test_attempt', {
      p_attempt_id: attemptId
    });

    if (error) {
      console.error('Error approving test attempt:', error);
      return false;
    }

    return data?.success === true;
  } catch (error) {
    console.error('Error in approveTestAttempt:', error);
    return false;
  }
}

export async function getPendingTestAttempts(): Promise<any[]> {
  try {
    const { data, error } = await supabase
      .from('test_attempts')
      .select(`
        *,
        test:tests(title_en, title_hi),
        student:profiles!test_attempts_user_id_fkey(username, email)
      `)
      .eq('approval_status', 'pending_review')
      .order('submitted_at', { ascending: false });

    if (error) {
      console.error('Error fetching pending test attempts:', error);
      return [];
    }

    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('Error in getPendingTestAttempts:', error);
    return [];
  }
}

export async function getApprovedTestAttempts(): Promise<any[]> {
  try {
    const { data, error } = await supabase
      .from('test_attempts')
      .select(`
        *,
        test:tests(title_en, title_hi),
        student:profiles!test_attempts_user_id_fkey(username, email)
      `)
      .eq('approval_status', 'approved')
      .order('approved_at', { ascending: false });

    if (error) {
      console.error('Error fetching approved test attempts:', error);
      return [];
    }

    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('Error in getApprovedTestAttempts:', error);
    return [];
  }
}

// ============================================
// PAYMENT & SUBSCRIPTION APIs
// ============================================

// Payment Settings
export async function getPaymentSettings(): Promise<any> {
  try {
    const { data, error } = await supabase
      .from('payment_settings')
      .select('*')
      .limit(1)
      .maybeSingle();

    if (error) {
      console.error('Error fetching payment settings:', error);
      return { enabled: false, provider: 'razorpay' };
    }

    return data || { enabled: false, provider: 'razorpay' };
  } catch (error) {
    console.error('Error in getPaymentSettings:', error);
    return { enabled: false, provider: 'razorpay' };
  }
}

export async function updatePaymentSettings(settings: any): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('payment_settings')
      .update(settings)
      .eq('id', (await getPaymentSettings()).id);

    if (error) {
      console.error('Error updating payment settings:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error in updatePaymentSettings:', error);
    return false;
  }
}

// Subject Pricing
export async function getSubjectPricing(subjectId: string): Promise<any> {
  try {
    const { data, error } = await supabase
      .from('pricing_subjects')
      .select('*')
      .eq('subject_id', subjectId)
      .maybeSingle();

    if (error && error.code !== 'PGRST116') {
      console.error('Error fetching subject pricing:', error);
    }

    return data || { is_paid: false, price_inr: 0 };
  } catch (error) {
    console.error('Error in getSubjectPricing:', error);
    return { is_paid: false, price_inr: 0 };
  }
}

export async function getAllSubjectPricing(): Promise<any[]> {
  try {
    const { data, error } = await supabase
      .from('pricing_subjects')
      .select('*, subjects(title)')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching all subject pricing:', error);
      return [];
    }

    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('Error in getAllSubjectPricing:', error);
    return [];
  }
}

export async function upsertSubjectPricing(subjectId: string, pricing: any): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('pricing_subjects')
      .upsert({
        subject_id: subjectId,
        ...pricing,
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'subject_id'
      });

    if (error) {
      console.error('Error upserting subject pricing:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error in upsertSubjectPricing:', error);
    return false;
  }
}

// PDF Pricing
export async function getPdfPricing(pdfId: string): Promise<any> {
  try {
    const { data, error } = await supabase
      .from('pricing_pdfs')
      .select('*')
      .eq('pdf_id', pdfId)
      .maybeSingle();

    if (error && error.code !== 'PGRST116') {
      console.error('Error fetching PDF pricing:', error);
    }

    return data || { is_paid: false, price_inr: 0, access_type: 'download' };
  } catch (error) {
    console.error('Error in getPdfPricing:', error);
    return { is_paid: false, price_inr: 0, access_type: 'download' };
  }
}

export async function getAllPdfPricing(): Promise<any[]> {
  try {
    const { data, error } = await supabase
      .from('pricing_pdfs')
      .select('*, pdfs(title)')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching all PDF pricing:', error);
      return [];
    }

    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('Error in getAllPdfPricing:', error);
    return [];
  }
}

export async function upsertPdfPricing(pdfId: string, pricing: any): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('pricing_pdfs')
      .upsert({
        pdf_id: pdfId,
        ...pricing,
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'pdf_id'
      });

    if (error) {
      console.error('Error upserting PDF pricing:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error in upsertPdfPricing:', error);
    return false;
  }
}

// Student Access Overrides
export async function getStudentAccessOverride(studentId: string): Promise<any> {
  try {
    const { data, error } = await supabase
      .from('student_access_overrides')
      .select('*')
      .eq('student_id', studentId)
      .maybeSingle();

    if (error && error.code !== 'PGRST116') {
      console.error('Error fetching student access override:', error);
    }

    return data || { is_free_access: false };
  } catch (error) {
    console.error('Error in getStudentAccessOverride:', error);
    return { is_free_access: false };
  }
}

export async function getAllStudentAccessOverrides(): Promise<any[]> {
  try {
    const { data, error } = await supabase
      .from('student_access_overrides')
      .select('*, profiles(email, full_name)')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching all student access overrides:', error);
      return [];
    }

    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('Error in getAllStudentAccessOverrides:', error);
    return [];
  }
}

export async function upsertStudentAccessOverride(studentId: string, override: any): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('student_access_overrides')
      .upsert({
        student_id: studentId,
        ...override,
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'student_id'
      });

    if (error) {
      console.error('Error upserting student access override:', error);
      return false;
    }

    return true;
  } catch (err) {
    console.error('Error upserting student access override:', err);
    return false;
  }
}

// Batch APIs
export async function getAllBatches(): Promise<ClassBatch[]> {
  const { data, error } = await supabase
    .from('class_batches')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching batches:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function createBatch(batch: Omit<ClassBatch, 'id' | 'created_at' | 'updated_at'>): Promise<ClassBatch | null> {
  const { data, error } = await supabase
    .from('class_batches')
    .insert(batch)
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error creating batch:', error);
    return null;
  }
  return data;
}
export async function updateBatch(id: string, batch: Partial<ClassBatch>): Promise<boolean> {
  const { error } = await supabase
    .from('class_batches')
    .update(batch)
    .eq('id', id);

  if (error) {
    console.error('Error updating batch:', error);
    return false;
  }
  return true;
}

export async function deleteBatch(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('class_batches')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting batch:', error);
    return false;
  }
  return true;
}

export async function addStudentToBatch(batchId: string, studentId: string): Promise<boolean> {
  const { error } = await supabase
    .from('batch_students')
    .insert({ batch_id: batchId, student_id: studentId });

  if (error) {
    console.error('Error adding student to batch:', error);
    return false;
  }
  return true;
}

export async function removeStudentFromBatch(batchId: string, studentId: string): Promise<boolean> {
  const { error } = await supabase
    .from('batch_students')
    .delete()
    .eq('batch_id', batchId)
    .eq('student_id', studentId);

  if (error) {
    console.error('Error removing student from batch:', error);
    return false;
  }
  return true;
}

export async function getStudentsByBatch(batchId: string): Promise<Profile[]> {
  const { data, error } = await supabase
    .from('batch_students')
    .select('profiles(*)')
    .eq('batch_id', batchId);

  if (error) {
    console.error('Error fetching batch students:', error);
    return [];
  }
  return data.map((d: any) => d.profiles).filter(Boolean);
}

export async function getStudentBatches(studentId: string): Promise<(ClassBatch & { has_paid?: boolean })[]> {
  const { data, error } = await supabase
    .from('batch_students')
    .select(`
      batch_id,
      class_batches(*)
    `)
    .eq('student_id', studentId);

  if (error) {
    console.error('Error fetching student batches:', error);
    return [];
  }

  const batches = data.map((d: any) => d.class_batches).filter(Boolean);
  
  // Check payment for each batch
  const batchesWithPayment = await Promise.all(batches.map(async (batch) => {
    if (!batch.is_paid) return { ...batch, has_paid: true };
    
    const { data: payment } = await supabase
      .from('batch_payments')
      .select('id')
      .eq('batch_id', batch.id)
      .eq('student_id', studentId)
      .maybeSingle();
    
    return { ...batch, has_paid: !!payment };
  }));

  return batchesWithPayment;
}


// Timetable APIs
export async function getTimetable(): Promise<any[]> {
  const { data, error } = await supabase
    .from('timetable')
    .select(`
      *,
      teacher:profiles!teacher_id(username),
      subject:subjects!subject_id(title),
      batch:class_batches!batch_id(name)
    `)
    .order('day_of_week', { ascending: true })
    .order('start_time', { ascending: true });

  if (error) {
    console.error('Error fetching timetable:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function createTimetableEntry(entry: any) {
  const { data, error } = await supabase
    .from('timetable')
    .insert(entry)
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error creating timetable entry:', error);
    return null;
  }
  return data;
}

export async function deleteTimetableEntry(id: string) {
  const { error } = await supabase
    .from('timetable')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting timetable entry:', error);
    return false;
  }
  return true;
}

// Transactions
export async function createTransaction(transaction: any): Promise<any> {
  try {
    const { data, error } = await supabase
      .from('transactions')
      .insert(transaction)
      .select()
      .single();

    if (error) {
      console.error('Error creating transaction:', error);
      return null;
    }

    return data;
  } catch (error) {
    console.error('Error in createTransaction:', error);
    return null;
  }
}

export async function updateTransaction(transactionId: string, updates: any): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('transactions')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', transactionId);

    if (error) {
      console.error('Error updating transaction:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error in updateTransaction:', error);
    return false;
  }
}

export async function getStudentTransactions(studentId: string): Promise<any[]> {
  try {
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .eq('student_id', studentId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching student transactions:', error);
    return [];
  }
}

// =====================================================
// HR SALARY MANAGEMENT SYSTEM API (Advanced Payroll)

export async function getAllHREmployees(): Promise<HREmployee[]> {
  const { data, error } = await supabase
    .from('view_hr_employee_details')
    .select('*')
    .order('username');

  if (error) {
    console.error('Error fetching HR employees:', error);
    return [];
  }
  return data || [];
}

export async function getHREmployeeByProfileId(profileId: string): Promise<HREmployee | null> {
  const { data, error } = await supabase
    .from('view_hr_employee_details')
    .select('*')
    .eq('profile_id', profileId)
    .maybeSingle();

  if (error) {
    console.error('Error fetching HR employee:', error);
    return null;
  }
  return data;
}

export async function createHREmployee(employee: Omit<HREmployee, 'id' | 'created_at' | 'updated_at' | 'username' | 'email' | 'phone' | 'avatar_url'>): Promise<HREmployee | null> {
  const { data, error } = await supabase
    .from('hr_employees')
    .insert(employee)
    .select()
    .single();

  if (error) {
    console.error('Error creating HR employee:', error);
    return null;
  }
  return data;
}

export async function updateHREmployee(id: string, updates: Partial<HREmployee>): Promise<boolean> {
  // Filter out joined data fields
  const { username, email, phone, avatar_url, ...dbUpdates } = updates as any;
  const { error } = await supabase
    .from('hr_employees')
    .update({ ...dbUpdates, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) {
    console.error('Error updating HR employee:', error);
    return false;
  }
  return true;
}

export async function deleteHREmployee(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('hr_employees')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting HR employee:', error);
    return false;
  }
  return true;
}

export async function getHRAttendance(month: number, year: number): Promise<HRAttendance[]> {
  const startDate = new Date(year, month - 1, 1).toISOString().split('T')[0];
  const endDate = new Date(year, month, 0).toISOString().split('T')[0];

  const { data, error } = await supabase
    .from('hr_attendance')
    .select('*')
    .gte('attendance_date', startDate)
    .lte('attendance_date', endDate);

  if (error) {
    console.error('Error fetching attendance:', error);
    return [];
  }
  return data || [];
}

export async function markHRAttendance(attendance: Omit<HRAttendance, 'id' | 'created_at'>): Promise<boolean> {
  const { error } = await supabase
    .from('hr_attendance')
    .upsert(attendance, { onConflict: 'employee_id,attendance_date' });

  if (error) {
    console.error('Error marking attendance:', error);
    return false;
  }
  return true;
}

export async function autoMarkAttendanceForLiveClasses(date: string): Promise<number> {
  try {
    const { data: liveClasses, error: lcError } = await supabase
      .from('live_classes')
      .select('id, teacher_id')
      .eq('scheduled_date', date);
      
    if (lcError) throw lcError;
    if (!liveClasses || liveClasses.length === 0) return 0;

    let markedCount = 0;
    for (const lc of liveClasses) {
      if (!lc.teacher_id) continue;
      
      const { data: employee } = await supabase
        .from('hr_employees')
        .select('id')
        .eq('profile_id', lc.teacher_id)
        .maybeSingle();
        
      if (employee) {
        await markHRAttendance({
          employee_id: employee.id,
          attendance_date: date,
          status: 'present',
          auto_marked: true,
          live_class_id: lc.id,
          total_hours: 1.5,
          is_late: false,
          late_minutes: 0,
        });
        markedCount++;
      }
    }
    return markedCount;
  } catch (err) {
    console.error('Error auto-marking attendance:', err);
    return 0;
  }
}

export async function getAllHRLeaves(): Promise<HRLeave[]> {
  const { data, error } = await supabase
    .from('hr_leaves')
    .select(`
      *,
      hr_employees!inner (
        profiles!inner (
          full_name
        )
      )
    `)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching all leaves:', error);
    return [];
  }

  return data.map(leave => ({
    ...leave,
    employee_name: (leave as any).hr_employees?.profiles?.full_name
  }));
}

export async function getHREmployeeLeaves(employeeId: string): Promise<HRLeave[]> {
  const { data, error } = await supabase
    .from('hr_leaves')
    .select('*')
    .eq('employee_id', employeeId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching employee leaves:', error);
    return [];
  }
  return data || [];
}

export async function createHRLeave(leave: Omit<HRLeave, 'id' | 'status' | 'approved_by' | 'created_at' | 'updated_at'>): Promise<boolean> {
  const { error } = await supabase
    .from('hr_leaves')
    .insert(leave);

  if (error) {
    console.error('Error applying for leave:', error);
    return false;
  }
  return true;
}

export async function updateHRLeaveStatus(id: string, status: LeaveStatus, approvedBy: string): Promise<boolean> {
  const { error } = await supabase
    .from('hr_leaves')
    .update({ status, approved_by: approvedBy, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) {
    console.error('Error updating leave status:', error);
    return false;
  }
  return true;
}

export async function getHRPerformance(month: number, year: number): Promise<HRPerformance[]> {
  const { data, error } = await supabase
    .from('hr_performance')
    .select('*')
    .eq('month', month)
    .eq('year', year);

  if (error) {
    console.error('Error fetching performance:', error);
    return [];
  }
  return data || [];
}

export async function calculatePayroll(month: number, year: number): Promise<boolean> {
  try {
    const employees = await getAllHREmployees();
    const attendance = await getHRAttendance(month, year);
    const leaves = await getAllHRLeaves();
    const performances = await getHRPerformance(month, year);
    
    const daysInMonth = new Date(year, month, 0).getDate();
    
    for (const emp of employees) {
      const empAttendance = attendance.filter(a => a.employee_id === emp.id);
      const empLeaves = leaves.filter(l => l.employee_id === emp.id && l.status === 'approved' && new Date(l.start_date).getMonth() + 1 === month);
      const empPerf = performances.find(p => p.employee_id === emp.id);
      
      const presentDays = empAttendance.filter(a => a.status === 'present').length;
      const halfDays = empAttendance.filter(a => a.status === 'half_day').length;
      const paidLeaves = empLeaves.filter(l => l.leave_type === 'paid').length;
      const unpaidLeaves = empLeaves.filter(l => l.leave_type === 'unpaid').length;
      
      const effectiveWorkingDays = presentDays + (halfDays * 0.5) + paidLeaves;
      
      let baseAmount = 0;
      let overtimePay = 0;
      let latePenalty = empAttendance.reduce((acc, curr) => acc + (curr.is_late ? (emp.base_salary / daysInMonth / 8) : 0), 0);
      
      if (emp.salary_type === 'fixed') {
        baseAmount = (emp.base_salary / daysInMonth) * effectiveWorkingDays;
      } else if (emp.salary_type === 'per_class') {
        baseAmount = emp.per_class_rate * (empPerf?.classes_taken || 0);
      } else if (emp.salary_type === 'hourly') {
        const totalHours = empAttendance.reduce((acc, curr) => acc + curr.total_hours, 0);
        baseAmount = emp.hourly_rate * totalHours;
      }
      
      const bonusAmount = empPerf ? empPerf.bonus_amount : 0;
      const hraAmount = (emp.hra / daysInMonth) * effectiveWorkingDays;
      const allowancesAmount = (emp.allowances / daysInMonth) * effectiveWorkingDays;
      
      const grossSalary = baseAmount + hraAmount + allowancesAmount + overtimePay + bonusAmount - latePenalty;
      const pfDeduction = emp.pf_applicable ? (grossSalary * (emp.pf_percentage / 100)) : 0;
      const netSalary = grossSalary - pfDeduction;

      await createHRSalaryRecord({
        employee_id: emp.id,
        month,
        year,
        total_working_days: daysInMonth,
        present_days: presentDays,
        absent_days: daysInMonth - presentDays - halfDays - paidLeaves - unpaidLeaves,
        paid_leaves: paidLeaves,
        unpaid_leaves: unpaidLeaves,
        base_amount: baseAmount,
        hra_amount: hraAmount,
        allowances_amount: allowancesAmount,
        overtime_hours: 0,
        overtime_pay: 0,
        bonus_amount: bonusAmount,
        late_penalty_amount: latePenalty,
        tax_deduction: 0,
        pf_deduction: pfDeduction,
        other_deductions: 0,
        gross_salary: grossSalary,
        net_salary: netSalary,
        payment_status: 'pending',
        salary_breakdown: {
          calculation_date: new Date().toISOString(),
          effective_days: effectiveWorkingDays
        }
      });
    }
    return true;
  } catch (err) {
    console.error('Error calculating payroll:', err);
    return false;
  }
}

export async function getHRSalaryRecords(month: number, year: number, employeeId?: string): Promise<HRSalaryRecord[]> {
  let query = supabase
    .from('hr_salary_records')
    .select(`
      *,
      hr_employees!inner (
        designation,
        bank_name,
        account_number,
        profiles!inner (
          full_name
        )
      )
    `)
    .eq('month', month)
    .eq('year', year);

  if (employeeId) {
    query = query.eq('employee_id', employeeId);
  }

  const { data, error } = await query.order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching HR salary records:', error);
    return [];
  }
  
  return (data || []).map(record => ({
    ...record,
    employee_name: (record as any).hr_employees?.profiles?.full_name,
    designation: (record as any).hr_employees?.designation,
    bank_name: (record as any).hr_employees?.bank_name,
    account_number: (record as any).hr_employees?.account_number
  }));
}

export async function createHRSalaryRecord(record: Omit<HRSalaryRecord, 'id' | 'created_at'>): Promise<boolean> {
  const { error } = await supabase
    .from('hr_salary_records')
    .upsert(record, { onConflict: 'employee_id,month,year' });

  if (error) {
    console.error('Error creating salary record:', error);
    return false;
  }
  return true;
}

export async function updateHRSalaryPaymentStatus(id: string, status: 'pending' | 'paid'): Promise<boolean> {
  const { error } = await supabase
    .from('hr_salary_records')
    .update({ 
      payment_status: status, 
      paid_at: status === 'paid' ? new Date().toISOString() : null 
    })
    .eq('id', id);

  if (error) {
    console.error('Error updating payment status:', error);
    return false;
  }
  return true;
}

export async function logHRAction(action: string, table: string, id: string, oldData: any, newData: any): Promise<void> {
  await supabase
    .from('hr_audit_logs')
    .insert({
      action,
      table_name: table,
      record_id: id,
      old_data: oldData,
      new_data: newData
    });
}

export async function getAllTransactions(): Promise<any[]> {
  try {
    const { data, error } = await supabase
      .from('transactions')
      .select('*, profiles(email, full_name)')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching all transactions:', error);
      return [];
    }

    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('Error in getAllTransactions:', error);
    return [];
  }
}

// Live Chat APIs
export async function getLiveChatMessages(classId: string): Promise<LiveClassComment[]> {
  const { data, error } = await supabase
    .from('live_chat')
    .select(`
      *,
      profile:profiles(username, avatar_url)
    `)
    .eq('class_id', classId)
    .order('created_at', { ascending: true });

  if (error) {
    console.error('Error fetching chat messages:', error);
    return [];
  }
  return data as any;
}

export async function sendChatMessage(classId: string, userId: string, message: string): Promise<boolean> {
  const { error } = await supabase
    .from('live_chat')
    .insert({ class_id: classId, user_id: userId, message });

  if (error) {
    console.error('Error sending chat message:', error);
    return false;
  }
  return true;
}

// Notes APIs
export async function getNote(classId: string, userId: string): Promise<string | null> {
  const { data, error } = await supabase
    .from('notes')
    .select('content')
    .eq('class_id', classId)
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    console.error('Error fetching note:', error);
    return null;
  }
  return data?.content || null;
}

export async function saveNote(classId: string, userId: string, content: string): Promise<boolean> {
  const { data: existing } = await supabase
    .from('notes')
    .select('id')
    .eq('class_id', classId)
    .eq('user_id', userId)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase
      .from('notes')
      .update({ content, updated_at: new Date().toISOString() })
      .eq('id', existing.id);
    return !error;
  } else {
    const { error } = await supabase
      .from('notes')
      .insert({ class_id: classId, user_id: userId, content });
    return !error;
  }
}

// Entitlements
export async function checkStudentAccess(studentId: string, itemType: string, itemId: string): Promise<boolean> {
  try {
    const { data, error } = await supabase
      .rpc('check_student_access', {
        p_student_id: studentId,
        p_item_type: itemType,
        p_item_id: itemId
      });

    if (error) {
      console.error('Error checking student access:', error);
      return false;
    }

    return data === true;
  } catch (error) {
    console.error('Error in checkStudentAccess:', error);
    return false;
  }
}

export async function getStudentEntitlements(studentId: string): Promise<any[]> {
  try {
    const { data, error } = await supabase
      .from('entitlements')
      .select('*')
      .eq('student_id', studentId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching student entitlements:', error);
      return [];
    }

    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('Error in getStudentEntitlements:', error);
    return [];
  }
}

export async function getItemPricing(itemType: string, itemId: string): Promise<any> {
  try {
    const { data, error } = await supabase
      .rpc('get_item_pricing', {
        p_item_type: itemType,
        p_item_id: itemId
      });

    if (error) {
      console.error('Error fetching item pricing:', error);
      return { is_paid: false, price_inr: 0 };
    }

    return data || { is_paid: false, price_inr: 0 };
  } catch (error) {
    console.error('Error in getItemPricing:', error);
    return { is_paid: false, price_inr: 0 };
  }
}

export async function createEntitlementFromTransaction(transactionId: string): Promise<boolean> {
  try {
    const { data, error } = await supabase
      .rpc('create_entitlement_from_transaction', {
        p_transaction_id: transactionId
      });

    if (error) {
      console.error('Error creating entitlement:', error);
      return false;
    }

    return data?.success === true;
  } catch (error) {
    console.error('Error in createEntitlementFromTransaction:', error);
    return false;
  }
}

// Govt Jobs APIs
export async function getAllGovtJobCategories(): Promise<GovtJobCategory[]> {
  const { data, error } = await supabase
    .from('govt_job_categories')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching govt job categories:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function getGovtJobCategory(id: string): Promise<GovtJobCategory | null> {
  const { data, error } = await supabase
    .from('govt_job_categories')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('Error fetching govt job category:', error);
    return null;
  }
  return data;
}

export async function createGovtJobCategory(
  category: Omit<GovtJobCategory, 'id' | 'created_at' | 'updated_at'>
): Promise<GovtJobCategory | null> {
  const { data, error } = await supabase
    .from('govt_job_categories')
    .insert(category)
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error creating govt job category:', error);
    return null;
  }
  return data;
}

export async function updateGovtJobCategory(
  id: string,
  updates: Partial<Omit<GovtJobCategory, 'id' | 'created_at' | 'updated_at'>>
): Promise<boolean> {
  const { error } = await supabase
    .from('govt_job_categories')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) {
    console.error('Error updating govt job category:', error);
    return false;
  }
  return true;
}

export async function deleteGovtJobCategory(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('govt_job_categories')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting govt job category:', error);
    return false;
  }
  return true;
}

export async function getGovtJobItemsByCategory(categoryId: string): Promise<GovtJobItem[]> {
  const { data, error } = await supabase
    .from('govt_job_items')
    .select('*')
    .eq('category_id', categoryId)
    .order('publish_date', { ascending: false });

  if (error) {
    console.error('Error fetching govt job items:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function getAllGovtJobCategoriesWithItems(): Promise<GovtJobCategoryWithItems[]> {
  const categories = await getAllGovtJobCategories();
  
  const categoriesWithItems = await Promise.all(
    categories.map(async (category) => {
      const items = await getGovtJobItemsByCategory(category.id);
      return {
        ...category,
        items,
        item_count: items.length,
      };
    })
  );

  return categoriesWithItems;
}

export async function createGovtJobItem(
  item: Omit<GovtJobItem, 'id' | 'created_at' | 'updated_at'>
): Promise<GovtJobItem | null> {
  const { data, error } = await supabase
    .from('govt_job_items')
    .insert(item)
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error creating govt job item:', error);
    return null;
  }
  return data;
}

export async function updateGovtJobItem(
  id: string,
  updates: Partial<Omit<GovtJobItem, 'id' | 'created_at' | 'updated_at'>>
): Promise<boolean> {
  const { error } = await supabase
    .from('govt_job_items')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) {
    console.error('Error updating govt job item:', error);
    return false;
  }
  return true;
}

export async function deleteGovtJobItem(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('govt_job_items')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting govt job item:', error);
    return false;
  }
  return true;
}

export async function getWebsiteSetting(key: string): Promise<string | null> {
  const { data, error } = await supabase
    .from('website_settings')
    .select('setting_value')
    .eq('setting_key', key)
    .maybeSingle();

  if (error) {
    console.error('Error fetching website setting:', error);
    return null;
  }
  return data?.setting_value || null;
}

export async function updateWebsiteSetting(key: string, value: string): Promise<boolean> {
  const { error } = await supabase
    .from('website_settings')
    .upsert(
      { setting_key: key, setting_value: value, updated_at: new Date().toISOString() },
      { onConflict: 'setting_key' }
    );

  if (error) {
    console.error('Error updating website setting:', error);
    return false;
  }
  return true;
}

// ============================================
// Daily Current Affairs APIs
// ============================================

export async function getAllCurrentAffairs(): Promise<DailyCurrentAffair[]> {
  const { data, error } = await supabase
    .from('daily_current_affairs')
    .select('*')
    .order('posted_at', { ascending: false });

  if (error) {
    console.error('Error fetching current affairs:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function getEnabledCurrentAffairs(limit = 50): Promise<DailyCurrentAffair[]> {
  const { data, error } = await supabase
    .from('current_affairs_posts')
    .select('*')
    .order('post_date', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error fetching enabled current affairs:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}


export async function getDailyCurrentAffairs(limit = 10): Promise<DailyCurrentAffair[]> {
  try {
    const { data, error } = await supabase
      .from('current_affairs_posts')
      .select('*')
      .order('post_date', { ascending: false })
      .limit(limit);
    
    if (error) throw error;
    return (data as DailyCurrentAffair[]) || [];
  } catch (error) {
    console.error('Error fetching current affairs:', error);
    return [];
  }
};



export async function createCurrentAffairsPost(
  affair: Omit<DailyCurrentAffair, 'id' | 'created_at' | 'updated_at' | 'posted_at'>
): Promise<DailyCurrentAffair | null> {
  return createCurrentAffair(affair);
}

export async function updateCurrentAffairsPost(
  id: string,
  updates: Partial<Omit<DailyCurrentAffair, 'id' | 'created_at' | 'updated_at'>>
): Promise<boolean> {
  return updateCurrentAffair(id, updates);
}

export async function deleteCurrentAffairsPost(id: string): Promise<boolean> {
  return deleteCurrentAffair(id);
}

export async function getCurrentAffair(id: string): Promise<DailyCurrentAffair | null> {
  const { data, error } = await supabase
    .from('daily_current_affairs')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('Error fetching current affair:', error);
    return null;
  }
  return data;
}

export async function createCurrentAffair(
  affair: Omit<DailyCurrentAffair, 'id' | 'created_at' | 'updated_at' | 'posted_at' | 'post_date'>
): Promise<DailyCurrentAffair | null> {
  const { data, error } = await supabase
    .from('current_affairs_posts')
    .insert({
      ...affair,
      post_date: new Date().toISOString(),
    })
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error creating current affair:', error);
    return null;
  }
  return data;
}

export async function updateCurrentAffair(
  id: string,
  updates: Partial<Omit<DailyCurrentAffair, 'id' | 'created_at' | 'updated_at'>>
): Promise<boolean> {
  const { error } = await supabase
    .from('current_affairs_posts')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) {
    console.error('Error updating current affair:', error);
    return false;
  }
  return true;
}

export async function deleteCurrentAffair(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('daily_current_affairs')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting current affair:', error);
    return false;
  }
  return true;
}

// ============================================
// WhatsApp Webhook Logs APIs
// ============================================

export async function getWhatsAppWebhookLogs(limit = 100): Promise<WhatsAppWebhookLog[]> {
  const { data, error } = await supabase
    .from('whatsapp_webhook_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Error fetching webhook logs:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

// ============================================
// Social Media Links APIs
// ============================================

export async function getAllSocialCategories(): Promise<SocialMediaCategoryWithLinks[]> {
  const { data, error } = await supabase
    .from('social_media_categories')
    .select('*, social_media_links(*)')
    .order('display_order', { ascending: true });

  if (error) {
    console.error('Error fetching social categories:', error);
    return [];
  }
  return Array.isArray(data) ? data.map(cat => ({
    ...cat,
    links: cat.social_media_links || [],
    link_count: cat.social_media_links?.length || 0,
  })) : [];
}

export async function getEnabledSocialCategories(): Promise<SocialMediaCategoryWithLinks[]> {
  const { data, error } = await supabase
    .from('social_media_categories')
    .select('*, social_media_links!inner(*)')
    .eq('is_enabled', true)
    .eq('social_media_links.is_enabled', true)
    .order('display_order', { ascending: true });

  if (error) {
    console.error('Error fetching enabled social categories:', error);
    return [];
  }
  return Array.isArray(data) ? data.map(cat => ({
    ...cat,
    links: cat.social_media_links || [],
    link_count: cat.social_media_links?.length || 0,
  })) : [];
}

export async function getSocialCategory(id: string): Promise<SocialMediaCategory | null> {
  const { data, error } = await supabase
    .from('social_media_categories')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('Error fetching social category:', error);
    return null;
  }
  return data;
}

export async function createSocialCategory(
  category: Omit<SocialMediaCategory, 'id' | 'created_at' | 'updated_at'>
): Promise<SocialMediaCategory | null> {
  const { data, error } = await supabase
    .from('social_media_categories')
    .insert(category)
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error creating social category:', error);
    return null;
  }
  return data;
}

export async function updateSocialCategory(
  id: string,
  updates: Partial<Omit<SocialMediaCategory, 'id' | 'created_at' | 'updated_at'>>
): Promise<boolean> {
  const { error } = await supabase
    .from('social_media_categories')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) {
    console.error('Error updating social category:', error);
    return false;
  }
  return true;
}

export async function deleteSocialCategory(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('social_media_categories')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting social category:', error);
    return false;
  }
  return true;
}

export async function getSocialLinksByCategory(categoryId: string): Promise<SocialMediaLink[]> {
  const { data, error } = await supabase
    .from('social_media_links')
    .select('*')
    .eq('category_id', categoryId)
    .order('display_order', { ascending: true });

  if (error) {
    console.error('Error fetching social links:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function getSocialLink(id: string): Promise<SocialMediaLink | null> {
  const { data, error } = await supabase
    .from('social_media_links')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('Error fetching social link:', error);
    return null;
  }
  return data;
}

export async function createSocialLink(
  link: Omit<SocialMediaLink, 'id' | 'created_at' | 'updated_at'>
): Promise<SocialMediaLink | null> {
  const { data, error } = await supabase
    .from('social_media_links')
    .insert(link)
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error creating social link:', error);
    return null;
  }
  return data;
}

export async function updateSocialLink(
  id: string,
  updates: Partial<Omit<SocialMediaLink, 'id' | 'created_at' | 'updated_at'>>
): Promise<boolean> {
  const { error } = await supabase
    .from('social_media_links')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) {
    console.error('Error updating social link:', error);
    return false;
  }
  return true;
}

export async function deleteSocialLink(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('social_media_links')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting social link:', error);
    return false;
  }
  return true;
}

// ============================================
// PDF Access & Enrollment Helpers
// ============================================

/**
 * Check if user has access to view PDFs
 * Returns true if user is admin, co-admin, or has active course enrollment
 */
export async function checkUserPDFAccess(userId: string): Promise<{ hasAccess: boolean; message?: string }> {
  try {
    // Check user role
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', userId)
      .maybeSingle();

    if (profileError || !profile) {
      return { hasAccess: false, message: 'Profile not found' };
    }

    // Admin and co-admin have full access
    if (profile.role === 'admin' || profile.role === 'co-admin') {
      return { hasAccess: true };
    }

    // For students, check if they have any active enrollment
    if (profile.role === 'student') {
      const { data: enrollments, error: enrollmentError } = await supabase
        .from('course_enrollments')
        .select('id')
        .eq('user_id', userId)
        .eq('is_active', true)
        .limit(1);

      if (enrollmentError) {
        console.error('Error checking enrollments:', enrollmentError);
        return { hasAccess: false, message: 'Error checking enrollment status' };
      }

      if (!enrollments || enrollments.length === 0) {
        return { 
          hasAccess: false, 
          message: 'You need to be enrolled in a course to access this content. Please contact your administrator.' 
        };
      }

      return { hasAccess: true };
    }

    return { hasAccess: false, message: 'Access denied' };
  } catch (err) {
    console.error('Error in checkUserPDFAccess:', err);
    return { hasAccess: false, message: 'An error occurred while checking access' };
  }
}

/**
 * Get secure PDF URL using Edge Function
 * This ensures PDFs are served with proper inline headers and access control
 */
export async function getSecurePDFUrl(filePath: string, userId: string): Promise<{ url: string | null; error?: string }> {
  try {
    // First check if user has access
    const accessCheck = await checkUserPDFAccess(userId);
    if (!accessCheck.hasAccess) {
      return { url: null, error: accessCheck.message || 'Access denied' };
    }

    // Get the Supabase URL from environment or use default
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    if (!supabaseUrl) {
      console.error('Supabase URL not configured');
      return { url: null, error: 'Configuration error' };
    }

    // Clean the file path
    const cleanPath = filePath.replace(/^pdfs\//, '');
    
    // Build Edge Function URL
    const edgeFunctionUrl = `${supabaseUrl}/functions/v1/serve-pdf?path=${encodeURIComponent(cleanPath)}`;
    
    return { url: edgeFunctionUrl };
  } catch (err) {
    console.error('Error in getSecurePDFUrl:', err);
    return { url: null, error: 'Failed to generate PDF URL' };
  }
}

/**
 * Legacy function - kept for backward compatibility
 * Use getSecurePDFUrl instead for better security
 */
export async function getPDFSignedUrl(filePath: string): Promise<string | null> {
  try {
    // Remove 'pdfs/' prefix if it exists
    const cleanPath = filePath.replace(/^pdfs\//, '');
    
    const { data, error } = await supabase
      .storage
      .from('pdfs')
      .createSignedUrl(cleanPath, 3600); // 1 hour expiry

    if (error) {
      console.error('Error creating signed URL:', error);
      return null;
    }
    return data.signedUrl;
  } catch (err) {
    console.error('Error in getPDFSignedUrl:', err);
    return null;
  }
}

// ============================================
// YouTube URL Converter Helper
// ============================================

export function convertYouTubeUrl(url: string): string {
  try {
    // Already an embed URL
    if (url.includes('youtube.com/embed/')) {
      return url;
    }

    // Extract video ID from various YouTube URL formats
    let videoId = '';
    
    // Format: https://www.youtube.com/shorts/VIDEO_ID
    if (url.includes('youtube.com/shorts/')) {
      videoId = url.split('youtube.com/shorts/')[1]?.split('?')[0] || '';
    }
    // Format: https://www.youtube.com/watch?v=VIDEO_ID
    else if (url.includes('youtube.com/watch')) {
      const urlParams = new URLSearchParams(new URL(url).search);
      videoId = urlParams.get('v') || '';
    }
    // Format: https://youtu.be/VIDEO_ID
    else if (url.includes('youtu.be/')) {
      videoId = url.split('youtu.be/')[1]?.split('?')[0] || '';
    }
    // Format: https://www.youtube.com/v/VIDEO_ID
    else if (url.includes('youtube.com/v/')) {
      videoId = url.split('youtube.com/v/')[1]?.split('?')[0] || '';
    }

    if (videoId) {
      return `https://www.youtube.com/embed/${videoId}`;
    }

    // Return original if can't parse
    return url;
  } catch (err) {
    console.error('Error converting YouTube URL:', err);
    return url;
  }
}

// ==================== Live Video Classes APIs ====================

// Categories
export async function getAllLiveClassCategories(): Promise<LiveVideoClassCategory[]> {
  const { data, error } = await supabase
    .from('live_video_classes_categories')
    .select('*')
    .order('display_order', { ascending: true });

  if (error) {
    console.error('Error fetching live class categories:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function createLiveClassCategory(
  category: Omit<LiveVideoClassCategory, 'id' | 'created_at' | 'updated_at'>
): Promise<LiveVideoClassCategory | null> {
  console.log('[API] Creating live class category:', category);
  
  // Get current user for logging
  const { data: { user } } = await supabase.auth.getUser();
  console.log('[API] Current user:', user?.email, 'Role:', user?.user_metadata?.role);
  
  const { data, error } = await supabase
    .from('live_video_classes_categories')
    .insert(category)
    .select()
    .maybeSingle();

  if (error) {
    console.error('[API ERROR] Failed to create live class category');
    console.error('[API ERROR] Error code:', error.code);
    console.error('[API ERROR] Error message:', error.message);
    console.error('[API ERROR] Error details:', error.details);
    console.error('[API ERROR] Error hint:', error.hint);
    
    // Provide user-friendly error messages
    if (error.code === '42501') {
      console.error('[API ERROR] Permission denied - User does not have admin privileges');
      throw new Error('Permission denied. Only administrators can create categories.');
    } else if (error.code === '23505') {
      console.error('[API ERROR] Duplicate category name');
      throw new Error('A category with this name already exists.');
    } else {
      throw new Error(error.message || 'Failed to create category');
    }
  }
  
  console.log('[API SUCCESS] Category created:', data);
  return data;
}

export async function updateLiveClassCategory(
  id: string,
  updates: Partial<LiveVideoClassCategory>
): Promise<boolean> {
  const { error } = await supabase
    .from('live_video_classes_categories')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) {
    console.error('Error updating live class category:', error);
    return false;
  }
  return true;
}

export async function deleteLiveClassCategory(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('live_video_classes_categories')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting live class category:', error);
    return false;
  }
  return true;
}

// Live Classes
export async function getAllLiveClasses(): Promise<LiveVideoClassWithCategory[]> {
  const { data, error } = await supabase
    .from('live_video_classes')
    .select(`
      *,
      category:live_video_classes_categories(*)
    `)
    .order('scheduled_at', { ascending: false });

  if (error) {
    console.error('Error fetching live classes:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function getLiveClassesByCategory(categoryId: string): Promise<LiveVideoClassWithCategory[]> {
  const { data, error } = await supabase
    .from('live_video_classes')
    .select(`
      *,
      category:live_video_classes_categories(*)
    `)
    .eq('category_id', categoryId)
    .eq('is_enabled', true)
    .order('scheduled_at', { ascending: false });

  if (error) {
    console.error('Error fetching live classes by category:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function getLiveClass(id: string): Promise<LiveVideoClassWithCategory | null> {
  const { data, error } = await supabase
    .from('live_video_classes')
    .select(`
      *,
      category:live_video_classes_categories(*)
    `)
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('Error fetching live class:', error);
    return null;
  }
  return data;
}

export async function createLiveClass(
  liveClass: Omit<LiveVideoClass, 'id' | 'created_at' | 'updated_at'>
): Promise<LiveVideoClass | null> {
  console.log('[API] Creating live class:', liveClass);
  
  // Get current user for logging
  const { data: { user } } = await supabase.auth.getUser();
  console.log('[API] Current user:', user?.email);
  
  const { data, error } = await supabase
    .from('live_video_classes')
    .insert(liveClass)
    .select()
    .maybeSingle();

  if (error) {
    console.error('[API ERROR] Failed to create live class');
    console.error('[API ERROR] Error code:', error.code);
    console.error('[API ERROR] Error message:', error.message);
    console.error('[API ERROR] Error details:', error.details);
    console.error('[API ERROR] Error hint:', error.hint);
    
    // Provide user-friendly error messages
    if (error.code === '42501') {
      console.error('[API ERROR] Permission denied - User does not have admin privileges');
      throw new Error('Permission denied. Only administrators can create live classes.');
    } else if (error.code === '23503') {
      console.error('[API ERROR] Foreign key violation - Invalid category_id');
      throw new Error('Invalid category selected. Please select a valid category.');
    } else if (error.code === '23502') {
      console.error('[API ERROR] Not null violation - Missing required field');
      throw new Error('Missing required fields. Please fill in all required information.');
    } else {
      throw new Error(error.message || 'Failed to create live class');
    }
  }
  
  console.log('[API] Live class created successfully:', data);
  return data;
}

export async function updateLiveClass(
  id: string,
  updates: Partial<LiveVideoClass>
): Promise<boolean> {
  const { error } = await supabase
    .from('live_video_classes')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) {
    console.error('Error updating live class:', error);
    return false;
  }
  return true;
}

export async function deleteLiveClass(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('live_video_classes')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting live class:', error);
    return false;
  }
  return true;
}

// Live Class Assignments
export async function assignStudentsToLiveClass(
  liveClassId: string,
  studentIds: string[]
): Promise<boolean> {
  const assignments = studentIds.map(studentId => ({
    live_class_id: liveClassId,
    student_id: studentId,
  }));

  const { error } = await supabase
    .from('live_class_assignments')
    .insert(assignments);

  if (error) {
    console.error('Error assigning students to live class:', error);
    return false;
  }
  return true;
}

export async function purchaseLiveClass(liveClassId: string, userId: string, paymentId: string = 'MOCK_PAYMENT'): Promise<boolean> {
  const { error } = await supabase
    .from('live_class_assignments')
    .upsert({
      live_class_id: liveClassId,
      student_id: userId,
      has_paid: true,
      payment_id: paymentId,
    });

  if (error) {
    console.error('Error purchasing live class:', error);
    return false;
  }
  return true;
}

export async function purchaseBatch(batchId: string, userId: string, amount: number, paymentId: string = 'MOCK_PAYMENT'): Promise<boolean> {
  const { error } = await supabase
    .from('batch_payments')
    .upsert({
      batch_id: batchId,
      student_id: userId,
      amount_paid: amount,
      payment_id: paymentId,
    });

  if (error) {
    console.error('Error purchasing batch:', error);
    return false;
  }
  return true;
}

export async function checkLiveClassAccess(
  liveClassId: string,
  userId: string
): Promise<{ hasAccess: boolean; hasPaid: boolean }> {
  const { data: liveClass, error: classError } = await supabase
    .from('live_video_classes')
    .select('assigned_to_all, is_paid, batch_id')
    .eq('id', liveClassId)
    .maybeSingle();

  if (!liveClass || classError) {
    return { hasAccess: false, hasPaid: false };
  }

  let hasAccess = false;
  let hasPaid = false;

  // Check Batch Access if assigned to a batch
  if (liveClass.batch_id) {
    const { data: batchMembership } = await supabase
      .from('batch_students')
      .select('batch_id')
      .eq('batch_id', liveClass.batch_id)
      .eq('student_id', userId)
      .maybeSingle();
    
    if (batchMembership) {
      hasAccess = true;
      
      // Check if the batch itself is paid
      const { data: batchInfo } = await supabase
        .from('class_batches')
        .select('is_paid')
        .eq('id', liveClass.batch_id)
        .maybeSingle();
      
      if (batchInfo?.is_paid) {
        const { data: batchPayment } = await supabase
          .from('batch_payments')
          .select('id')
          .eq('batch_id', liveClass.batch_id)
          .eq('student_id', userId)
          .maybeSingle();
        
        if (!batchPayment) {
          hasPaid = false; // Must pay for batch
        } else {
          hasPaid = true;
        }
      } else {
        hasPaid = true; // Batch is free
      }
    }
  } else if (liveClass.assigned_to_all) {
    hasAccess = true;
    hasPaid = true; // Global classes are usually free unless is_paid is true
  }

  // Override/Refine with specific class assignment/payment
  const { data: classAssignment } = await supabase
    .from('live_class_assignments')
    .select('has_paid')
    .eq('live_class_id', liveClassId)
    .eq('student_id', userId)
    .maybeSingle();

  if (classAssignment) {
    hasAccess = true;
    if (classAssignment.has_paid) {
      hasPaid = true;
    }
  }

  // Final check: if the class itself is specifically marked as paid
  if (liveClass.is_paid && !hasPaid) {
    // If it's a paid class, and we don't have a record of payment yet
    if (classAssignment?.has_paid) {
      hasPaid = true;
    } else {
      hasPaid = false;
    }
  }

  return { hasAccess, hasPaid };
}

// Live Class Comments
export async function getLiveClassComments(liveClassId: string): Promise<LiveClassComment[]> {
  const { data, error } = await supabase
    .from('live_class_comments')
    .select(`
      *,
      user:profiles(id, username, avatar_url)
    `)
    .eq('live_class_id', liveClassId)
    .eq('is_deleted', false)
    .order('created_at', { ascending: true });

  if (error) {
    console.error('Error fetching live class comments:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function createLiveClassComment(
  liveClassId: string,
  userId: string,
  commentText: string
): Promise<LiveClassComment | null> {
  const { data, error } = await supabase
    .from('live_class_comments')
    .insert({
      live_class_id: liveClassId,
      user_id: userId,
      comment_text: commentText,
    })
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error creating live class comment:', error);
    return null;
  }
  return data;
}

export async function deleteLiveClassComment(commentId: string): Promise<boolean> {
  const { error } = await supabase
    .from('live_class_comments')
    .update({ is_deleted: true })
    .eq('id', commentId);

  if (error) {
    console.error('Error deleting live class comment:', error);
    return false;
  }
  return true;
}

// ==================== Notifications APIs ====================

export async function getAllNotifications(): Promise<Notification[]> {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching notifications:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function getEnabledNotifications(userId?: string): Promise<NotificationWithReadStatus[]> {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('is_enabled', true)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching enabled notifications:', error);
    return [];
  }

  if (!userId || !Array.isArray(data)) {
    return data || [];
  }

  // Get read status for user
  const { data: reads } = await supabase
    .from('notification_reads')
    .select('notification_id')
    .eq('user_id', userId);

  const readIds = new Set(reads?.map(r => r.notification_id) || []);

  return data.map(notification => ({
    ...notification,
    is_read: readIds.has(notification.id),
  }));
}

export async function createNotification(
  notification: Omit<Notification, 'id' | 'created_at' | 'updated_at'>
): Promise<Notification | null> {
  const { data, error } = await supabase
    .from('notifications')
    .insert(notification)
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error creating notification:', error);
    return null;
  }
  return data;
}

export async function updateNotification(
  id: string,
  updates: Partial<Notification>
): Promise<boolean> {
  const { error } = await supabase
    .from('notifications')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) {
    console.error('Error updating notification:', error);
    return false;
  }
  return true;
}

export async function deleteNotification(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('notifications')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting notification:', error);
    return false;
  }
  return true;
}

export async function markNotificationAsRead(
  notificationId: string,
  userId: string
): Promise<boolean> {
  const { error } = await supabase
    .from('notification_reads')
    .insert({
      notification_id: notificationId,
      user_id: userId,
    });

  if (error && error.code !== '23505') { // Ignore duplicate key error
    console.error('Error marking notification as read:', error);
    return false;
  }
  return true;
}

export async function getUnreadNotificationCount(userId: string): Promise<number> {
  const { data: allNotifications } = await supabase
    .from('notifications')
    .select('id')
    .eq('is_enabled', true);

  const { data: readNotifications } = await supabase
    .from('notification_reads')
    .select('notification_id')
    .eq('user_id', userId);

  const totalCount = allNotifications?.length || 0;
  const readCount = readNotifications?.length || 0;

  return totalCount - readCount;
}

// ==================== Live Streaming APIs ====================

export async function createLiveStreamSession(
  liveClassId: string,
  broadcasterId: string
): Promise<import('@/types/types').LiveStreamSession | null> {
  // Generate unique stream key
  const streamKey = `stream_${Date.now()}_${Math.random().toString(36).substring(7)}`;
  
  const { data, error } = await supabase
    .from('live_stream_sessions')
    .insert({
      live_class_id: liveClassId,
      broadcaster_id: broadcasterId,
      stream_key: streamKey,
      status: 'preparing',
      viewer_count: 0,
    })
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error creating live stream session:', error);
    return null;
  }
  
  // Update live class with stream session ID
  if (data) {
    await supabase
      .from('live_video_classes')
      .update({ stream_session_id: data.id })
      .eq('id', liveClassId);
  }
  
  return data;
}

export async function updateLiveStreamStatus(
  sessionId: string,
  status: 'preparing' | 'live' | 'ended' | 'error'
): Promise<boolean> {
  const updates: any = { status, updated_at: new Date().toISOString() };
  
  if (status === 'live') {
    updates.started_at = new Date().toISOString();
  } else if (status === 'ended') {
    updates.ended_at = new Date().toISOString();
  }
  
  const { error } = await supabase
    .from('live_stream_sessions')
    .update(updates)
    .eq('id', sessionId);

  if (error) {
    console.error('Error updating live stream status:', error);
    return false;
  }
  return true;
}

export async function getLiveStreamSession(sessionId: string): Promise<import('@/types/types').LiveStreamSession | null> {
  const { data, error } = await supabase
    .from('live_stream_sessions')
    .select('*')
    .eq('id', sessionId)
    .maybeSingle();

  if (error) {
    console.error('Error fetching live stream session:', error);
    return null;
  }
  return data;
}

export async function getLiveStreamSessionByLiveClass(liveClassId: string): Promise<import('@/types/types').LiveStreamSession | null> {
  const { data, error } = await supabase
    .from('live_stream_sessions')
    .select('*')
    .eq('live_class_id', liveClassId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error('Error fetching live stream session by live class:', error);
    return null;
  }
  return data;
}

export async function joinLiveStream(
  sessionId: string,
  userId: string
): Promise<boolean> {
  const { error } = await supabase
    .from('live_stream_viewers')
    .upsert({
      stream_session_id: sessionId,
      user_id: userId,
      is_active: true,
      joined_at: new Date().toISOString(),
    }, {
      onConflict: 'stream_session_id,user_id'
    });

  if (error) {
    console.error('Error joining live stream:', error);
    return false;
  }
  return true;
}

export async function leaveLiveStream(
  sessionId: string,
  userId: string
): Promise<boolean> {
  const { error } = await supabase
    .from('live_stream_viewers')
    .update({
      is_active: false,
      left_at: new Date().toISOString(),
    })
    .eq('stream_session_id', sessionId)
    .eq('user_id', userId);

  if (error) {
    console.error('Error leaving live stream:', error);
    return false;
  }
  return true;
}

export async function getActiveLiveStreams(): Promise<import('@/types/types').LiveStreamSession[]> {
  const { data, error } = await supabase
    .from('live_stream_sessions')
    .select('*')
    .eq('status', 'live')
    .order('started_at', { ascending: false });

  if (error) {
    console.error('Error fetching active live streams:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

// ==================== Co-Admin Creation via Edge Function ====================

export async function createCoAdminViaEdgeFunction(
  username: string,
  password: string,
  phone: string,
  permissions: Omit<import('@/types/types').CoAdminPermissions, 'id' | 'co_admin_id' | 'created_at' | 'updated_at'>
): Promise<{ success: boolean; error?: string }> {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) {
      return { success: false, error: 'Not authenticated' };
    }

    const response = await supabase.functions.invoke('create-coadmin', {
      body: {
        username,
        password,
        phone,
        permissions,
      },
    });

    if (response.error) {
      console.error('Edge Function error:', response.error);
      return { success: false, error: response.error.message };
    }

    const { data } = response;
    if (data && data.success === false) {
      return { success: false, error: data.error };
    }

    return { success: true };
  } catch (error: any) {
    console.error('Error creating co-admin via edge function:', error);
    return { success: false, error: error.message || 'Failed to create co-admin' };
  }
}

// ==================== TEST RANKING APIs ====================

export async function getTestRankings(testId: string): Promise<any[]> {
  const { data, error } = await supabase
    .from('test_rankings')
    .select(`
      *,
      user:profiles!test_rankings_user_id_fkey(id, username, avatar_url)
    `)
    .eq('test_id', testId)
    .order('rank', { ascending: true });

  if (error) {
    console.error('Error fetching test rankings:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function getUserTestRank(testId: string, userId: string): Promise<any | null> {
  const { data, error } = await supabase
    .from('test_rankings')
    .select('*')
    .eq('test_id', testId)
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    console.error('Error fetching user test rank:', error);
    return null;
  }
  return data;
}

export async function calculateTestRankings(testId: string): Promise<boolean> {
  const { error } = await supabase.rpc('calculate_test_rankings', {
    p_test_id: testId
  } as any);

  if (error) {
    console.error('Error calculating test rankings:', error);
    return false;
  }
  return true;
}

// ==================== USER NOTIFICATIONS APIs ====================

export async function getUserNotifications(userId: string): Promise<any[]> {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) {
    console.error('Error fetching user notifications:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function markNotificationRead(notificationId: string): Promise<boolean> {
  const { error } = await supabase.rpc('mark_notification_read', {
    p_notification_id: notificationId
  } as any);

  if (error) {
    console.error('Error marking notification as read:', error);
    return false;
  }
  return true;
}

export async function markAllNotificationsRead(): Promise<boolean> {
  const { error } = await supabase.rpc('mark_all_notifications_read');

  if (error) {
    console.error('Error marking all notifications as read:', error);
    return false;
  }
  return true;
}

export async function sendNotificationToAllStudents(
  title: string,
  message: string,
  type: string = 'info',
  link: string | null = null
): Promise<number> {
  const { data, error } = await supabase.rpc('send_notification_to_all_students', {
    p_title: title,
    p_message: message,
    p_type: type,
    p_link: link
  } as any);

  if (error) {
    console.error('Error sending notification to all students:', error);
    return 0;
  }
  return data || 0;
}

// ==================== LIVE STREAMING APIs ====================

export async function startLiveStream(liveClassId: string, broadcasterId: string): Promise<string | null> {
  const { data, error } = await supabase.rpc('start_live_stream', {
    p_live_class_id: liveClassId,
    p_broadcaster_id: broadcasterId
  } as any);

  if (error) {
    console.error('Error starting live stream:', error);
    return null;
  }
  return data;
}

export async function endLiveStream(sessionId: string): Promise<boolean> {
  const { error } = await supabase.rpc('end_live_stream', {
    p_session_id: sessionId
  } as any);

  if (error) {
    console.error('Error ending live stream:', error);
    return false;
  }
  return true;
}

export async function addLiveStreamViewer(sessionId: string, userId: string): Promise<boolean> {
  const { error } = await supabase
    .from('live_stream_viewers')
    .insert({
      stream_session_id: sessionId,
      user_id: userId,
      joined_at: new Date().toISOString(),
      is_active: true
    });

  if (error) {
    console.error('Error adding live stream viewer:', error);
    return false;
  }
  return true;
}

export async function removeLiveStreamViewer(sessionId: string, userId: string): Promise<boolean> {
  const { error } = await supabase
    .from('live_stream_viewers')
    .update({
      is_active: false,
      left_at: new Date().toISOString()
    })
    .eq('stream_session_id', sessionId)
    .eq('user_id', userId);

  if (error) {
    console.error('Error removing live stream viewer:', error);
    return false;
  }
  return true;
}

export async function getLiveStreamViewerCount(sessionId: string): Promise<number> {
  const { count, error } = await supabase
    .from('live_stream_viewers')
    .select('*', { count: 'exact', head: true })
    .eq('stream_session_id', sessionId)
    .eq('is_active', true);

  if (error) {
    console.error('Error fetching viewer count:', error);
    return 0;
  }
  return count || 0;
}

export async function getPeerConnections(sessionId: string): Promise<any[]> {
  const { data, error } = await supabase
    .from('webrtc_peer_connections')
    .select('*')
    .eq('stream_session_id', sessionId)
    .eq('is_connected', true);

  if (error) {
    console.error('Error fetching peer connections:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

// Website Design Settings APIs
export async function getWebsiteDesignSettings(): Promise<WebsiteDesignSettings | null> {
  const { data, error } = await supabase
    .from('website_design_settings')
    .select('*')
    .maybeSingle();

  if (error) {
    console.error('Error fetching design settings:', error);
    return null;
  }
  return data;
}

export async function updateWebsiteDesignSettings(
  settings: Partial<WebsiteDesignSettings>
): Promise<WebsiteDesignSettings | null> {
  const { id, ...updates } = settings;
  const targetId = id || '00000000-0000-0000-0000-000000000001';

  const { data, error } = await supabase
    .from('website_design_settings')
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq('id', targetId)
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error updating design settings:', error);
    throw error;
  }
  return data;
}

export async function uploadFormulaMedia(file: File, path: string): Promise<string | null> {
  const { data, error } = await supabase.storage
    .from('formula_media')
    .upload(path, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (error) {
    console.error('Error uploading formula media:', error);
    throw error;
  }

  const { data: urlData } = supabase.storage
    .from('formula_media')
    .getPublicUrl(data.path);

  return urlData.publicUrl;
}

// Formula Categories APIs
export async function getFormulaCategories(): Promise<FormulaCategory[]> {
  const { data, error } = await supabase
    .from('formula_categories')
    .select('*')
    .order('display_order', { ascending: true });

  if (error) {
    console.error('Error fetching formula categories:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function getFormulaCategoriesWithContent(): Promise<FormulaCategoryWithContent[]> {
  const { data, error } = await supabase
    .from('formula_categories')
    .select(`
      *,
      formulas:formulas(count),
      calculators:calculators(count)
    `)
    .eq('is_enabled', true)
    .order('display_order', { ascending: true });

  if (error) {
    console.error('Error fetching formula categories with content:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function getFormulaCategory(id: string): Promise<FormulaCategory | null> {
  const { data, error } = await supabase
    .from('formula_categories')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('Error fetching formula category:', error);
    return null;
  }
  return data;
}

export async function createFormulaCategory(
  category: Partial<FormulaCategory>
): Promise<FormulaCategory | null> {
  const { data: user } = await supabase.auth.getUser();
  
  const { data, error } = await supabase
    .from('formula_categories')
    .insert({
      ...category,
      created_by: user?.user?.id,
    })
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error creating formula category:', error);
    throw error;
  }
  return data;
}

export async function updateFormulaCategory(
  id: string,
  updates: Partial<FormulaCategory>
): Promise<FormulaCategory | null> {
  const { data, error } = await supabase
    .from('formula_categories')
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error updating formula category:', error);
    throw error;
  }
  return data;
}

export async function deleteFormulaCategory(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('formula_categories')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting formula category:', error);
    throw error;
  }
  return true;
}

// Formulas APIs
export async function getFormulasByCategory(categoryId: string): Promise<Formula[]> {
  const { data, error } = await supabase
    .from('formulas')
    .select('*')
    .eq('category_id', categoryId)
    .order('display_order', { ascending: true });

  if (error) {
    console.error('Error fetching formulas:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function getFormula(id: string): Promise<Formula | null> {
  const { data, error } = await supabase
    .from('formulas')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('Error fetching formula:', error);
    return null;
  }
  return data;
}

export async function getAllFormulas(): Promise<Formula[]> {
  const { data, error } = await supabase
    .from('formulas')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching all formulas:', error);
    return [];
  }

  return data || [];
}

export async function getAllCalculators(): Promise<Calculator[]> {
  const { data, error } = await supabase
    .from('calculators')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching all calculators:', error);
    return [];
  }

  return data || [];
}

export async function createFormula(
  formula: Partial<Formula>
): Promise<Formula | null> {
  const { data: user } = await supabase.auth.getUser();
  
  const { data, error } = await supabase
    .from('formulas')
    .insert({
      ...formula,
      created_by: user?.user?.id,
    })
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error creating formula:', error);
    throw error;
  }
  return data;
}

export async function updateFormula(
  id: string,
  updates: Partial<Formula>
): Promise<Formula | null> {
  const { data, error } = await supabase
    .from('formulas')
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error updating formula:', error);
    throw error;
  }
  return data;
}

export async function deleteFormula(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('formulas')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting formula:', error);
    throw error;
  }
  return true;
}

// Calculators APIs
export async function getCalculatorsByCategory(categoryId: string): Promise<Calculator[]> {
  const { data, error } = await supabase
    .from('calculators')
    .select('*')
    .eq('category_id', categoryId)
    .order('display_order', { ascending: true });

  if (error) {
    console.error('Error fetching calculators:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function getCalculator(id: string): Promise<Calculator | null> {
  const { data, error } = await supabase
    .from('calculators')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('Error fetching calculator:', error);
    return null;
  }
  return data;
}

export async function createCalculator(
  calculator: Partial<Calculator>
): Promise<Calculator | null> {
  const { data: user } = await supabase.auth.getUser();
  
  const { data, error } = await supabase
    .from('calculators')
    .insert({
      ...calculator,
      created_by: user?.user?.id,
    })
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error creating calculator:', error);
    throw error;
  }
  return data;
}

export async function updateCalculator(
  id: string,
  updates: Partial<Calculator>
): Promise<Calculator | null> {
  const { data, error } = await supabase
    .from('calculators')
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error updating calculator:', error);
    throw error;
  }
  return data;
}

export async function deleteCalculator(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('calculators')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting calculator:', error);
    throw error;
  }
  return true;
}

// ============================================
// COURSE MANAGEMENT APIs
// ============================================

// Course Categories
export async function getAllCourseCategories(): Promise<CourseCategoryWithCount[]> {
  const { data, error } = await supabase
    .from('course_categories')
    .select('*')
    .order('display_order', { ascending: true });

  if (error) {
    console.error('Error fetching course categories:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function createCourseCategory(category: Partial<CourseCategory>): Promise<CourseCategory | null> {
  const { data, error } = await supabase
    .from('course_categories')
    .insert(category)
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error creating course category:', error);
    throw error;
  }
  return data;
}

export async function updateCourseCategory(id: string, updates: Partial<CourseCategory>): Promise<CourseCategory | null> {
  const { data, error } = await supabase
    .from('course_categories')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error updating course category:', error);
    throw error;
  }
  return data;
}

export async function deleteCourseCategory(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('course_categories')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting course category:', error);
    throw error;
  }
  return true;
}

// Exam Types
export async function getAllExamTypes(): Promise<ExamTypeWithCount[]> {
  const { data, error } = await supabase
    .from('exam_types')
    .select('*')
    .order('display_order', { ascending: true });

  if (error) {
    console.error('Error fetching exam types:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function createExamType(examType: Partial<ExamType>): Promise<ExamType | null> {
  const { data, error } = await supabase
    .from('exam_types')
    .insert(examType)
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error creating exam type:', error);
    throw error;
  }
  return data;
}

export async function updateExamType(id: string, updates: Partial<ExamType>): Promise<ExamType | null> {
  const { data, error } = await supabase
    .from('exam_types')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error updating exam type:', error);
    throw error;
  }
  return data;
}

export async function deleteExamType(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('exam_types')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting exam type:', error);
    throw error;
  }
  return true;
}

// Courses
export async function getAllCourses(): Promise<CourseWithDetails[]> {
  const { data, error } = await supabase
    .from('courses')
    .select(`
      *,
      category:course_categories(*),
      exam_type:exam_types(*)
    `)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching courses:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function getCourseById(id: string): Promise<CourseWithDetails | null> {
  const { data, error } = await supabase
    .from('courses')
    .select(`
      *,
      category:course_categories(*),
      exam_type:exam_types(*),
      videos:course_videos(*)
    `)
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('Error fetching course:', error);
    return null;
  }
  return data;
}

export async function getEnabledCourses(): Promise<CourseWithDetails[]> {
  const { data, error } = await supabase
    .from('courses')
    .select(`
      *,
      category:course_categories(*),
      exam_type:exam_types(*)
    `)
    .eq('is_enabled', true)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching enabled courses:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function createCourse(course: Partial<Course>): Promise<Course | null> {
  const user = await supabase.auth.getUser();
  const { data, error } = await supabase
    .from('courses')
    .insert({
      ...course,
      created_by: user?.data?.user?.id,
    })
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error creating course:', error);
    throw error;
  }
  return data;
}

export async function updateCourse(id: string, updates: Partial<Course>): Promise<Course | null> {
  const { data, error } = await supabase
    .from('courses')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error updating course:', error);
    throw error;
  }
  return data;
}

export async function deleteCourse(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('courses')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting course:', error);
    throw error;
  }
  return true;
}

// Course Videos
export async function getCourseVideos(courseId: string): Promise<CourseVideo[]> {
  const { data, error } = await supabase
    .from('course_videos')
    .select('*')
    .eq('course_id', courseId)
    .order('display_order', { ascending: true });

  if (error) {
    console.error('Error fetching course videos:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function createCourseVideo(video: Partial<CourseVideo>): Promise<CourseVideo | null> {
  const { data, error } = await supabase
    .from('course_videos')
    .insert(video)
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error creating course video:', error);
    throw error;
  }
  return data;
}

export async function updateCourseVideo(id: string, updates: Partial<CourseVideo>): Promise<CourseVideo | null> {
  const { data, error } = await supabase
    .from('course_videos')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error updating course video:', error);
    throw error;
  }
  return data;
}

export async function deleteCourseVideo(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('course_videos')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting course video:', error);
    throw error;
  }
  return true;
}

// Student Biodata
export async function createStudentBiodata(biodata: Partial<StudentBiodata>): Promise<StudentBiodata | null> {
  const { data, error } = await supabase
    .from('student_biodata')
    .insert(biodata)
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error creating student biodata:', error);
    throw error;
  }
  return data;
}

export async function getStudentBiodata(userId: string, courseId: string): Promise<StudentBiodata | null> {
  const { data, error } = await supabase
    .from('student_biodata')
    .select('*')
    .eq('user_id', userId)
    .eq('course_id', courseId)
    .maybeSingle();

  if (error) {
    console.error('Error fetching student biodata:', error);
    return null;
  }
  return data;
}

export async function updateStudentBiodata(id: string, updates: Partial<StudentBiodata>): Promise<StudentBiodata | null> {
  const { data, error } = await supabase
    .from('student_biodata')
    .update(updates)
    .eq('id', id)
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error updating student biodata:', error);
    throw error;
  }
  return data;
}

// Course Enrollments
export async function getUserEnrollments(userId: string): Promise<CourseEnrollmentWithDetails[]> {
  const { data, error } = await supabase
    .from('course_enrollments')
    .select(`
      *,
      course:courses(
        *,
        category:course_categories(*),
        exam_type:exam_types(*)
      )
    `)
    .eq('user_id', userId)
    .eq('is_active', true)
    .order('enrolled_at', { ascending: false });

  if (error) {
    console.error('Error fetching user enrollments:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function checkEnrollment(userId: string, courseId: string): Promise<CourseEnrollment | null> {
  const { data, error } = await supabase
    .from('course_enrollments')
    .select('*')
    .eq('user_id', userId)
    .eq('course_id', courseId)
    .eq('is_active', true)
    .maybeSingle();

  if (error) {
    console.error('Error checking enrollment:', error);
    return null;
  }
  return data;
}

export async function createFreeEnrollment(userId: string, courseId: string): Promise<CourseEnrollment | null> {
  const { data, error } = await supabase
    .from('course_enrollments')
    .insert({
      user_id: userId,
      course_id: courseId,
      enrollment_type: 'free',
      payment_status: 'completed',
      amount_paid: 0,
      is_active: true,
    })
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error creating free enrollment:', error);
    throw error;
  }
  return data;
}

export async function getCourseEnrollments(courseId: string): Promise<CourseEnrollmentWithDetails[]> {
  const { data, error } = await supabase
    .from('course_enrollments')
    .select(`
      *,
      biodata:student_biodata(*)
    `)
    .eq('course_id', courseId)
    .order('enrolled_at', { ascending: false });

  if (error) {
    console.error('Error fetching course enrollments:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

// Course Orders
export async function getUserCourseOrders(userId: string): Promise<CourseOrderWithDetails[]> {
  const { data, error } = await supabase
    .from('course_orders')
    .select(`
      *,
      course:courses(*),
      biodata:student_biodata(*)
    `)
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching user course orders:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function getAllCourseOrders(): Promise<CourseOrderWithDetails[]> {
  const { data, error } = await supabase
    .from('course_orders')
    .select(`
      *,
      course:courses(*),
      biodata:student_biodata(*)
    `)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching all course orders:', error);
    return [];
  }
  return Array.isArray(data) ? data : [];
}

export async function getCourseRevenue(courseId: string): Promise<number> {
  const { data, error } = await supabase.rpc('get_course_revenue', {
    p_course_id: courseId,
  });

  if (error) {
    console.error('Error fetching course revenue:', error);
    return 0;
  }
  return data || 0;
}

export async function getTotalCourseRevenue(): Promise<number> {
  const { data, error } = await supabase.rpc('get_total_course_revenue');

  if (error) {
    console.error('Error fetching total course revenue:', error);
    return 0;
  }
  return data || 0;
}

// Video Progress
export async function getVideoProgress(userId: string, videoId: string): Promise<CourseVideoProgress | null> {
  const { data, error } = await supabase
    .from('course_video_progress')
    .select('*')
    .eq('user_id', userId)
    .eq('video_id', videoId)
    .maybeSingle();

  if (error) {
    console.error('Error fetching video progress:', error);
    return null;
  }
  return data;
}

export async function updateVideoProgress(
  userId: string,
  courseId: string,
  videoId: string,
  progressSeconds: number,
  completed: boolean
): Promise<CourseVideoProgress | null> {
  const { data, error } = await supabase
    .from('course_video_progress')
    .upsert({
      user_id: userId,
      course_id: courseId,
      video_id: videoId,
      progress_seconds: progressSeconds,
      completed,
      last_watched_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .select()
    .maybeSingle();

  if (error) {
    console.error('Error updating video progress:', error);
    throw error;
  }
  return data;
}

export async function getCourseProgress(userId: string, courseId: string): Promise<number> {
  const { data: videos } = await supabase
    .from('course_videos')
    .select('id')
    .eq('course_id', courseId)
    .eq('is_enabled', true);

  if (!videos || videos.length === 0) return 0;

  const { data: progress } = await supabase
    .from('course_video_progress')
    .select('id')
    .eq('user_id', userId)
    .eq('course_id', courseId)
    .eq('completed', true);

  const completedCount = progress?.length || 0;
  return Math.round((completedCount / videos.length) * 100);
}

// Upload file to storage
export async function uploadCourseMedia(file: File, path: string): Promise<string | null> {
  const { data, error } = await supabase.storage
    .from('course_media')
    .upload(path, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (error) {
    console.error('Error uploading course media:', error);
    throw error;
  }

  const { data: urlData } = supabase.storage
    .from('course_media')
    .getPublicUrl(data.path);

  return urlData.publicUrl;
}

export async function getLatestCourse(): Promise<CourseWithDetails | null> {
  const { data, error } = await supabase
    .from('courses')
    .select('*, course_categories(name), exam_types(name)')
    .eq('is_enabled', true)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error('Error fetching latest course:', error);
    return null;
  }
  return data;
}

// Website Settings (Feature Flags)
export async function getWebsiteSettings(): Promise<Record<string, string>> {
  const { data, error } = await supabase
    .from('website_settings')
    .select('setting_key, setting_value');

  if (error) {
    console.error('Error fetching website settings:', error);
    return {};
  }

  const settings: Record<string, string> = {};
  data?.forEach(item => {
    settings[item.setting_key] = item.setting_value || '';
  });
  
  return settings;
}

// =====================================================
// MOCK TEST SYSTEM API FUNCTIONS
// =====================================================

// Exam Categories
export async function getExamCategories() {
  const { data, error } = await supabase
    .from('exam_categories')
    .select('*')
    .eq('is_enabled', true)
    .order('display_order');

  if (error) {
    console.error('Error fetching exam categories:', error);
    return [];
  }
  return data || [];
}

export async function getExamCategoryById(id: string) {
  const { data, error } = await supabase
    .from('exam_categories')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('Error fetching exam category:', error);
    return null;
  }
  return data;
}

export async function createExamCategory(category: {
  name: string;
  name_hi?: string;
  description?: string;
  thumbnail_url?: string;
  display_order?: number;
}) {
  const { data, error } = await supabase
    .from('exam_categories')
    .insert(category)
    .select()
    .single();

  if (error) {
    console.error('Error creating exam category:', error);
    throw error;
  }
  return data;
}

export async function updateExamCategory(id: string, updates: Partial<{
  name: string;
  name_hi: string;
  description: string;
  thumbnail_url: string;
  display_order: number;
  is_enabled: boolean;
}>) {
  const { data, error } = await supabase
    .from('exam_categories')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating exam category:', error);
    throw error;
  }
  return data;
}

export async function deleteExamCategory(id: string) {
  const { error } = await supabase
    .from('exam_categories')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting exam category:', error);
    throw error;
  }
}

// Exams
export async function getExamsByCategory(categoryId: string) {
  const { data, error } = await supabase
    .from('exams')
    .select('*')
    .eq('category_id', categoryId)
    .eq('is_enabled', true)
    .order('display_order');

  if (error) {
    console.error('Error fetching exams:', error);
    return [];
  }
  return data || [];
}

export async function getExamById(id: string) {
  const { data, error } = await supabase
    .from('exams')
    .select('*, exam_categories(*)')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('Error fetching exam:', error);
    return null;
  }
  return data;
}

export async function createExam(exam: {
  category_id: string;
  name: string;
  name_hi?: string;
  description?: string;
  description_hi?: string;
  thumbnail_url?: string;
  display_order?: number;
}) {
  const { data, error } = await supabase
    .from('exams')
    .insert(exam)
    .select()
    .single();

  if (error) {
    console.error('Error creating exam:', error);
    throw error;
  }
  return data;
}

export async function updateExam(id: string, updates: Partial<{
  name: string;
  name_hi: string;
  description: string;
  description_hi: string;
  thumbnail_url: string;
  display_order: number;
  is_enabled: boolean;
}>) {
  const { data, error } = await supabase
    .from('exams')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating exam:', error);
    throw error;
  }
  return data;
}

export async function deleteExam(id: string) {
  const { error } = await supabase
    .from('exams')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting exam:', error);
    throw error;
  }
}

// Mock Tests
export async function getMockTestsByExam(examId: string) {
  const { data, error } = await supabase
    .from('mock_tests')
    .select('*')
    .eq('exam_id', examId)
    .eq('is_enabled', true)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching mock tests:', error);
    return [];
  }
  return data || [];
}

export async function getMockTestById(id: string) {
  const { data, error } = await supabase
    .from('mock_tests')
    .select('*, exams(*, exam_categories(*))')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('Error fetching mock test:', error);
    return null;
  }
  return data;
}

export async function createMockTest(test: {
  exam_id: string;
  title: string;
  title_hi?: string;
  description?: string;
  test_type: string;
  duration_minutes: number;
  total_questions: number;
  total_marks: number;
  passing_marks?: number;
  instructions?: string;
}) {
  const { data, error } = await supabase
    .from('mock_tests')
    .insert(test)
    .select()
    .single();

  if (error) {
    console.error('Error creating mock test:', error);
    throw error;
  }
  return data;
}

export async function updateMockTest(id: string, updates: Partial<{
  title: string;
  title_hi: string;
  description: string;
  test_type: string;
  duration_minutes: number;
  total_questions: number;
  total_marks: number;
  passing_marks: number;
  instructions: string;
  is_enabled: boolean;
}>) {
  const { data, error } = await supabase
    .from('mock_tests')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating mock test:', error);
    throw error;
  }
  return data;
}

export async function deleteMockTest(id: string) {
  const { error } = await supabase
    .from('mock_tests')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting mock test:', error);
    throw error;
  }
}

export async function createMockTestQuestion(question: Partial<MockTestQuestion>) {
  const { data, error } = await supabase
    .from('mock_test_questions')
    .insert(question)
    .select()
    .single();

  if (error) {
    console.error('Error creating mock test question:', error);
    throw error;
  }
  return data;
}

export async function updateMockTestQuestion(id: string, updates: Partial<MockTestQuestion>) {
  const { data, error } = await supabase
    .from('mock_test_questions')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating mock test question:', error);
    throw error;
  }
  return data;
}

export async function deleteMockTestQuestion(id: string) {
  const { error } = await supabase
    .from('mock_test_questions')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting mock test question:', error);
    throw error;
  }
  return true;
}


// Mock Test Questions
export async function getQuestionsByTest(testId: string) {
  const { data, error } = await supabase
    .from('mock_test_questions')
    .select('*')
    .eq('test_id', testId)
    .order('question_number');

  if (error) {
    console.error('Error fetching questions:', error);
    return [];
  }
  return data || [];
}

export async function createQuestion(question: {
  test_id: string;
  question_number: number;
  question_text: string;
  question_text_hi?: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: string;
  explanation?: string;
  explanation_hi?: string;
  marks?: number;
  negative_marks?: number;
}) {
  const { data, error } = await supabase
    .from('mock_test_questions')
    .insert(question)
    .select()
    .single();

  if (error) {
    console.error('Error creating question:', error);
    throw error;
  }
  return data;
}

export async function updateQuestion(id: string, updates: Partial<{
  question_text: string;
  question_text_hi: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: string;
  explanation: string;
  explanation_hi: string;
  marks: number;
  negative_marks: number;
}>) {
  const { data, error } = await supabase
    .from('mock_test_questions')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Error updating question:', error);
    throw error;
  }
  return data;
}

export async function deleteQuestion(id: string) {
  const { error } = await supabase
    .from('mock_test_questions')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting question:', error);
    throw error;
  }
}

export async function bulkCreateQuestions(questions: Array<{
  test_id: string;
  question_number: number;
  question_text: string;
  question_text_hi?: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: string;
  explanation?: string;
  explanation_hi?: string;
  marks?: number;
  negative_marks?: number;
}>) {
  const { data, error } = await supabase
    .from('mock_test_questions')
    .insert(questions)
    .select();

  if (error) {
    console.error('Error bulk creating questions:', error);
    throw error;
  }
  return data;
}

// Test Attempts
export async function startTestAttempt(testId: string, studentId: string) {
  const { data, error } = await supabase
    .from('test_attempts')
    .insert({
      test_id: testId,
      student_id: studentId,
      status: 'in_progress',
    })
    .select()
    .single();

  if (error) {
    console.error('Error starting test attempt:', error);
    throw error;
  }
  return data;
}

export async function getActiveAttempt(testId: string, studentId: string) {
  const { data, error } = await supabase
    .from('test_attempts')
    .select('*')
    .eq('test_id', testId)
    .eq('student_id', studentId)
    .eq('status', 'in_progress')
    .maybeSingle();

  if (error) {
    console.error('Error fetching active attempt:', error);
    return null;
  }
  return data;
}

export async function submitTestAttempt(attemptId: string, results: {
  score: number;
  total_marks: number;
  correct_answers: number;
  incorrect_answers: number;
  unanswered: number;
  time_taken_minutes: number;
}) {
  const percentage = (results.score / results.total_marks) * 100;

  const { data, error } = await supabase
    .from('test_attempts')
    .update({
      status: 'submitted',
      submitted_at: new Date().toISOString(),
      ...results,
      percentage,
    })
    .eq('id', attemptId)
    .select()
    .single();

  if (error) {
    console.error('Error submitting test attempt:', error);
    throw error;
  }
  return data;
}

export async function getStudentAttempts(studentId: string) {
  const { data, error } = await supabase
    .from('test_attempts')
    .select('*, mock_tests(title, title_hi, total_marks)')
    .eq('student_id', studentId)
    .order('started_at', { ascending: false });

  if (error) {
    console.error('Error fetching student attempts:', error);
    return [];
  }
  return data || [];
}

export async function getAttemptById(attemptId: string) {
  const { data, error } = await supabase
    .from('test_attempts')
    .select('*, mock_tests(*, exams(*, exam_categories(*)))')
    .eq('id', attemptId)
    .maybeSingle();

  if (error) {
    console.error('Error fetching attempt:', error);
    return null;
  }
  return data;
}

// Test Answers
export async function saveAnswer(answer: {
  attempt_id: string;
  question_id: string;
  selected_answer: string;
  marked_for_review?: boolean;
}) {
  const { data, error } = await supabase
    .from('test_answers')
    .upsert({
      ...answer,
      answered_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) {
    console.error('Error saving answer:', error);
    throw error;
  }
  return data;
}

export async function getAttemptAnswers(attemptId: string) {
  const { data, error } = await supabase
    .from('test_answers')
    .select('*, mock_test_questions(*)')
    .eq('attempt_id', attemptId)
    .order('mock_test_questions(question_number)');

  if (error) {
    console.error('Error fetching attempt answers:', error);
    return [];
  }
  return data || [];
}

export async function markForReview(answerId: string, marked: boolean) {
  const { data, error } = await supabase
    .from('test_answers')
    .update({ marked_for_review: marked })
    .eq('id', answerId)
    .select()
    .single();

  if (error) {
    console.error('Error marking for review:', error);
    throw error;
  }
  return data;
}

// Calculator Settings
export async function getCalculatorSettings() {
  const { data, error } = await supabase
    .from('calculator_settings')
    .select('*')
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error('Error fetching calculator settings:', error);
    return null;
  }
  return data;
}

export async function updateCalculatorSettings(updates: Partial<{
  is_enabled: boolean;
  is_draggable: boolean;
  show_to_students: boolean;
  default_position_x: number;
  default_position_y: number;
}>) {
  const { data, error } = await supabase
    .from('calculator_settings')
    .update(updates)
    .select()
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error('Error updating calculator settings:', error);
    throw error;
  }
  return data;
}

// =====================================================
// LIVE CLASS SESSION SYSTEM API FUNCTIONS
// (Real-time video streaming classes with batches)
// =====================================================

// ==================== CLASS BATCHES ====================

/**
 * Get all class batches
 */
export async function getLiveClassBatches() {
  try {
    const { data, error } = await supabase
      .from('class_batches')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('Error fetching class batches:', error);
    return [];
  }
}

/**
 * Create a new class batch
 */
export async function createLiveClassBatch(name: string, description?: string) {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('class_batches')
      .insert({
        name,
        description,
        created_by: user.id,
        is_active: true
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error creating class batch:', error);
    throw error;
  }
}

/**
 * Add student to batch
 */
export async function addStudentToLiveClassBatch(batchId: string, studentId: string) {
  try {
    const { data, error} = await supabase
      .from('batch_students')
      .insert({
        batch_id: batchId,
        student_id: studentId
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error adding student to batch:', error);
    throw error;
  }
}

/**
 * Get students in a batch
 */
export async function getLiveClassBatchStudents(batchId: string) {
  try {
    const { data, error } = await supabase
      .from('batch_students')
      .select(`
        *,
        student:users!batch_students_student_id_fkey(id, username, email, avatar_url)
      `)
      .eq('batch_id', batchId);

    if (error) throw error;
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('Error fetching batch students:', error);
    return [];
  }
}

// ==================== LIVE CLASSES ====================

/**
 * Create a new live class session
 */
export async function createLiveClassSession(classData: {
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
}) {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    // Get teacher profile
    const { data: profile } = await supabase
      .from('users')
      .select('username, avatar_url')
      .eq('id', user.id)
      .single();

    // Generate unique room ID
    const roomId = `room_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const { data, error } = await supabase
      .from('live_classes')
      .insert({
        ...classData,
        teacher_id: user.id,
        teacher_name: profile?.username || 'Teacher',
        teacher_image_url: profile?.avatar_url,
        room_id: roomId,
        status: 'scheduled',
        allow_chat: classData.allow_chat ?? true,
        allow_questions: classData.allow_questions ?? true
      })
      .select()
      .single();

    if (error) throw error;

    // Create notifications for batch students
    if (data) {
      await createLiveClassSessionNotificationsForBatch(
        data.id,
        'scheduled',
        'New Class Scheduled',
        `${data.title} has been scheduled for ${new Date(data.scheduled_start).toLocaleString()}`
      );
    }

    return data;
  } catch (error) {
    console.error('Error creating live class:', error);
    throw error;
  }
}

/**
 * Get all live class sessions (with filters)
 */
export async function getLiveClassSessions(filters?: {
  status?: string;
  teacherId?: string;
  batchId?: string;
  upcoming?: boolean;
}) {
  try {
    let query = supabase
      .from('live_classes')
      .select(`
        *,
        batch:class_batches(name),
        recordings:class_recordings(id, recording_url, processing_status)
      `)
      .order('scheduled_start', { ascending: false });

    if (filters?.status) {
      query = query.eq('status', filters.status);
    }

    if (filters?.teacherId) {
      query = query.eq('teacher_id', filters.teacherId);
    }

    if (filters?.batchId) {
      query = query.eq('batch_id', filters.batchId);
    }

    if (filters?.upcoming) {
      query = query.gte('scheduled_start', new Date().toISOString());
    }

    const { data, error } = await query;

    if (error) throw error;
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('Error fetching live classes:', error);
    return [];
  }
}

/**
 * Get student's live class sessions
 */
export async function getStudentLiveClassSessions(studentId: string) {
  try {
    const { data, error } = await supabase
      .from('live_classes')
      .select(`
        *,
        batch:class_batches!inner(name),
        batch_students!inner(student_id),
        attendance:class_attendance(joined_at, duration_minutes),
        recordings:class_recordings(id, recording_url, processing_status, duration_seconds)
      `)
      .eq('batch_students.student_id', studentId)
      .order('scheduled_start', { ascending: false });

    if (error) throw error;
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('Error fetching student live classes:', error);
    return [];
  }
}

/**
 * Get upcoming class sessions for student
 */
export async function getUpcomingLiveClassSessionsForStudent(studentId: string) {
  try {
    const { data, error } = await supabase
      .from('live_classes')
      .select(`
        *,
        batch:class_batches!inner(name),
        batch_students!inner(student_id)
      `)
      .eq('batch_students.student_id', studentId)
      .in('status', ['scheduled', 'live'])
      .gte('scheduled_start', new Date().toISOString())
      .order('scheduled_start', { ascending: true})
      .limit(10);

    if (error) throw error;
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('Error fetching upcoming classes:', error);
    return [];
  }
}

/**
 * Get live class session by ID
 */
export async function getLiveClassSessionById(classId: string) {
  try {
    const { data, error } = await supabase
      .from('live_classes')
      .select(`
        *,
        batch:class_batches(name, description),
        recordings:class_recordings(*)
      `)
      .eq('id', classId)
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error fetching live class:', error);
    return null;
  }
}

/**
 * Update live class session
 */
export async function updateLiveClassSession(classId: string, updates: any) {
  try {
    const { data, error } = await supabase
      .from('live_classes')
      .update(updates)
      .eq('id', classId)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error updating live class:', error);
    throw error;
  }
}

/**
 * Start live class session
 */
export async function startLiveClassSession(classId: string) {
  try {
    const { data, error } = await supabase.rpc('start_live_class', {
      p_class_id: classId
    });

    if (error) throw error;

    // Get updated class
    return await getLiveClassSessionById(classId);
  } catch (error) {
    console.error('Error starting live class:', error);
    throw error;
  }
}

/**
 * End live class session
 */
export async function endLiveClassSession(classId: string) {
  try {
    const { data, error } = await supabase.rpc('end_live_class', {
      p_class_id: classId
    });

    if (error) throw error;

    // Get updated class
    return await getLiveClassSessionById(classId);
  } catch (error) {
    console.error('Error ending live class:', error);
    throw error;
  }
}

/**
 * Delete live class session
 */
export async function deleteLiveClassSession(classId: string) {
  try {
    const { error } = await supabase
      .from('live_classes')
      .delete()
      .eq('id', classId);

    if (error) throw error;
  } catch (error) {
    console.error('Error deleting live class:', error);
    throw error;
  }
}

// ==================== CLASS RECORDINGS ====================

/**
 * Create live class session recording
 */
export async function createLiveClassSessionRecording(recordingData: {
  class_id: string;
  title: string;
  recording_url: string;
  thumbnail_url?: string;
  duration_seconds?: number;
  file_size_bytes?: number;
  quality?: string;
}) {
  try {
    const { data, error } = await supabase
      .from('class_recordings')
      .insert({
        ...recordingData,
        quality: recordingData.quality || '720p',
        processing_status: 'ready'
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error creating class recording:', error);
    throw error;
  }
}

/**
 * Get recordings for a live class session
 */
export async function getLiveClassSessionRecordings(classId: string) {
  try {
    const { data, error } = await supabase
      .from('class_recordings')
      .select('*')
      .eq('class_id', classId)
      .order('recorded_at', { ascending: false });

    if (error) throw error;
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('Error fetching class recordings:', error);
    return [];
  }
}

/**
 * Get all live class session recordings for student
 */
export async function getStudentLiveClassSessionRecordings(studentId: string) {
  try {
    const { data, error } = await supabase
      .from('class_recordings')
      .select(`
        *,
        class:live_classes!inner(
          title,
          subject,
          teacher_name,
          batch_id,
          batch:class_batches!inner(
            name,
            batch_students!inner(student_id)
          )
        )
      `)
      .eq('class.batch.batch_students.student_id', studentId)
      .eq('processing_status', 'ready')
      .order('recorded_at', { ascending: false });

    if (error) throw error;
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('Error fetching student recordings:', error);
    return [];
  }
}

/**
 * Increment live class session recording view count
 */
export async function incrementLiveClassSessionRecordingViews(recordingId: string) {
  try {
    const { error } = await supabase.rpc('increment', {
      table_name: 'class_recordings',
      row_id: recordingId,
      column_name: 'view_count'
    });

    if (error) throw error;
  } catch (error) {
    console.error('Error incrementing recording views:', error);
  }
}

// ==================== CLASS ATTENDANCE ====================

/**
 * Mark student attendance for live class session (join class)
 */
export async function markLiveClassSessionAttendance(classId: string, studentId: string) {
  try {
    const { data, error } = await supabase
      .from('class_attendance')
      .insert({
        class_id: classId,
        student_id: studentId,
        joined_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error marking attendance:', error);
    throw error;
  }
}

/**
 * Update live class session attendance when student leaves
 */
export async function updateLiveClassSessionAttendanceOnLeave(attendanceId: string, durationMinutes: number) {
  try {
    const { data, error } = await supabase
      .from('class_attendance')
      .update({
        left_at: new Date().toISOString(),
        duration_minutes: durationMinutes
      })
      .eq('id', attendanceId)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error updating attendance:', error);
    throw error;
  }
}

/**
 * Get attendance for a live class session
 */
export async function getLiveClassSessionAttendance(classId: string) {
  try {
    const { data, error } = await supabase
      .from('class_attendance')
      .select(`
        *,
        student:users(id, username, email, avatar_url)
      `)
      .eq('class_id', classId)
      .order('joined_at', { ascending: false });

    if (error) throw error;
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('Error fetching class attendance:', error);
    return [];
  }
}

/**
 * Get student's attendance record for a live class session
 */
export async function getStudentLiveClassSessionAttendance(classId: string, studentId: string) {
  try {
    const { data, error } = await supabase
      .from('class_attendance')
      .select('*')
      .eq('class_id', classId)
      .eq('student_id', studentId)
      .maybeSingle();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error fetching student attendance:', error);
    return null;
  }
}

// ==================== NOTIFICATIONS ====================

/**
 * Create notifications for all students in a batch
 */
export async function createLiveClassSessionNotificationsForBatch(
  classId: string,
  notificationType: string,
  title: string,
  message: string
) {
  try {
    const { error } = await supabase.rpc('create_class_notifications', {
      p_class_id: classId,
      p_notification_type: notificationType,
      p_title: title,
      p_message: message
    });

    if (error) throw error;
  } catch (error) {
    console.error('Error creating class notifications:', error);
  }
}

/**
 * Get student notifications for live class sessions
 */
export async function getStudentLiveClassSessionNotifications(studentId: string, unreadOnly = false) {
  try {
    let query = supabase
      .from('class_notifications')
      .select(`
        *,
        class:live_classes(title, subject, scheduled_start)
      `)
      .eq('student_id', studentId)
      .order('created_at', { ascending: false });

    if (unreadOnly) {
      query = query.eq('is_read', false);
    }

    const { data, error } = await query;

    if (error) throw error;
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('Error fetching student notifications:', error);
    return [];
  }
}

/**
 * Mark live class session notification as read
 */
export async function markLiveClassSessionNotificationAsRead(notificationId: string) {
  try {
    const { error } = await supabase
      .from('class_notifications')
      .update({
        is_read: true,
        read_at: new Date().toISOString()
      })
      .eq('id', notificationId);

    if (error) throw error;
  } catch (error) {
    console.error('Error marking notification as read:', error);
  }
}

/**
 * Mark all live class session notifications as read for a student
 */
export async function markAllLiveClassSessionNotificationsAsRead(studentId: string) {
  try {
    const { error } = await supabase
      .from('class_notifications')
      .update({
        is_read: true,
        read_at: new Date().toISOString()
      })
      .eq('student_id', studentId)
      .eq('is_read', false);

    if (error) throw error;
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
  }
}

// ==================== CHAT MESSAGES ====================

/**
 * Send chat message in live class session
 */
export async function sendLiveClassSessionChatMessage(
  classId: string,
  message: string,
  messageType: string = 'text'
) {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('class_chat_messages')
      .insert({
        class_id: classId,
        user_id: user.id,
        message,
        message_type: messageType
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error sending chat message:', error);
    throw error;
  }
}

/**
 * Get chat messages for a live class session
 */
export async function getLiveClassSessionChatMessages(classId: string) {
  try {
    const { data, error } = await supabase
      .from('class_chat_messages')
      .select(`
        *,
        user:users(username, avatar_url, role)
      `)
      .eq('class_id', classId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('Error fetching chat messages:', error);
    return [];
  }
}

// ==================== CLASS NOTES ====================

/**
 * Create class session note
 */
export async function createLiveClassSessionNote(
  classId: string,
  noteText: string,
  timestampSeconds?: number
) {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('class_notes')
      .insert({
        class_id: classId,
        student_id: user.id,
        note_text: noteText,
        timestamp_seconds: timestampSeconds
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error creating class note:', error);
    throw error;
  }
}

/**
 * Get student's notes for a live class session
 */
export async function getLiveClassSessionNotes(classId: string, studentId: string) {
  try {
    const { data, error } = await supabase
      .from('class_notes')
      .select('*')
      .eq('class_id', classId)
      .eq('student_id', studentId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('Error fetching class notes:', error);
    return [];
  }
}

/**
 * Update live class session note
 */
export async function updateLiveClassSessionNote(noteId: string, noteText: string) {
  try {
    const { data, error } = await supabase
      .from('class_notes')
      .update({ note_text: noteText })
      .eq('id', noteId)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error updating class note:', error);
    throw error;
  }
}

/**
 * Delete live class session note
 */
export async function deleteLiveClassSessionNote(noteId: string) {
  try {
    const { error } = await supabase
      .from('class_notes')
      .delete()
      .eq('id', noteId);

    if (error) throw error;
  } catch (error) {
    console.error('Error deleting class note:', error);
    throw error;
  }
}

// ==================== STATISTICS ====================

/**
 * Get teacher's live class session statistics
 */
export async function getTeacherLiveClassSessionStats(teacherId: string) {
  try {
    const { data: classes, error: classError } = await supabase
      .from('live_classes')
      .select('id, status')
      .eq('teacher_id', teacherId);

    if (classError) throw classError;

    const totalClasses = classes?.length || 0;
    const liveClasses = classes?.filter(c => c.status === 'live').length || 0;
    const completedClasses = classes?.filter(c => c.status === 'completed').length || 0;

    const { data: attendance, error: attendanceError } = await supabase
      .from('class_attendance')
      .select('class_id')
      .in('class_id', classes?.map(c => c.id) || []);

    if (attendanceError) throw attendanceError;

    const totalAttendance = attendance?.length || 0;
    const averageAttendance = totalClasses > 0 ? totalAttendance / totalClasses : 0;

    return {
      total_classes: totalClasses,
      live_classes: liveClasses,
      completed_classes: completedClasses,
      average_attendance: Math.round(averageAttendance)
    };
  } catch (error) {
    console.error('Error fetching teacher stats:', error);
    return {
      total_classes: 0,
      live_classes: 0,
      completed_classes: 0,
      average_attendance: 0
    };
  }
}

/**
 * Get student's live class session statistics
 */
export async function getStudentLiveClassSessionStats(studentId: string) {
  try {
    const { data: attendance, error } = await supabase
      .from('class_attendance')
      .select(`
        *,
        class:live_classes(status)
      `)
      .eq('student_id', studentId);

    if (error) throw error;

    const totalAttended = attendance?.length || 0;
    const totalDuration = attendance?.reduce((sum, a) => sum + (a.duration_minutes || 0), 0) || 0;

    return {
      classes_attended: totalAttended,
      total_duration_minutes: totalDuration,
      average_duration: totalAttended > 0 ? Math.round(totalDuration / totalAttended) : 0
    };
  } catch (error) {
    console.error('Error fetching student stats:', error);
    return {
      classes_attended: 0,
      total_duration_minutes: 0,
      average_duration: 0
    };
  }
}


export async function translateText(text: string, target: string = 'hi', source: string = ''): Promise<string> {
  // Mock translation for hinglish if not supported by API
  if (target === 'hinglish') {
    // Very simple mock: Romanize slightly (just for demo)
    return text.split(' ').map(w => w + '...').join(' '); // Simulate transliteration/hinglish
  }
  
  try {
    const { data, error } = await supabase.functions.invoke('translate', {
      body: { q: text, target, source }
    });

    if (error) {
      console.error('Translation error:', error);
      return text;
    }

    const translatedText = data?.data?.translations?.[0]?.translatedText;
    return translatedText || text;
  } catch (error) {
    console.error('Translation exception:', error);
    return text;
  }
}

