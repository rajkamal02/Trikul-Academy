export type UserRole = 'student' | 'admin' | 'co-admin';

export interface Profile {
  id: string;
  username: string;
  email: string | null;
  phone: string | null;
  role: UserRole;
  total_learning_time_minutes: number;
  created_at: string;
  updated_at: string;
  avatar_url?: string | null;
  theme_mode?: 'light' | 'dark';
  state?: string | null;
  city?: string | null;
  dob?: string | null;
  address?: string | null;
  profile_completed?: boolean;
  permissions?: CoAdminPermissions;
}

export interface CoAdminPermissions {
  id: string;
  co_admin_id: string;
  can_manage_subjects: boolean;
  can_manage_chapters: boolean;
  can_manage_topics: boolean;
  can_manage_videos: boolean;
  can_manage_pdfs: boolean;
  can_manage_tests: boolean;
  can_view_users: boolean;
  can_view_doubts: boolean;
  can_answer_doubts: boolean;
  can_manage_jobs: boolean;
  can_manage_current_affairs: boolean;
  can_manage_social_links: boolean;
  can_manage_live_classes: boolean;
  can_manage_notifications: boolean;
  can_manage_formula_hub: boolean;
  created_at: string;
  updated_at: string;
}

// =====================================================
// MOCK TEST SYSTEM TYPES
// =====================================================

export interface ExamCategory {
  id: string;
  name: string;
  name_hi?: string | null;
  description?: string | null;
  thumbnail_url?: string | null;
  display_order: number;
  is_enabled: boolean;
  created_at: string;
  updated_at: string;
  created_by?: string | null;
  exam_count?: number; // From view
}

export interface Exam {
  id: string;
  category_id: string;
  name: string;
  name_hi?: string | null;
  description?: string | null;
  description_hi?: string | null;
  thumbnail_url?: string | null;
  display_order: number;
  is_enabled: boolean;
  created_at: string;
  updated_at: string;
  created_by?: string | null;
  test_count?: number; // From view
  category?: ExamCategory; // Joined data
}

export type TestType = 'full_length' | 'chapter_wise' | 'pyq' | 'custom';

export interface MockTest {
  id: string;
  exam_id: string;
  title: string;
  title_hi?: string | null;
  description?: string | null;
  test_type: TestType;
  duration_minutes: number;
  total_questions: number;
  total_marks: number;
  passing_marks?: number | null;
  instructions?: string | null;
  is_enabled: boolean;
  created_at: string;
  updated_at: string;
  created_by?: string | null;
  exam?: Exam; // Joined data
}

export type AnswerOption = 'A' | 'B' | 'C' | 'D';

export interface MockTestQuestion {
  id: string;
  test_id: string;
  question_number: number;
  question_text: string;
  question_text_hi?: string | null;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: AnswerOption;
  explanation?: string | null;
  explanation_hi?: string | null;
  marks: number;
  negative_marks: number;
  created_at: string;
}

export type AttemptStatus = 'in_progress' | 'submitted' | 'abandoned';

export interface TestAttempt {
  id: string;
  test_id: string;
  student_id: string;
  started_at: string;
  submitted_at?: string | null;
  time_taken_minutes?: number | null;
  status: AttemptStatus;
  score?: number | null;
  total_marks?: number | null;
  correct_answers: number;
  incorrect_answers: number;
  unanswered: number;
  percentage?: number | null;
  test?: MockTest; // Joined data
}

export interface TestAnswer {
  id: string;
  attempt_id: string;
  question_id: string;
  selected_answer?: AnswerOption | null;
  is_correct?: boolean | null;
  marks_obtained: number;
  marked_for_review: boolean;
  time_spent_seconds: number;
  answered_at?: string | null;
  question?: MockTestQuestion; // Joined data
}

export interface CalculatorSettings {
  id: string;
  is_enabled: boolean;
  is_draggable: boolean;
  show_to_students: boolean;
  default_position_x: number;
  default_position_y: number;
  updated_at: string;
  updated_by?: string | null;
}

// =====================================================
// EXISTING TYPES - Topic-based Test System (Legacy)
// =====================================================

export interface TopicTest {
  id: string;
  topic_id: string;
  title: string;
  description: string | null;
  duration_minutes: number;
  passing_score: number;
  is_enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface TopicTestQuestion {
  id: string;
  test_id: string;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: 'A' | 'B' | 'C' | 'D';
  marks: number;
  display_order: number;
  created_at: string;
}

export interface TopicTestAttempt {
  id: string;
  test_id: string;
  user_id: string;
  score: number;
  total_marks: number;
  percentage: number;
  time_taken_minutes: number | null;
  is_passed: boolean;
  started_at: string;
  submitted_at: string | null;
  created_at: string;
}

export interface TopicTestAnswer {
  id: string;
  attempt_id: string;
  question_id: string;
  selected_answer: 'A' | 'B' | 'C' | 'D' | null;
  is_correct: boolean;
  created_at: string;
}

// Keep Test as alias for backward compatibility
export type Test = TopicTest;
export type TestQuestion = TopicTestQuestion;

export interface WebsiteSetting {
  id: string;
  setting_key: string;
  setting_value: string | null;
  created_at: string;
  updated_at: string;
}

export interface ChatbotMessage {
  id: string;
  user_id: string;
  message_text: string;
  is_bot: boolean;
  created_at: string;
}

export interface Subject {
  id: string;
  title: string;
  title_hi?: string | null;
  title_en?: string | null;
  title_hinglish?: string | null;
  description: string | null;
  description_hi?: string | null;
  description_en?: string | null;
  description_hinglish?: string | null;
  thumbnail_url: string | null;
  is_enabled: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface Chapter {
  id: string;
  subject_id: string;
  title: string;
  title_hi?: string | null;
  title_en?: string | null;
  title_hinglish?: string | null;
  description: string | null;
  description_hi?: string | null;
  description_en?: string | null;
  description_hinglish?: string | null;
  is_enabled: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

// =====================================================
// LIVE CLASS SYSTEM TYPES
// =====================================================

export type ClassStatus = 'scheduled' | 'live' | 'completed' | 'cancelled';
export type NotificationType = 'scheduled' | 'reminder' | 'live' | 'completed' | 'cancelled';
export type MessageType = 'text' | 'question' | 'announcement';
export type RecordingStatus = 'processing' | 'ready' | 'failed';
export type VideoQuality = '360p' | '480p' | '720p' | '1080p';

export interface ClassBatch {
  id: string;
  name: string;
  description?: string | null;
  created_by?: string | null;
  is_active: boolean;
  is_paid: boolean;
  price: number;
  created_at: string;
  updated_at: string;
}

export interface BatchPayment {
  id: string;
  batch_id: string;
  student_id: string;
  amount_paid: number;
  payment_id: string | null;
  paid_at: string;
}

export interface BatchStudent {
  id: string;
  batch_id: string;
  student_id: string;
  enrolled_at: string;
}

export interface LiveClass {
  id: string;
  title: string;
  subject: string;
  description?: string | null;
  teacher_id: string;
  teacher_name: string;
  teacher_image_url?: string | null;
  batch_id: string;
  
  // Scheduling
  scheduled_start: string;
  scheduled_end: string;
  duration_minutes: number;
  
  // Status
  status: ClassStatus;
  
  // Live session
  actual_start?: string | null;
  actual_end?: string | null;
  stream_url?: string | null;
  room_id?: string | null;
  
  // Settings
  allow_chat: boolean;
  allow_questions: boolean;
  max_participants?: number | null;
  
  // Metadata
  created_at: string;
  updated_at: string;
  
  // Joined data (optional)
  batch_name?: string;
  total_students?: number;
  attended_students?: number;
}

export interface ClassRecording {
  id: string;
  class_id: string;
  title: string;
  recording_url: string;
  thumbnail_url?: string | null;
  duration_seconds?: number | null;
  file_size_bytes?: number | null;
  quality: VideoQuality;
  processing_status: RecordingStatus;
  is_public: boolean;
  view_count: number;
  recorded_at: string;
  created_at: string;
}

export interface ClassAttendance {
  id: string;
  class_id: string;
  student_id: string;
  joined_at: string;
  left_at?: string | null;
  duration_minutes?: number | null;
  questions_asked: number;
  notes_taken: number;
  screenshots_taken: number;
}

export interface ClassNotification {
  id: string;
  class_id: string;
  student_id: string;
  notification_type: NotificationType;
  title: string;
  message: string;
  is_read: boolean;
  is_sent: boolean;
  sent_at?: string | null;
  read_at?: string | null;
  created_at: string;
}

export interface ClassChatMessage {
  id: string;
  class_id: string;
  user_id: string;
  message: string;
  message_type: MessageType;
  is_pinned: boolean;
  created_at: string;
  
  // Joined data (optional)
  user_name?: string;
  user_role?: UserRole;
}

export interface ClassNote {
  id: string;
  class_id: string;
  student_id: string;
  note_text: string;
  timestamp_seconds?: number | null;
  created_at: string;
  updated_at: string;
}

// Request/Response types for API
export interface CreateLiveClassRequest {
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
}

export interface UpdateLiveClassRequest extends Partial<CreateLiveClassRequest> {
  status?: ClassStatus;
}

export interface JoinClassResponse {
  class: LiveClass;
  room_id: string;
  stream_url?: string;
  token?: string;
}

export interface ClassStatistics {
  total_classes: number;
  live_classes: number;
  completed_classes: number;
  total_students: number;
  average_attendance: number;
  total_recordings: number;
}

export interface Topic {
  id: string;
  chapter_id: string;
  title: string;
  title_hi?: string | null;
  title_en?: string | null;
  title_hinglish?: string | null;
  description: string | null;
  description_hi?: string | null;
  description_en?: string | null;
  description_hinglish?: string | null;
  is_enabled: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface Video {
  id: string;
  topic_id: string;
  title: string;
  title_hi?: string | null;
  title_en?: string | null;
  title_hinglish?: string | null;
  youtube_url: string;
  description: string | null;
  description_hi?: string | null;
  description_en?: string | null;
  description_hinglish?: string | null;
  duration_minutes: number | null;
  is_enabled: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface PDF {
  id: string;
  topic_id: string;
  title: string;
  title_hi?: string | null;
  title_en?: string | null;
  file_url: string;
  description: string | null;
  page_count: number | null;
  is_enabled: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface Bookmark {
  id: string;
  user_id: string;
  topic_id: string;
  created_at: string;
}

export interface Progress {
  id: string;
  user_id: string;
  topic_id: string;
  video_id: string | null;
  pdf_id: string | null;
  is_completed: boolean;
  last_accessed_at: string;
  created_at: string;
  updated_at: string;
}

export interface ActivityLog {
  id: string;
  user_id: string;
  action: string;
  resource_type: string | null;
  resource_id: string | null;
  ip_address: string | null;
  user_agent: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

export interface MotivationalContent {
  id: string;
  title: string;
  content: string;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface Doubt {
  id: string;
  student_name: string;
  student_session_id: string | null;
  subject: string | null;
  topic_id: string | null;
  doubt_text: string;
  status: 'pending' | 'answered' | 'closed';
  created_at: string;
  answered_by: string | null;
  answer_text: string | null;
  answered_at: string | null;
}

export interface SubjectWithStats extends Subject {
  chapter_count?: number;
  topic_count?: number;
}

export interface ChapterWithStats extends Chapter {
  topic_count?: number;
  subject?: Subject;
}

export interface TopicWithContent extends Topic {
  videos?: Video[];
  pdfs?: PDF[];
  chapter?: Chapter;
  is_bookmarked?: boolean;
  progress?: Progress;
}

// =====================================================
// HR SALARY MANAGEMENT SYSTEM TYPES
// =====================================================

export interface HREmployee {
  id: string;
  profile_id: string;
  base_salary: number;
  salary_type: 'fixed' | 'per_class' | 'hourly';
  hra: number;
  allowances: number;
  joining_date: string;
  pf_applicable: boolean;
  pf_percentage: number;
  designation?: string | null;
  bank_name?: string | null;
  account_number?: string | null;
  ifsc_code?: string | null;
  hourly_rate: number;
  per_class_rate: number;
  over_time_rate: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  
  // Joined data
  username?: string;
  email?: string;
  phone?: string;
  avatar_url?: string;
}

export type AttendanceStatus = 'present' | 'absent' | 'half_day' | 'holiday' | 'leave';

export interface HRAttendance {
  id: string;
  employee_id: string;
  attendance_date: string;
  status: AttendanceStatus;
  check_in_time?: string | null;
  check_out_time?: string | null;
  total_hours: number;
  is_late: boolean;
  late_minutes: number;
  auto_marked: boolean;
  live_class_id?: string | null;
  remark?: string | null;
  created_at: string;
}

export type LeaveType = 'paid' | 'unpaid';
export type LeaveStatus = 'pending' | 'approved' | 'rejected';

export interface HRLeave {
  id: string;
  employee_id: string;
  start_date: string;
  end_date: string;
  leave_type: LeaveType;
  reason?: string | null;
  status: LeaveStatus;
  approved_by?: string | null;
  created_at: string;
  updated_at: string;
  
  // Joined data
  employee_name?: string;
}

export interface HRPerformance {
  id: string;
  employee_id: string;
  month: number;
  year: number;
  classes_taken: number;
  avg_student_rating: number;
  attendance_percentage: number;
  performance_score: number;
  bonus_amount: number;
  created_at: string;
}

export interface HRSalaryRecord {
  id: string;
  employee_id: string;
  month: number;
  year: number;
  total_working_days: number;
  present_days: number;
  absent_days: number;
  paid_leaves: number;
  unpaid_leaves: number;
  
  // Breakdown
  base_amount: number;
  hra_amount: number;
  allowances_amount: number;
  overtime_hours: number;
  overtime_pay: number;
  bonus_amount: number;
  late_penalty_amount: number;
  tax_deduction: number;
  pf_deduction: number;
  other_deductions: number;
  
  gross_salary: number;
  net_salary: number;
  payment_status: 'pending' | 'paid';
  paid_at?: string | null;
  salary_breakdown?: any;
  created_at: string;
  
  // Joined data
  employee_name?: string;
  designation?: string;
  bank_name?: string;
  account_number?: string;
}

export interface HRAuditLog {
  id: string;
  user_id: string;
  action: string;
  table_name: string;
  record_id: string;
  old_data: any;
  new_data: any;
  ip_address: string;
  created_at: string;
}

export interface DashboardStats {
  total_subjects: number;
  total_chapters: number;
  total_topics: number;
  total_videos: number;
  total_pdfs: number;
  total_students?: number;
  completed_topics?: number;
  bookmarked_topics?: number;
}

export interface GovtJobCategory {
  id: string;
  name_hi: string;
  name_en: string;
  created_at: string;
  updated_at: string;
}

export interface GovtJobItem {
  id: string;
  category_id: string;
  job_title_hi: string | null;
  job_title_en: string | null;
  official_link: string;
  publish_date: string;
  created_at: string;
  updated_at: string;
}

export interface GovtJobCategoryWithItems extends GovtJobCategory {
  items?: GovtJobItem[];
  item_count?: number;
}

export interface DailyCurrentAffair {
  id: string;
  title: string;
  content: string;
  image_url: string | null;
  images: string[];
  posted_by: string | null;
  posted_at: string;
  post_date?: string; // Added for compatibility
  is_enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface WhatsAppWebhookLog {
  id: string;
  phone_number: string;
  message_text: string | null;
  media_url: string | null;
  webhook_payload: Record<string, unknown> | null;
  processed: boolean;
  current_affairs_id: string | null;
  created_at: string;
}

export interface SocialMediaCategory {
  id: string;
  name: string;
  icon: string | null;
  display_order: number;
  is_enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface SocialMediaLink {
  id: string;
  category_id: string;
  title: string;
  url: string;
  description: string | null;
  display_order: number;
  is_enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface SocialMediaCategoryWithLinks extends SocialMediaCategory {
  links?: SocialMediaLink[];
  link_count?: number;
}

export interface LiveVideoClassCategory {
  id: string;
  name: string;
  description: string | null;
  display_order: number;
  is_enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface LiveVideoClass {
  id: string;
  category_id: string;
  batch_id?: string | null;
  teacher_id?: string | null;
  title: string;
  description: string | null;
  video_url: string | null;
  recorded_video_url: string | null;
  is_live: boolean;
  is_recorded: boolean;
  save_recording: boolean;
  is_paid: boolean;
  price: number;
  scheduled_at: string | null;
  started_at: string | null;
  ended_at: string | null;
  comments_enabled: boolean;
  is_enabled: boolean;
  assigned_to_all: boolean;
  stream_session_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface LiveStreamSession {
  id: string;
  live_class_id: string;
  broadcaster_id: string;
  stream_key: string;
  status: 'preparing' | 'live' | 'ended' | 'error';
  viewer_count: number;
  started_at: string | null;
  ended_at: string | null;
  webrtc_config: any;
  created_at: string;
  updated_at: string;
}

export interface LiveStreamViewer {
  id: string;
  stream_session_id: string;
  user_id: string;
  joined_at: string;
  left_at: string | null;
  is_active: boolean;
}

export interface LiveClassNotification {
  id: string;
  live_class_id: string;
  stream_session_id: string | null;
  title: string;
  message: string;
  sent_at: string;
  created_at: string;
}

export interface LiveClassAssignment {
  id: string;
  live_class_id: string;
  student_id: string;
  has_paid: boolean;
  payment_id: string | null;
  created_at: string;
}

export interface LiveClassComment {
  id: string;
  live_class_id: string;
  user_id: string;
  comment_text: string;
  is_deleted: boolean;
  created_at: string;
  user?: Profile;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: string;
  is_enabled: boolean;
  scheduled_at: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface NotificationRead {
  id: string;
  notification_id: string;
  user_id: string;
  read_at: string;
}

export interface TimetableEntry {
  id: string;
  teacher_id: string;
  subject_id: string;
  batch_id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  repeat_type: 'daily' | 'weekly';
  created_at: string;
  updated_at: string;
  teacher?: Profile;
  subject?: Subject;
  batch?: ClassBatch;
}


export interface LiveVideoClassWithCategory extends LiveVideoClass {
  category?: LiveVideoClassCategory;
  has_access?: boolean;
  has_paid?: boolean;
  stream_session?: LiveStreamSession;
}

export interface NotificationWithReadStatus extends Notification {
  is_read?: boolean;
}

export interface TestRanking {
  id: string;
  test_id: string;
  user_id: string;
  attempt_id: string;
  rank: number;
  score: number;
  total_marks: number;
  time_taken_minutes: number | null;
  created_at: string;
  updated_at: string;
  user?: Profile;
}

export interface TestWithRankings extends Test {
  show_rankings?: boolean;
  rankings?: TestRanking[];
}

export interface WebRTCPeerConnection {
  id: string;
  stream_session_id: string;
  peer_id: string;
  user_id: string | null;
  peer_type: 'broadcaster' | 'viewer';
  signal_data: any;
  is_connected: boolean;
  created_at: string;
  updated_at: string;
}

export interface WebsiteDesignSettings {
  id: string;
  font_family: string;
  font_size: string;
  font_color: string;
  font_weight: string;
  font_style: string;
  greeting_message: string;
  primary_color: string;
  secondary_color: string;
  background_color: string;
  card_color: string;
  button_color: string;
  text_color: string;
  hover_color: string;
  border_radius: string;
  brand_name: string;
  tagline?: string;
  logo_url?: string;
  dashboard_display_type: string;
  announcement_text?: string;
  exam_alert_text?: string;
  custom_notification_text?: string;
  motivational_message_text?: string;
  header_color: string;
  sidebar_color: string;
  heading_color: string;
  border_color: string;
  highlight_color: string;
  icon_color: string;
  link_color: string;
  notification_color: string;
  error_color: string;
  success_color: string;
  sidebar_position: string;
  date_box_style: {
    bgColor: string;
    fontSize: string;
    borderRadius: string;
    size: string;
  };
  time_box_style: {
    bgColor: string;
    fontSize: string;
    borderRadius: string;
    size: string;
  };
  day_box_style: {
    bgColor: string;
    fontSize: string;
    borderRadius: string;
    size: string;
  };
  theme_preset: string;
  theme_mode: string;
  created_at: string;
  updated_at: string;
}

export interface FormulaCategory {
  id: string;
  name: string;
  name_hindi: string | null;
  description: string | null;
  display_order: number;
  is_enabled: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Formula {
  id: string;
  category_id: string;
  title: string;
  title_hindi: string | null;
  content: string;
  content_hindi: string | null;
  explanation: string | null;
  explanation_hindi: string | null;
  image_url: string | null;
  pdf_url: string | null;
  display_order: number;
  is_enabled: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Calculator {
  id: string;
  category_id: string;
  name: string;
  name_hindi: string | null;
  description: string | null;
  calculator_type: 'simple' | 'scientific' | 'custom';
  input_fields: CalculatorInputField[];
  formula_logic: string | null;
  is_enabled: boolean;
  allow_in_tests: boolean;
  display_order: number;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface CalculatorInputField {
  name: string;
  label: string;
  label_hindi?: string;
  type: 'number' | 'text';
  placeholder?: string;
  required?: boolean;
}

export interface FormulaCategoryWithContent extends FormulaCategory {
  formulas?: Formula[];
  calculators?: Calculator[];
  formula_count?: number;
  calculator_count?: number;
}

// Course Management Types
export interface CourseCategory {
  id: string;
  name: string;
  description: string | null;
  display_order: number;
  is_enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface ExamType {
  id: string;
  name: string;
  description: string | null;
  display_order: number;
  is_enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface Course {
  id: string;
  title: string;
  description: string | null;
  category_id: string;
  exam_type_id: string;
  thumbnail_url: string | null;
  course_type: 'free' | 'paid';
  payment_enabled: boolean;
  original_price: number;
  discount_type: 'flat' | 'percentage' | 'none' | null;
  discount_value: number;
  final_price: number;
  is_enabled: boolean;
  total_videos: number;
  total_duration: number;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface CourseVideo {
  id: string;
  course_id: string;
  title: string;
  description: string | null;
  video_url: string;
  thumbnail_url: string | null;
  duration: number;
  display_order: number;
  is_enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface StudentBiodata {
  id: string;
  user_id: string;
  course_id: string;
  full_name: string;
  mobile_number: string;
  gender: 'male' | 'female' | 'other';
  age: number | null;
  state: string | null;
  discount_code: string | null;
  created_at: string;
}

export interface CourseEnrollment {
  id: string;
  user_id: string;
  course_id: string;
  enrollment_type: 'free' | 'paid';
  payment_status: 'pending' | 'completed' | 'failed' | null;
  amount_paid: number;
  stripe_session_id: string | null;
  stripe_payment_intent_id: string | null;
  enrolled_at: string;
  expires_at: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CourseOrder {
  id: string;
  user_id: string;
  course_id: string;
  biodata_id: string | null;
  order_amount: number;
  discount_applied: number;
  final_amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'cancelled' | 'refunded';
  stripe_session_id: string | null;
  stripe_payment_intent_id: string | null;
  customer_email: string | null;
  customer_name: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CourseVideoProgress {
  id: string;
  user_id: string;
  course_id: string;
  video_id: string;
  progress_seconds: number;
  completed: boolean;
  last_watched_at: string;
  created_at: string;
  updated_at: string;
}

export interface CourseWithDetails extends Course {
  category?: CourseCategory;
  exam_type?: ExamType;
  videos?: CourseVideo[];
  enrollment?: CourseEnrollment;
  is_enrolled?: boolean;
  progress_percentage?: number;
}

export interface CourseCategoryWithCount extends CourseCategory {
  course_count?: number;
}

export interface ExamTypeWithCount extends ExamType {
  course_count?: number;
}

export interface CourseEnrollmentWithDetails extends CourseEnrollment {
  course?: Course;
  biodata?: StudentBiodata;
}

export interface CourseOrderWithDetails extends CourseOrder {
  course?: Course;
  biodata?: StudentBiodata;
}
