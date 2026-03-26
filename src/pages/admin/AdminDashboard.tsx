import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { AdminLayout } from '@/components/layouts/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  getAdminDashboardStats, 
  getAllActivityLogs, 
  getWebsiteDesignSettings, 
  getDailyCurrentAffairs,
  getActiveMotivationalContent,
} from '@/db/api';
import type { DashboardStats, ActivityLog, WebsiteDesignSettings, DailyCurrentAffair, MotivationalContent } from '@/types/types';
import { DateTimeDisplay } from '@/components/common/DateTimeDisplay';
import { 
  BookOpen, 
  Users, 
  Video, 
  FileText, 
  Layers, 
  FolderOpen, 
  ArrowRight, 
  HelpCircle, 
  Megaphone, 
  AlertTriangle, 
  Sparkles,
  Calendar,
  Zap,
  Palette as PaletteIcon,
  Clock as ClockIcon
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useNavigate, Navigate } from 'react-router-dom';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useAppTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Loader2 } from 'lucide-react';

export default function AdminDashboard() {
  const { t } = useLanguage();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentLogs, setRecentLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [designSettings, setDesignSettings] = useState<WebsiteDesignSettings | null>(null);
  const [currentAffairs, setCurrentAffairs] = useState<DailyCurrentAffair[]>([]);
  const [motivational, setMotivational] = useState<MotivationalContent[]>([]);
  
  const navigate = useNavigate();
  const { settings } = useAppTheme();
  const { profile, loading: authLoading } = useAuth();

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [statsData, logsData, settingsData] = await Promise.all([
          getAdminDashboardStats(),
          getAllActivityLogs(10),
          getWebsiteDesignSettings(),
        ]);
        setStats(statsData);
        setRecentLogs(logsData);
        setDesignSettings(settingsData);

        // Conditional loading based on display type
        if (settingsData?.dashboard_display_type === 'current_affairs') {
          const ca = await getDailyCurrentAffairs(5);
          setCurrentAffairs(ca);
        } else if (settingsData?.dashboard_display_type === 'motivational') {
          const mot = await getActiveMotivationalContent();
          setMotivational(mot);
        }
      } catch (err) {
        console.error('Error loading dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    if (!authLoading && profile && (profile.role === 'admin' || profile.role === 'co-admin')) {
      loadData();
    }
  }, [authLoading, profile]);

  // Guard against students on admin dashboard
  if (!authLoading && profile?.role === 'student') {
    return <Navigate to="/student" replace />;
  }

  // Wait for profile to load
  if (authLoading || !profile) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  const statCards = [
    { title: t('nav.subjects'), value: stats?.total_subjects || 0, icon: Layers, color: 'text-primary' },
    { title: t('nav.chapters'), value: stats?.total_chapters || 0, icon: FolderOpen, color: 'text-secondary' },
    { title: t('nav.topics'), value: stats?.total_topics || 0, icon: BookOpen, color: 'text-info' },
    { title: t('nav.videos'), value: stats?.total_videos || 0, icon: Video, color: 'text-success' },
    { title: t('nav.pdfs'), value: stats?.total_pdfs || 0, icon: FileText, color: 'text-warning' },
    { title: t('nav.users'), value: stats?.total_students || 0, icon: Users, color: 'text-destructive' },
  ];

  const renderDynamicContent = () => {
    const displayType = designSettings?.dashboard_display_type || 'current_affairs';

    switch (displayType) {
      case 'current_affairs':
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" />
                Latest Current Affairs
              </h3>
              <Button variant="link" size="sm" onClick={() => navigate('/admin/current-affairs')}>View All</Button>
            </div>
            <div className="grid gap-3">
              {currentAffairs.slice(0, 3).map(ca => (
                <div key={ca.id} className="p-3 rounded-lg border bg-accent/5 hover:bg-accent/10 transition-colors">
                  <p className="text-sm font-semibold truncate">{ca.title}</p>
                  <p className="text-xs text-muted-foreground mt-1 truncate">{ca.content}</p>
                </div>
              ))}
              {currentAffairs.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No current affairs found</p>}
            </div>
          </div>
        );
      case 'notifications':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <Megaphone className="h-5 w-5 text-primary" />
              Important Announcement
            </h3>
            <div className="p-6 rounded-xl bg-primary/10 border-2 border-primary/20 text-center space-y-3">
              <p className="text-xl font-bold text-primary italic">"{designSettings?.announcement_text || 'Welcome to TRIKOL ACADEMY!'}"</p>
              <Button size="sm" onClick={() => navigate('/admin/notifications')}>Manage Notifications</Button>
            </div>
          </div>
        );
      case 'exam_alert':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Exam Alert
            </h3>
            <div className="p-6 rounded-xl bg-destructive/10 border-2 border-destructive/20 animate-pulse">
              <p className="text-lg font-black text-destructive text-center uppercase tracking-widest">
                {designSettings?.exam_alert_text || 'Upcoming Exam Alert!'}
              </p>
            </div>
          </div>
        );
      case 'motivational':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-warning" />
              Daily Motivation
            </h3>
            <div className="p-6 rounded-xl bg-warning/5 border-2 border-dashed border-warning/30 text-center font-handwritten text-2xl text-warning-foreground">
              {designSettings?.motivational_message_text || motivational[0]?.title || 'Believe in yourself!'}
            </div>
          </div>
        );
      case 'custom_notification':
        return (
          <Alert className="bg-primary/5 border-primary/20 py-8">
            <Zap className="h-6 w-6 text-primary" />
            <AlertTitle className="text-xl font-bold text-primary">Notification</AlertTitle>
            <AlertDescription className="text-lg font-medium">
              {designSettings?.custom_notification_text || 'All systems running smoothly.'}
            </AlertDescription>
          </Alert>
        );
      default:
        return null;
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-8">
        <DateTimeDisplay />
        
        {/* Welcome Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-xl bg-card border-2 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center border-2 border-primary/20 shadow-inner">
              <Users className="h-7 w-7 text-primary" />
            </div>
            <div>
              <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Administrator</p>
              <h2 className="text-2xl font-black tracking-tight">{profile?.username || 'Admin'}</h2>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={() => navigate('/admin/appearance')} variant="outline" className="font-bold border-2">
              <PaletteIcon className="h-4 w-4 mr-2" />
              UI Theme
            </Button>
            <Button onClick={() => navigate('/admin/subjects')} variant="default" className="font-bold shadow-lg">
              <BookOpen className="h-4 w-4 mr-2" />
              Manage Content
            </Button>
          </div>
        </div>

        {/* Dynamic Center Section */}
        <Card className="border-2 shadow-lg overflow-hidden">
          <CardHeader className="bg-muted/30 border-b pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Highlight Section</CardTitle>
                <CardDescription>Live dynamic content display</CardDescription>
              </div>
              <Button variant="ghost" size="sm" onClick={() => navigate('/admin/appearance')}>Change Display Type</Button>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            {loading ? <Skeleton className="h-32 w-full" /> : renderDynamicContent()}
          </CardContent>
        </Card>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {loading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader className="pb-2"><Skeleton className="h-4 w-20" /></CardHeader>
                <CardContent><Skeleton className="h-8 w-12" /></CardContent>
              </Card>
            ))
          ) : (
            statCards.map((stat) => (
              <Card key={stat.title} className="hover:border-primary transition-all hover:shadow-md group">
                <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                  <CardTitle className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                    {stat.title.replace('Total ', '')}
                  </CardTitle>
                  <stat.icon className={`h-4 w-4 ${stat.color} group-hover:scale-110 transition-transform`} />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-black">{stat.value}</div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Quick Actions */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Shortcuts for common management tasks</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  { title: 'Manage Subjects', icon: Layers, color: 'text-primary', path: '/admin/subjects', desc: 'Add/Edit subjects and chapters' },
                  { title: 'User List', icon: Users, color: 'text-secondary', path: '/admin/users', desc: 'Manage students and co-admins' },
                  { title: 'Answer Doubts', icon: HelpCircle, color: 'text-info', path: '/admin/doubts', desc: 'Resolve student queries' },
                  { title: 'Motivational', icon: Sparkles, color: 'text-warning', path: '/admin/motivational', desc: 'Update daily quotes' },
                ].map(action => (
                  <Button
                    key={action.title}
                    variant="outline"
                    className="h-auto flex items-start gap-4 p-4 hover:bg-primary/5 hover:border-primary text-left"
                    onClick={() => navigate(action.path)}
                  >
                    <div className={`p-3 rounded-lg bg-background border ${action.color}`}>
                      <action.icon className="h-6 w-6" />
                    </div>
                    <div className="flex-1">
                      <p className="font-bold">{action.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{action.desc}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 self-center text-muted-foreground" />
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle>Recent Activity</CardTitle>
              <Zap className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-4">
                  {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
                </div>
              ) : recentLogs.length === 0 ? (
                <div className="text-center py-10 space-y-2">
                  <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mx-auto">
                    <ClockIcon className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <p className="text-sm text-muted-foreground">No recent logs</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {recentLogs.map((log) => (
                    <div key={log.id} className="flex gap-3 text-sm group">
                      <div className="w-1 h-auto bg-primary/20 rounded-full group-hover:bg-primary transition-colors shrink-0" />
                      <div>
                        <p className="font-bold leading-none mb-1">{log.action}</p>
                        <p className="text-[10px] text-muted-foreground">
                          {log.resource_type && `${log.resource_type} • `}
                          {format(new Date(log.created_at), 'MMM d, h:mm a')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Info Guide */}
        <Alert className="bg-muted/50">
          <HelpCircle className="h-4 w-4" />
          <AlertTitle className="font-bold">Administrator Quick Tip</AlertTitle>
          <AlertDescription className="text-xs mt-1">
            You can change the dashboard highlight from the <strong>Appearance Settings</strong> module. 
            Choose between Current Affairs, Announcements, Motivational Messages, or Exam Alerts to keep your students informed.
          </AlertDescription>
        </Alert>
      </div>
    </AdminLayout>
  );
}
