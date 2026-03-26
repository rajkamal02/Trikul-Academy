import { Navigate } from 'react-router-dom';
import { lazy, Suspense, type ReactNode } from 'react';

// Lazy load components for performance
const LoginPage = lazy(() => import('./pages/LoginPage'));
const SignupPage = lazy(() => import('./pages/SignupPage'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const SubjectsManagement = lazy(() => import('./pages/admin/SubjectsManagement'));
const ChaptersManagement = lazy(() => import('./pages/admin/ChaptersManagement'));
const TopicsManagement = lazy(() => import('./pages/admin/TopicsManagement'));
const UsersManagement = lazy(() => import('@/pages/admin/UsersManagement'));
const MotivationalContentManagement = lazy(() => import('./pages/admin/MotivationalContentManagement'));
const DoubtsManagement = lazy(() => import('./pages/admin/DoubtsManagement'));
const TestsManagement = lazy(() => import('./pages/admin/TestsManagement'));
const CreateTest = lazy(() => import('./pages/admin/CreateTest'));
const TestResults = lazy(() => import('./pages/admin/TestResults'));
const TestApprovals = lazy(() => import('./pages/admin/TestApprovals'));
const PaymentSettings = lazy(() => import('./pages/admin/PaymentSettings'));
const ProfileSettings = lazy(() => import('./pages/admin/ProfileSettings'));
const JobsManagement = lazy(() => import('./pages/admin/JobsManagement'));
const CurrentAffairsManagement = lazy(() => import('./pages/admin/CurrentAffairsManagement'));
const SocialLinksManagement = lazy(() => import('./pages/admin/SocialLinksManagement'));
const LiveClassesManagement = lazy(() => import('./pages/admin/LiveClassesManagement'));
const AdminLiveBroadcast = lazy(() => import('./pages/admin/AdminLiveBroadcast'));
const NotificationsManagement = lazy(() => import('./pages/admin/NotificationsManagement'));
const AppearanceSettings = lazy(() => import('./pages/admin/AppearanceSettings'));
const FontSettingsManagement = lazy(() => import('./pages/admin/FontSettingsManagement'));
const FormulaHubManagement = lazy(() => import('./pages/admin/FormulaHubManagement'));
const CoursesManagement = lazy(() => import('./pages/admin/CoursesManagement'));
const CourseCategoriesManagement = lazy(() => import('./pages/admin/CourseCategoriesManagement'));
const ExamTypesManagement = lazy(() => import('./pages/admin/ExamTypesManagement'));
const MockTestManagement = lazy(() => import('./pages/admin/MockTestManagement'));
const MockTestQuestions = lazy(() => import('./pages/admin/MockTestQuestions'));
const CourseForm = lazy(() => import('./pages/admin/CourseForm'));
const CourseEnrollmentTracking = lazy(() => import('./pages/admin/CourseEnrollmentTracking'));
const CourseRevenueDashboard = lazy(() => import('./pages/admin/CourseRevenueDashboard'));
const HRDashboard = lazy(() => import('./pages/admin/hr/HRDashboard'));
const BatchManagement = lazy(() => import('./pages/admin/BatchManagement'));
const TimetableManagement = lazy(() => import('./pages/admin/TimetableManagement'));

const StudentDashboard = lazy(() => import('./pages/student/StudentDashboard'));
const BrowseContent = lazy(() => import('./pages/student/BrowseContent'));
const TopicViewer = lazy(() => import('./pages/student/TopicViewer'));
const BookmarksPage = lazy(() => import('./pages/student/BookmarksPage'));
const AskDoubtPage = lazy(() => import('./pages/student/AskDoubtPage'));
const SearchPage = lazy(() => import('./pages/student/SearchPage'));
const StudentTests = lazy(() => import('./pages/student/StudentTests'));
const MockTestList = lazy(() => import('./pages/student/MockTestList'));
const MockTestInterface = lazy(() => import('./pages/student/MockTestInterface'));
const MockTestResult = lazy(() => import('./pages/student/MockTestResult'));
const TestAttempt = lazy(() => import('./pages/student/TestAttempt'));
const TestResult = lazy(() => import('./pages/student/TestResult'));
const StudentProfileSettings = lazy(() => import('./pages/student/StudentProfileSettings'));
const StudentJobsView = lazy(() => import('./pages/student/StudentJobsView'));
const StudentCurrentAffairs = lazy(() => import('./pages/student/StudentCurrentAffairs'));
const StudentSocialLinks = lazy(() => import('./pages/student/StudentSocialLinks'));
const StudentLiveClasses = lazy(() => import('./pages/student/StudentLiveClasses'));
const StudentLiveClassViewer = lazy(() => import('./pages/student/StudentLiveClassViewer'));
const StudentNotifications = lazy(() => import('./pages/student/StudentNotifications'));
const StudentFormulaHub = lazy(() => import('./pages/student/StudentFormulaHub'));
const StudentCourses = lazy(() => import('./pages/student/StudentCourses'));
const StudentCourseDetails = lazy(() => import('./pages/student/StudentCourseDetails'));
const MyCourses = lazy(() => import('./pages/student/MyCourses'));
const CoursePaymentSuccess = lazy(() => import('./pages/student/CoursePaymentSuccess'));
const CoursePlayer = lazy(() => import('./pages/student/CoursePlayer'));

// Loading component
const PageLoader = () => (
  <div className="flex items-center justify-center min-h-[400px] w-full">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
  </div>
);

// Wrapper for lazy routes
const withSuspense = (component: ReactNode) => (
  <Suspense fallback={<PageLoader />}>
    {component}
  </Suspense>
);

interface RouteConfig {
  name: string;
  path: string;
  element: ReactNode;
  visible?: boolean;
}

const routes: RouteConfig[] = [
  {
    name: 'Home',
    path: '/',
    element: <Navigate to="/student" replace />,
  },
  {
    name: 'Login',
    path: '/login',
    element: withSuspense(<LoginPage />),
  },
  {
    name: 'Signup',
    path: '/signup',
    element: withSuspense(<SignupPage />),
  },
  // Admin Routes
  {
    name: 'Admin Dashboard',
    path: '/admin',
    element: withSuspense(<AdminDashboard />),
  },
  {
    name: 'Subjects Management',
    path: '/admin/subjects',
    element: withSuspense(<SubjectsManagement />),
  },
  {
    name: 'Chapters Management',
    path: '/admin/subjects/:subjectId/chapters',
    element: withSuspense(<ChaptersManagement />),
  },
  {
    name: 'Topics Management',
    path: '/admin/chapters/:chapterId/topics',
    element: withSuspense(<TopicsManagement />),
  },
  {
    name: 'Users Management',
    path: '/admin/users',
    element: withSuspense(<UsersManagement />),
  },
  {
    name: 'Doubts Management',
    path: '/admin/doubts',
    element: withSuspense(<DoubtsManagement />),
  },
  {
    name: 'Motivational Content',
    path: '/admin/motivational',
    element: withSuspense(<MotivationalContentManagement />),
  },
  {
    name: 'Tests Management',
    path: '/admin/tests',
    element: withSuspense(<TestsManagement />),
  },
  {
    name: 'Create Test',
    path: '/admin/tests/create',
    element: withSuspense(<CreateTest />),
  },
  {
    name: 'Test Results',
    path: '/admin/tests/:testId/results',
    element: withSuspense(<TestResults />),
  },
  {
    name: 'Test Approvals',
    path: '/admin/test-approvals',
    element: withSuspense(<TestApprovals />),
  },
  {
    name: 'Mock Test Management',
    path: '/admin/mock-tests',
    element: withSuspense(<MockTestManagement />),
  },
  {
    name: 'Mock Test Questions',
    path: '/admin/mock-tests/:testId/questions',
    element: withSuspense(<MockTestQuestions />),
    visible: false,
  },
  {
    name: 'Payment Settings',
    path: '/admin/payments',
    element: withSuspense(<PaymentSettings />),
  },
  {
    name: 'Profile Settings',
    path: '/admin/profile',
    element: withSuspense(<ProfileSettings />),
  },
  {
    name: 'Jobs Management',
    path: '/admin/jobs',
    element: withSuspense(<JobsManagement />),
  },
  {
    name: 'Current Affairs Management',
    path: '/admin/current-affairs',
    element: withSuspense(<CurrentAffairsManagement />),
  },
  {
    name: 'Social Links Management',
    path: '/admin/social-links',
    element: withSuspense(<SocialLinksManagement />),
  },
  {
    name: 'Live Classes Management',
    path: '/admin/live-classes',
    element: withSuspense(<LiveClassesManagement />),
  },
  {
    name: 'Admin Live Broadcast',
    path: '/admin/live-classes/:id/broadcast',
    element: withSuspense(<AdminLiveBroadcast />),
    visible: false,
  },
  {
    name: 'Notifications Management',
    path: '/admin/notifications',
    element: withSuspense(<NotificationsManagement />),
  },
  {
    name: 'Appearance Settings',
    path: '/admin/appearance',
    element: withSuspense(<AppearanceSettings />),
  },
  {
    name: 'Font Settings',
    path: '/admin/font-settings',
    element: withSuspense(<FontSettingsManagement />),
  },
  {
    name: 'Formula Hub Management',
    path: '/admin/formula-hub',
    element: withSuspense(<FormulaHubManagement />),
  },
  {
    name: 'Courses Management',
    path: '/admin/courses',
    element: withSuspense(<CoursesManagement />),
  },
  {
    name: 'Course Categories',
    path: '/admin/courses/categories',
    element: withSuspense(<CourseCategoriesManagement />),
  },
  {
    name: 'Exam Types',
    path: '/admin/courses/exam-types',
    element: withSuspense(<ExamTypesManagement />),
  },
  {
    name: 'Course Form',
    path: '/admin/courses/new',
    element: withSuspense(<CourseForm />),
  },
  {
    name: 'Edit Course',
    path: '/admin/courses/edit/:id',
    element: withSuspense(<CourseForm />),
  },
  {
    name: 'Course Enrollments',
    path: '/admin/courses/enrollments',
    element: withSuspense(<CourseEnrollmentTracking />),
  },
  {
    name: 'Course Revenue',
    path: '/admin/courses/revenue',
    element: withSuspense(<CourseRevenueDashboard />),
  },
  // Student Routes
  {
    name: 'Student Dashboard',
    path: '/student',
    element: withSuspense(<StudentDashboard />),
  },
  {
    name: 'Browse Content',
    path: '/student/browse',
    element: withSuspense(<BrowseContent />),
  },
  {
    name: 'Topic Viewer',
    path: '/student/topic/:topicId',
    element: withSuspense(<TopicViewer />),
  },
  {
    name: 'Bookmarks',
    path: '/student/bookmarks',
    element: withSuspense(<BookmarksPage />),
  },
  {
    name: 'Ask Doubt',
    path: '/student/ask-doubt',
    element: withSuspense(<AskDoubtPage />),
  },
  {
    name: 'Search',
    path: '/student/search',
    element: withSuspense(<SearchPage />),
  },
  {
    name: 'Student Tests',
    path: '/student/tests',
    element: withSuspense(<StudentTests />),
  },
  {
    name: 'Test Attempt',
    path: '/student/tests/:testId/attempt',
    element: withSuspense(<TestAttempt />),
  },
  {
    name: 'Test Result',
    path: '/student/tests/:testId/result/:attemptId',
    element: withSuspense(<TestResult />),
  },
  {
    name: 'Mock Test Challenge',
    path: '/student/mock-tests',
    element: withSuspense(<MockTestList />),
  },
  {
    name: 'Mock Test Attempt',
    path: '/student/mock-tests/:testId/attempt',
    element: withSuspense(<MockTestInterface />),
    visible: false,
  },
  {
    name: 'Mock Test Result',
    path: '/student/mock-tests/result/:attemptId',
    element: withSuspense(<MockTestResult />),
    visible: false,
  },
  {
    name: 'Student Profile Settings',
    path: '/student/profile',
    element: withSuspense(<StudentProfileSettings />),
  },
  {
    name: 'Student Jobs View',
    path: '/student/jobs',
    element: withSuspense(<StudentJobsView />),
  },
  {
    name: 'Student Current Affairs',
    path: '/student/current-affairs',
    element: withSuspense(<StudentCurrentAffairs />),
  },
  {
    name: 'Student Social Links',
    path: '/student/social-links',
    element: withSuspense(<StudentSocialLinks />),
  },
  {
    name: 'Student Live Classes',
    path: '/student/live-classes',
    element: withSuspense(<StudentLiveClasses />),
  },
  {
    name: 'Student Live Class Viewer',
    path: '/student/live-classes/:id',
    element: withSuspense(<StudentLiveClassViewer />),
    visible: false,
  },
  {
    name: 'Student Notifications',
    path: '/student/notifications',
    element: withSuspense(<StudentNotifications />),
  },
  {
    name: 'Student Formula Hub',
    path: '/student/formula-hub',
    element: withSuspense(<StudentFormulaHub />),
  },
  {
    name: 'Student Courses',
    path: '/student/courses',
    element: withSuspense(<StudentCourses />),
  },
  {
    name: 'Student Course Details',
    path: '/student/courses/:id',
    element: withSuspense(<StudentCourseDetails />),
  },
  {
    name: 'Course Player',
    path: '/student/courses/:courseId/player/:videoId',
    element: withSuspense(<CoursePlayer />),
  },
  {
    name: 'My Courses',
    path: '/student/my-courses',
    element: withSuspense(<MyCourses />),
  },
  {
    name: 'Student Dashboard',
    path: '/student',
    element: withSuspense(<StudentDashboard />),
  },
  {
    name: 'Student Profile',
    path: '/student/profile',
    element: withSuspense(<StudentProfileSettings />),
  },
  {
    name: 'Course Payment Success',
    path: '/student/courses/payment-success',
    element: withSuspense(<CoursePaymentSuccess />),
  },
  {
    name: 'HR Management',
    path: '/admin/hr',
    element: withSuspense(<HRDashboard />),
  },
  {
    name: 'Batch Management',
    path: '/admin/batches',
    element: withSuspense(<BatchManagement />),
  },
  {
    name: 'Timetable Management',
    path: '/admin/timetable',
    element: withSuspense(<TimetableManagement />),
  },
  {
    name: 'My Salary',
    path: '/student/hr',
    element: withSuspense(<HRDashboard />),
  },
];

export default routes;
