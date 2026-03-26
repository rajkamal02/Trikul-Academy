import { useEffect, useState } from 'react';
import { StudentLayout } from '@/components/layouts/StudentLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { getStudentDashboardStats, getRecentlyAccessedTopics, getActiveMotivationalContent } from '@/db/api';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import type { DashboardStats, TopicWithContent, MotivationalContent } from '@/types/types';
import { DateTimeDisplay } from '@/components/common/DateTimeDisplay';
import { BookOpen, Video, FileText, Bookmark, CheckCircle, Clock, Sparkles, Loader2 } from 'lucide-react';
import { useNavigate, Navigate } from 'react-router-dom';
import { StudentProfileForm } from '@/components/auth/StudentProfileForm';

export default function StudentDashboard() {
  const { user, profile, loading: authLoading } = useAuth();
  const { t } = useLanguage();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentTopics, setRecentTopics] = useState<TopicWithContent[]>([]);
  const [motivationalContent, setMotivationalContent] = useState<MotivationalContent[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (user && profile?.role === 'student' && profile?.profile_completed) {
      loadData();
    }
  }, [user, profile?.role, profile?.profile_completed]);

  const loadData = async () => {
    if (!user) return;
    setLoading(true);
    const [statsData, recentData, motivationalData] = await Promise.all([
      getStudentDashboardStats(user.id),
      getRecentlyAccessedTopics(user.id, 5),
      getActiveMotivationalContent(),
    ]);
    setStats(statsData);
    setRecentTopics(recentData);
    setMotivationalContent(motivationalData);
    setLoading(false);
  };

  // Wait for profile to load before rendering anything
  if (authLoading || !profile) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  // Guard against admins on student dashboard
  if (profile.role === 'admin' || profile.role === 'co-admin') {
    return <Navigate to="/admin" replace />;
  }

  // Force profile completion
  if (profile.role === 'student' && !profile.profile_completed) {
    return <StudentProfileForm />;
  }

  const statCards = [
    { title: t('dashboard.availableSubjects'), value: stats?.total_subjects || 0, icon: BookOpen, color: 'text-primary' },
    { title: t('dashboard.totalVideos'), value: stats?.total_videos || 0, icon: Video, color: 'text-success' },
    { title: t('dashboard.totalPdfs'), value: stats?.total_pdfs || 0, icon: FileText, color: 'text-warning' },
    { title: t('dashboard.completedTopics'), value: stats?.completed_topics || 0, icon: CheckCircle, color: 'text-secondary' },
    { title: t('dashboard.bookmarked'), value: stats?.bookmarked_topics || 0, icon: Bookmark, color: 'text-info' },
  ];

  return (
    <StudentLayout>
      <div className="space-y-6 pb-12">
        <DateTimeDisplay />
        
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-black gradient-text tracking-tight">{t('dashboard.welcome')}</h1>
          <p className="text-muted-foreground font-medium uppercase tracking-widest text-xs opacity-80">{t('dashboard.tagline')}</p>
        </div>

        {motivationalContent.length > 0 && (
          <Card className="bg-gradient-card border-primary/20 shadow-lg">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-primary">
                <Sparkles className="h-5 w-5" />
                {t('dashboard.strategySuccess')}
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2 p-6">
              {motivationalContent.map((content) => (
                <div key={content.id} className="p-4 rounded-xl bg-background/50 border border-primary/10 shadow-sm hover:shadow-md transition-shadow">
                  <h3 className="font-bold text-primary mb-2 text-lg">{content.title}</h3>
                  <p className="text-xl font-handwritten text-foreground leading-tight italic">{content.content}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {statCards.map((stat) => (
            <Card key={stat.title} className="hover:shadow-hover border-2 border-transparent hover:border-primary/20 transition-all duration-300">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-[10px] font-black text-muted-foreground uppercase tracking-wider">
                  {stat.title}
                </CardTitle>
                <stat.icon className={`h-8 w-8 ${stat.color} opacity-80`} />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-black tabular-nums">{stat.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="border-2 border-primary/10 shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between border-b bg-muted/30">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Clock className="h-5 w-5 text-primary" />
              {t('dashboard.recentlyAccessed')}
            </CardTitle>
            <Button variant="outline" size="sm" onClick={() => navigate('/student/browse')} className="font-bold border-primary/20 hover:bg-primary/10">
              {t('dashboard.browseAll')}
            </Button>
          </CardHeader>
          <CardContent className="p-6">
            {loading ? (
              <p className="text-center text-muted-foreground animate-pulse">{t('common.loading')}</p>
            ) : recentTopics.length === 0 ? (
              <div className="text-center py-12 bg-muted/10 rounded-xl border border-dashed">
                <p className="text-muted-foreground mb-4 font-medium">{t('dashboard.noActivity')}</p>
                <Button onClick={() => navigate('/student/browse')} className="font-bold">
                  {t('dashboard.startLearning')}
                </Button>
              </div>
            ) : (
              <div className="grid gap-3">
                {recentTopics.map((topic) => (
                  <div
                    key={topic.id}
                    className="flex items-center justify-between p-4 rounded-xl border bg-card hover:bg-accent/50 transition-all cursor-pointer group hover:scale-[1.01] hover:shadow-md"
                    onClick={() => navigate(`/student/topic/${topic.id}`)}
                  >
                    <div>
                      <p className="font-bold text-lg group-hover:text-primary transition-colors">{topic.title}</p>
                      {topic.description && (
                        <p className="text-xs text-muted-foreground line-clamp-1 mt-1 font-medium">{topic.description}</p>
                      )}
                    </div>
                    <Button variant="ghost" size="sm" className="font-bold text-primary group-hover:bg-primary group-hover:text-white transition-all">
                      {t('dashboard.continue')}
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </StudentLayout>
  );
}
