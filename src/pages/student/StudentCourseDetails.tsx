import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Play, Clock, BookOpen, CheckCircle, ShoppingCart, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { getCourseById, checkEnrollment, createFreeEnrollment, getCourseVideos } from '@/db/api';
import { supabase } from '@/db/supabase';
import { useAuth } from '@/contexts/AuthContext';
import BiodataForm from '@/components/courses/BiodataForm';
import type { CourseWithDetails, CourseVideo, StudentBiodata } from '@/types/types';

export default function StudentCourseDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [course, setCourse] = useState<CourseWithDetails | null>(null);
  const [videos, setVideos] = useState<CourseVideo[]>([]);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [biodataDialogOpen, setBiodataDialogOpen] = useState(false);
  const [videoSearch, setVideoSearch] = useState('');

  const filteredVideos = useMemo(() => {
    if (!videoSearch) return videos;
    const q = videoSearch.toLowerCase();
    return videos.filter(v => v.title.toLowerCase().includes(q) || v.description?.toLowerCase().includes(q));
  }, [videos, videoSearch]);

  useEffect(() => {
    if (id) {
      loadCourseDetails();
    }
  }, [id]);

  const loadCourseDetails = async () => {
    if (!id) return;

    try {
      setLoading(true);
      const [courseData, videosData] = await Promise.all([
        getCourseById(id),
        getCourseVideos(id),
      ]);

      if (!courseData) {
        toast.error('Course not found');
        navigate('/student/courses');
        return;
      }

      setCourse(courseData);
      setVideos(videosData);

      // Check enrollment status
      if (user) {
        const enrollment = await checkEnrollment(user.id, id);
        setIsEnrolled(!!enrollment);
      }
    } catch (error) {
      console.error('Error loading course details:', error);
      toast.error('Failed to load course details');
    } finally {
      setLoading(false);
    }
  };

  const handleEnrollClick = () => {
    if (!user) {
      toast.error('Please login to enroll');
      navigate('/login');
      return;
    }
    setBiodataDialogOpen(true);
  };

  const handleBiodataSuccess = async (biodata: StudentBiodata) => {
    setBiodataDialogOpen(false);

    if (!course || !user) return;

    if (course.course_type === 'free') {
      // Free enrollment
      try {
        setEnrolling(true);
        await createFreeEnrollment(user.id, course.id);
        toast.success('Enrolled successfully!');
        setIsEnrolled(true);
        navigate(`/student/courses/${course.id}/learn`);
      } catch (error) {
        console.error('Error enrolling:', error);
        toast.error('Failed to enroll');
      } finally {
        setEnrolling(false);
      }
    } else {
      // Paid course - initiate payment
      handlePayment(biodata);
    }
  };

  const handlePayment = async (biodata: StudentBiodata) => {
    if (!course || !user) return;

    try {
      setEnrolling(true);
      const { data, error } = await supabase.functions.invoke('create_course_checkout', {
        body: {
          courseId: course.id,
          biodataId: biodata.id,
          currency: 'inr',
        },
      });

      if (error) throw error;

      if (data?.data?.url) {
        // Open Stripe checkout in new tab
        window.open(data.data.url, '_blank');
        toast.success('Redirecting to payment...');
      } else {
        throw new Error('No checkout URL received');
      }
    } catch (error) {
      console.error('Error creating checkout:', error);
      toast.error('Failed to initiate payment');
    } finally {
      setEnrolling(false);
    }
  };

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background p-4 xl:p-8">
        <div className="mx-auto max-w-5xl">
          <div className="animate-pulse space-y-4">
            <div className="h-8 w-48 bg-muted rounded" />
            <div className="h-64 bg-muted rounded" />
            <div className="h-32 bg-muted rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (!course) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background p-4 xl:p-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/student/courses')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl xl:text-3xl font-bold text-foreground">{course.title}</h1>
            <div className="flex items-center gap-2 mt-1">
              {course.category && <Badge variant="outline">{course.category.name}</Badge>}
              {course.exam_type && <Badge variant="outline">{course.exam_type.name}</Badge>}
              <Badge variant={course.course_type === 'free' ? 'secondary' : 'default'}>
                {course.course_type === 'free' ? 'FREE' : 'PAID'}
              </Badge>
            </div>
          </div>
        </div>

        <div className="grid gap-6 xl:grid-cols-3">
          <div className="xl:col-span-2 space-y-6">
            {course.thumbnail_url && (
              <img
                src={course.thumbnail_url}
                alt={course.title}
                className="w-full h-64 xl:h-96 object-cover rounded-lg"
              />
            )}

            <Card>
              <CardHeader>
                <CardTitle>About This Course</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">{course.description}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <div>
                  <CardTitle>Course Content</CardTitle>
                  <CardDescription>{videos.length} videos • {formatDuration(course.total_duration)}</CardDescription>
                </div>
                <div className="relative w-48">
                  <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground" />
                  <Input 
                    placeholder="Search lectures..." 
                    className="h-8 pl-7 text-xs"
                    value={videoSearch}
                    onChange={(e) => setVideoSearch(e.target.value)}
                  />
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {filteredVideos.length === 0 ? (
                    <div className="py-12 text-center">
                      <p className="text-sm text-muted-foreground">No lectures found matching "{videoSearch}"</p>
                    </div>
                  ) : (
                    filteredVideos.map((video, index) => (
                      <div key={video.id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted group border border-transparent hover:border-border transition-all">
                        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary text-sm font-black shadow-inner">
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <p className="font-bold group-hover:text-primary transition-colors">{video.title}</p>
                          {video.description && (
                            <p className="text-xs text-muted-foreground line-clamp-1">{video.description}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground bg-muted px-2 py-1 rounded">
                          <Clock className="h-3 w-3" />
                          {formatDuration(video.duration)}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="xl:col-span-1">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle>Course Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Videos</span>
                  <span className="font-medium">{course.total_videos}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Duration</span>
                  <span className="font-medium">{formatDuration(course.total_duration)}</span>
                </div>
                {course.course_type === 'paid' && (
                  <>
                    <Separator />
                    <div className="space-y-2">
                      {course.original_price !== course.final_price && (
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground line-through">₹{course.original_price}</span>
                          <Badge variant="secondary">
                            {course.discount_type === 'percentage'
                              ? `${course.discount_value}% OFF`
                              : `₹${course.discount_value} OFF`}
                          </Badge>
                        </div>
                      )}
                      <div className="flex items-center justify-between">
                        <span className="text-lg font-bold">Price</span>
                        <span className="text-2xl font-bold text-primary">₹{course.final_price}</span>
                      </div>
                    </div>
                  </>
                )}
                <Separator />
                {isEnrolled ? (
                  <Button className="w-full" onClick={() => navigate(`/student/courses/${course.id}/learn`)}>
                    <Play className="mr-2 h-4 w-4" />
                    Continue Learning
                  </Button>
                ) : (
                  <Button
                    className="w-full"
                    onClick={handleEnrollClick}
                    disabled={enrolling}
                  >
                    {enrolling ? (
                      'Processing...'
                    ) : course.course_type === 'free' ? (
                      <>
                        <CheckCircle className="mr-2 h-4 w-4" />
                        Enroll Now
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="mr-2 h-4 w-4" />
                        Buy Now
                      </>
                    )}
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        <BiodataForm
          courseId={course.id}
          open={biodataDialogOpen}
          onOpenChange={setBiodataDialogOpen}
          onSuccess={handleBiodataSuccess}
        />
      </div>
    </div>
  );
}
