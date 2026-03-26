import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Edit, Trash2, Eye, Video, DollarSign, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { getAllCourses, deleteCourse } from '@/db/api';
import type { CourseWithDetails } from '@/types/types';

export default function CoursesManagement() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState<CourseWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'free' | 'paid'>('all');

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      setLoading(true);
      const data = await getAllCourses();
      setCourses(data);
    } catch (error) {
      console.error('Error loading courses:', error);
      toast.error('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this course? All associated data will be removed.')) {
      return;
    }

    try {
      await deleteCourse(id);
      toast.success('Course deleted successfully');
      loadCourses();
    } catch (error) {
      console.error('Error deleting course:', error);
      toast.error('Failed to delete course');
    }
  };

  const filteredCourses = courses.filter((course) => {
    if (filter === 'all') return true;
    return course.course_type === filter;
  });

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  };

  return (
    <div className="min-h-screen bg-background p-4 xl:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate('/admin')}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl xl:text-3xl font-bold text-foreground">Courses Management</h1>
              <p className="text-sm text-muted-foreground">Manage all courses, videos, and enrollments</p>
            </div>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Button variant="outline" onClick={() => navigate('/admin/courses/categories')}>
              Categories
            </Button>
            <Button variant="outline" onClick={() => navigate('/admin/courses/exam-types')}>
              Exam Types
            </Button>
            <Button variant="outline" onClick={() => navigate('/admin/courses/enrollments')}>
              <Users className="mr-2 h-4 w-4" />
              Enrollments
            </Button>
            <Button variant="outline" onClick={() => navigate('/admin/courses/revenue')}>
              <DollarSign className="mr-2 h-4 w-4" />
              Revenue
            </Button>
            <Button onClick={() => navigate('/admin/courses/new')}>
              <Plus className="mr-2 h-4 w-4" />
              Create Course
            </Button>
          </div>
        </div>

        <Tabs value={filter} onValueChange={(v) => setFilter(v as typeof filter)} className="mb-6">
          <TabsList>
            <TabsTrigger value="all">All Courses</TabsTrigger>
            <TabsTrigger value="free">Free</TabsTrigger>
            <TabsTrigger value="paid">Paid</TabsTrigger>
          </TabsList>
        </Tabs>

        {loading ? (
          <div className="grid gap-4 xl:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader>
                  <div className="h-6 w-48 bg-muted rounded" />
                  <div className="h-4 w-64 bg-muted rounded" />
                </CardHeader>
                <CardContent>
                  <div className="h-32 w-full bg-muted rounded" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredCourses.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <p className="text-muted-foreground mb-4">No courses found</p>
              <Button onClick={() => navigate('/admin/courses/new')}>
                <Plus className="mr-2 h-4 w-4" />
                Create First Course
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 xl:grid-cols-2">
            {filteredCourses.map((course) => (
              <Card key={course.id} className={!course.is_enabled ? 'opacity-60' : ''}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <CardTitle className="text-lg">{course.title}</CardTitle>
                        <Badge variant={course.course_type === 'free' ? 'secondary' : 'default'}>
                          {course.course_type === 'free' ? 'FREE' : 'PAID'}
                        </Badge>
                        {!course.is_enabled && <Badge variant="outline">Disabled</Badge>}
                      </div>
                      <CardDescription className="line-clamp-2">{course.description}</CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="icon" onClick={() => navigate(`/admin/courses/${course.id}`)}>
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => navigate(`/admin/courses/edit/${course.id}`)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(course.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {course.thumbnail_url && (
                    <img
                      src={course.thumbnail_url}
                      alt={course.title}
                      className="w-full h-40 object-cover rounded-md mb-4"
                    />
                  )}
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <Video className="h-4 w-4 text-muted-foreground" />
                      <span>{course.total_videos} videos</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">Duration:</span>
                      <span>{formatDuration(course.total_duration)}</span>
                    </div>
                    {course.course_type === 'paid' && (
                      <>
                        <div className="flex items-center gap-2">
                          <DollarSign className="h-4 w-4 text-muted-foreground" />
                          <span>₹{course.final_price}</span>
                          {course.original_price !== course.final_price && (
                            <span className="text-muted-foreground line-through text-xs">₹{course.original_price}</span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4 text-muted-foreground" />
                          <span>View Enrollments</span>
                        </div>
                      </>
                    )}
                  </div>
                  <div className="mt-4 flex gap-2 text-xs text-muted-foreground">
                    {course.category && <Badge variant="outline">{course.category.name}</Badge>}
                    {course.exam_type && <Badge variant="outline">{course.exam_type.name}</Badge>}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
