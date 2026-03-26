import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, BookOpen, GraduationCap, Filter, SearchX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ContentFilter, FilterState } from '@/components/common/ContentFilter';
import { toast } from 'sonner';
import { getEnabledCourses, getAllCourseCategories, getAllExamTypes, checkEnrollment } from '@/db/api';
import { useAuth } from '@/contexts/AuthContext';
import type { CourseWithDetails, CourseCategory, ExamType } from '@/types/types';

export default function StudentCourses() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [courses, setCourses] = useState<CourseWithDetails[]>([]);
  const [categories, setCategories] = useState<CourseCategory[]>([]);
  const [examTypes, setExamTypes] = useState<ExamType[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    subject: 'all',
    topic: 'all',
    category: 'all',
    sort: 'newest',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [coursesData, categoriesData, examTypesData] = await Promise.all([
        getEnabledCourses(),
        getAllCourseCategories(),
        getAllExamTypes(),
      ]);

      // Check enrollment status for each course
      if (user) {
        const coursesWithEnrollment = await Promise.all(
          coursesData.map(async (course) => {
            const enrollment = await checkEnrollment(user.id, course.id);
            return { ...course, is_enrolled: !!enrollment };
          })
        );
        setCourses(coursesWithEnrollment);
      } else {
        setCourses(coursesData);
      }

      setCategories(categoriesData.filter((c) => c.is_enabled));
      setExamTypes(examTypesData.filter((e) => e.is_enabled));
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  const filteredCourses = useMemo(() => {
    let result = [...courses];

    // Search
    if (filters.search) {
      const query = filters.search.toLowerCase();
      result = result.filter(c => 
        c.title.toLowerCase().includes(query) || 
        (c.description || '').toLowerCase().includes(query)
      );
    }

    // Category
    if (filters.category !== 'all') {
      // In courses page, category is course_type (free/paid) OR actual category_id
      if (filters.category === 'free' || filters.category === 'paid') {
        result = result.filter(c => c.course_type === filters.category);
      } else {
        result = result.filter(c => c.category_id === filters.category);
      }
    }

    // Sort
    result.sort((a, b) => {
      switch (filters.sort) {
        case 'alphabetical':
          return a.title.localeCompare(b.title);
        case 'oldest':
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        case 'popular':
          return (b.total_videos || 0) - (a.total_videos || 0); // Mocking popular as total videos
        case 'newest':
        default:
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
    });

    return result;
  }, [courses, filters]);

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
            <h1 className="text-2xl xl:text-3xl font-bold text-foreground">Courses</h1>
            <p className="text-sm text-muted-foreground">Explore and enroll in courses</p>
          </div>
        </div>

        <div className="mb-8">
          <ContentFilter 
            onFilterChange={setFilters}
            categories={[
              { id: 'all', title: 'All Types' },
              { id: 'free', title: 'Free Courses' },
              { id: 'paid', title: 'Paid Courses' },
              ...categories.map(c => ({ id: c.id, title: c.name }))
            ]}
          />
        </div>

        {loading ? (
          <div className="grid gap-4 xl:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="animate-pulse">
                <div className="h-48 bg-muted" />
                <CardHeader>
                  <div className="h-6 w-3/4 bg-muted rounded" />
                  <div className="h-4 w-full bg-muted rounded" />
                </CardHeader>
              </Card>
            ))}
          </div>
        ) : filteredCourses.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-20">
              <SearchX className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-2">No courses found matching your criteria</p>
              <Button variant="outline" className="mt-4" onClick={() => setFilters({
                search: '',
                subject: 'all',
                topic: 'all',
                category: 'all',
                sort: 'newest',
              })}>Clear All Filters</Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 xl:grid-cols-3">
            {filteredCourses.map((course) => (
              <Card
                key={course.id}
                className="cursor-pointer hover:shadow-lg transition-all border-2 hover:border-primary group"
                onClick={() => navigate(`/student/courses/${course.id}`)}
              >
                {course.thumbnail_url ? (
                  <div className="relative overflow-hidden h-48">
                    <img
                      src={course.thumbnail_url}
                      alt={course.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <Badge className="absolute top-3 right-3 shadow-lg" variant={course.course_type === 'free' ? 'secondary' : 'default'}>
                      {course.course_type === 'free' ? 'FREE' : 'PAID'}
                    </Badge>
                  </div>
                ) : (
                  <div className="w-full h-48 bg-muted flex items-center justify-center relative">
                    <GraduationCap className="h-12 w-12 text-muted-foreground opacity-30" />
                    <Badge className="absolute top-3 right-3" variant={course.course_type === 'free' ? 'secondary' : 'default'}>
                      {course.course_type === 'free' ? 'FREE' : 'PAID'}
                    </Badge>
                  </div>
                )}
                <CardHeader>
                  <CardTitle className="text-lg line-clamp-1 group-hover:text-primary transition-colors">{course.title}</CardTitle>
                  <CardDescription className="line-clamp-2 min-h-[40px]">{course.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4 text-sm">
                    <div className="flex items-center justify-between font-medium">
                      <span className="text-muted-foreground flex items-center gap-1">
                        <BookOpen className="h-3 w-3" /> {course.total_videos} videos
                      </span>
                      <span className="text-muted-foreground">{formatDuration(course.total_duration)}</span>
                    </div>
                    
                    <div className="pt-4 border-t flex items-center justify-between">
                      {course.course_type === 'paid' ? (
                        <div className="flex items-center gap-2">
                          <span className="text-xl font-black text-primary">₹{course.final_price}</span>
                          {course.original_price !== course.final_price && (
                            <span className="text-xs text-muted-foreground line-through opacity-70">₹{course.original_price}</span>
                          )}
                        </div>
                      ) : (
                        <span className="text-lg font-bold text-secondary">Free Access</span>
                      )}
                      
                      {course.is_enrolled && (
                        <Badge variant="secondary" className="bg-success/10 text-success border-success/20">
                          Enrolled
                        </Badge>
                      )}
                    </div>

                    <div className="flex gap-2 flex-wrap">
                      {course.category && (
                        <Badge variant="outline" className="text-[10px] uppercase font-bold tracking-wider">
                          {course.category.name}
                        </Badge>
                      )}
                      {course.exam_type && (
                        <Badge variant="outline" className="text-[10px] uppercase font-bold tracking-wider">
                          {course.exam_type.name}
                        </Badge>
                      )}
                    </div>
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
