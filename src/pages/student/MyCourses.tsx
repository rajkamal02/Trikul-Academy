import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Play, BookOpen, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { getUserEnrollments, getCourseProgress } from '@/db/api';
import { useAuth } from '@/contexts/AuthContext';
import type { CourseEnrollmentWithDetails } from '@/types/types';

export default function MyCourses() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState<CourseEnrollmentWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'free' | 'paid'>('all');
  const [progressMap, setProgressMap] = useState<Record<string, number>>({});

  useEffect(() => {
    if (user) {
      loadEnrollments();
    }
  }, [user]);

  const loadEnrollments = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const data = await getUserEnrollments(user.id);
      setEnrollments(data);

      // Load progress for each course
      const progressPromises = data.map(async (enrollment) => {
        if (enrollment.course) {
          const progress = await getCourseProgress(user.id, enrollment.course.id);
          return { courseId: enrollment.course.id, progress };
        }
        return null;
      });

      const progressResults = await Promise.all(progressPromises);
      const newProgressMap: Record<string, number> = {};
      progressResults.forEach((result) => {
        if (result) {
          newProgressMap[result.courseId] = result.progress;
        }
      });
      setProgressMap(newProgressMap);
    } catch (error) {
      console.error('Error loading enrollments:', error);
      toast.error('Failed to load your courses');
    } finally {
      setLoading(false);
    }
  };

  const filteredEnrollments = enrollments.filter((enrollment) => {
    if (filter === 'all') return true;
    return enrollment.enrollment_type === filter;
  });

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  return (
    <div className="min-h-screen bg-background p-4 xl:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/student')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl xl:text-3xl font-bold text-foreground">My Courses</h1>
            <p className="text-sm text-muted-foreground">Continue your learning journey</p>
          </div>
        </div>

        <Tabs value={filter} onValueChange={(v) => setFilter(v as typeof filter)} className="mb-6">
          <TabsList>
            <TabsTrigger value="all">All Courses ({enrollments.length})</TabsTrigger>
            <TabsTrigger value="free">
              Free ({enrollments.filter((e) => e.enrollment_type === 'free').length})
            </TabsTrigger>
            <TabsTrigger value="paid">
              Paid ({enrollments.filter((e) => e.enrollment_type === 'paid').length})
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {loading ? (
          <div className="grid gap-4 xl:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <div className="h-48 bg-muted" />
                <CardHeader>
                  <div className="h-6 w-3/4 bg-muted rounded" />
                  <div className="h-4 w-full bg-muted rounded" />
                </CardHeader>
              </Card>
            ))}
          </div>
        ) : filteredEnrollments.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-4">No courses enrolled yet</p>
              <Button onClick={() => navigate('/student/courses')}>Browse Courses</Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 xl:grid-cols-3">
            {filteredEnrollments.map((enrollment) => {
              const course = enrollment.course;
              if (!course) return null;

              const progress = progressMap[course.id] || 0;

              return (
                <Card
                  key={enrollment.id}
                  className="cursor-pointer hover:shadow-lg transition-shadow"
                  onClick={() => navigate(`/student/courses/${course.id}/learn`)}
                >
                  {course.thumbnail_url ? (
                    <img
                      src={course.thumbnail_url}
                      alt={course.title}
                      className="w-full h-48 object-cover"
                    />
                  ) : (
                    <div className="w-full h-48 bg-muted flex items-center justify-center">
                      <BookOpen className="h-12 w-12 text-muted-foreground" />
                    </div>
                  )}
                  <CardHeader>
                    <div className="flex items-start justify-between mb-2">
                      <CardTitle className="text-lg line-clamp-1">{course.title}</CardTitle>
                      <Badge variant={enrollment.enrollment_type === 'free' ? 'secondary' : 'default'}>
                        {enrollment.enrollment_type === 'free' ? 'FREE' : 'PAID'}
                      </Badge>
                    </div>
                    <CardDescription className="line-clamp-2">{course.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Progress</span>
                        <span className="font-medium">{progress}%</span>
                      </div>
                      <Progress value={progress} className="h-2" />
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <Play className="h-4 w-4 text-muted-foreground" />
                        <span>{course.total_videos} videos</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span>{formatDuration(course.total_duration)}</span>
                      </div>
                    </div>
                    <Button className="w-full" onClick={() => navigate(`/student/courses/${course.id}/learn`)}>
                      {progress > 0 ? 'Continue Learning' : 'Start Learning'}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
