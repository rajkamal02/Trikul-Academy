import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Users, Search, Filter, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { supabase } from '@/db/supabase';
import type { Course, CourseEnrollment } from '@/types/types';
import { format } from 'date-fns';

interface EnrollmentWithDetails extends CourseEnrollment {
  courses?: Course;
  student_email?: string;
  student_biodata?: {
    full_name: string;
    mobile_number: string;
    state: string;
  };
}

export default function CourseEnrollmentTracking() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [enrollments, setEnrollments] = useState<EnrollmentWithDetails[]>([]);
  const [filteredEnrollments, setFilteredEnrollments] = useState<EnrollmentWithDetails[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourse, setSelectedCourse] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterEnrollments();
  }, [enrollments, searchQuery, selectedCourse, selectedType, selectedStatus]);

  const loadData = async () => {
    setLoading(true);
    try {
      // Load courses
      const { data: coursesData } = await supabase
        .from('courses')
        .select('*')
        .order('title');

      if (coursesData) setCourses(coursesData);

      // Load enrollments with course and user details
      const { data: enrollmentsData, error } = await supabase
        .from('course_enrollments')
        .select(`
          *,
          courses (
            id,
            title,
            course_type,
            thumbnail_url
          )
        `)
        .order('enrolled_at', { ascending: false });

      if (error) throw error;

      // Fetch student biodata and email for each enrollment
      const enrichedEnrollments = await Promise.all(
        (enrollmentsData || []).map(async (enrollment: any) => {
          const { data: userData } = await supabase.auth.admin.getUserById(enrollment.user_id);
          const { data: biodataData } = await supabase
            .from('student_biodata')
            .select('full_name, mobile_number, state')
            .eq('user_id', enrollment.user_id)
            .eq('course_id', enrollment.course_id)
            .single();

          return {
            ...enrollment,
            student_email: userData?.user?.email || 'N/A',
            student_biodata: biodataData || undefined
          } as EnrollmentWithDetails;
        })
      );

      setEnrollments(enrichedEnrollments);
    } catch (error: any) {
      toast.error('Failed to load enrollments: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const filterEnrollments = () => {
    let filtered = [...enrollments];

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (e) =>
          e.student_email?.toLowerCase().includes(query) ||
          e.student_biodata?.full_name?.toLowerCase().includes(query) ||
          e.student_biodata?.mobile_number?.includes(query) ||
          e.courses?.title?.toLowerCase().includes(query)
      );
    }

    // Filter by course
    if (selectedCourse !== 'all') {
      filtered = filtered.filter((e) => e.course_id === selectedCourse);
    }

    // Filter by enrollment type
    if (selectedType !== 'all') {
      filtered = filtered.filter((e) => e.enrollment_type === selectedType);
    }

    // Filter by payment status
    if (selectedStatus !== 'all') {
      filtered = filtered.filter((e) => e.payment_status === selectedStatus);
    }

    setFilteredEnrollments(filtered);
  };

  const exportToCSV = () => {
    const headers = ['Student Name', 'Email', 'Mobile', 'State', 'Course', 'Type', 'Amount Paid', 'Payment Status', 'Enrolled At'];
    const rows = filteredEnrollments.map((e) => [
      e.student_biodata?.full_name || 'N/A',
      e.student_email || 'N/A',
      e.student_biodata?.mobile_number || 'N/A',
      e.student_biodata?.state || 'N/A',
      e.courses?.title || 'N/A',
      e.enrollment_type,
      e.amount_paid || 0,
      e.payment_status || 'N/A',
      format(new Date(e.enrolled_at || ''), 'dd/MM/yyyy HH:mm')
    ]);

    const csv = [headers, ...rows].map((row) => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `course_enrollments_${format(new Date(), 'yyyyMMdd')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const stats = {
    total: enrollments.length,
    free: enrollments.filter((e) => e.enrollment_type === 'free').length,
    paid: enrollments.filter((e) => e.enrollment_type === 'paid').length,
    active: enrollments.filter((e) => e.is_active).length,
    totalRevenue: enrollments
      .filter((e) => e.payment_status === 'completed')
      .reduce((sum, e) => sum + (e.amount_paid || 0), 0)
  };

  return (
    <div className="min-h-screen bg-background p-4 xl:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/admin/courses')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-2xl xl:text-3xl font-bold">Course Enrollment Tracking</h1>
            <p className="text-sm text-muted-foreground">Monitor student enrollments and payments</p>
          </div>
          <Button onClick={exportToCSV} variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 xl:grid-cols-5">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Enrollments</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Free Enrollments</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.free}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Paid Enrollments</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{stats.paid}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Active Students</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">{stats.active}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Revenue</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">₹{stats.totalRevenue.toFixed(2)}</div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="grid gap-4 xl:grid-cols-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name, email, mobile..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>

              <Select value={selectedCourse} onValueChange={setSelectedCourse}>
                <SelectTrigger>
                  <SelectValue placeholder="All Courses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Courses</SelectItem>
                  {courses.map((course) => (
                    <SelectItem key={course.id} value={course.id}>
                      {course.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={selectedType} onValueChange={setSelectedType}>
                <SelectTrigger>
                  <SelectValue placeholder="All Types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="free">Free</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                </SelectContent>
              </Select>

              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger>
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Enrollments Table */}
        <Card>
          <CardHeader>
            <CardTitle>Enrollments ({filteredEnrollments.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8 text-muted-foreground">Loading...</div>
            ) : filteredEnrollments.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Users className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No enrollments found</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2 font-medium">Student</th>
                      <th className="text-left p-2 font-medium">Course</th>
                      <th className="text-left p-2 font-medium">Type</th>
                      <th className="text-left p-2 font-medium">Amount</th>
                      <th className="text-left p-2 font-medium">Status</th>
                      <th className="text-left p-2 font-medium">Enrolled At</th>
                      <th className="text-left p-2 font-medium">Active</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredEnrollments.map((enrollment) => (
                      <tr key={enrollment.id} className="border-b hover:bg-muted/50">
                        <td className="p-2">
                          <div>
                            <div className="font-medium">{enrollment.student_biodata?.full_name || 'N/A'}</div>
                            <div className="text-sm text-muted-foreground">{enrollment.student_email}</div>
                            <div className="text-xs text-muted-foreground">{enrollment.student_biodata?.mobile_number}</div>
                          </div>
                        </td>
                        <td className="p-2">
                          <div className="font-medium">{enrollment.courses?.title || 'N/A'}</div>
                        </td>
                        <td className="p-2">
                          <Badge variant={enrollment.enrollment_type === 'free' ? 'secondary' : 'default'}>
                            {enrollment.enrollment_type}
                          </Badge>
                        </td>
                        <td className="p-2">₹{enrollment.amount_paid || 0}</td>
                        <td className="p-2">
                          {enrollment.payment_status && (
                            <Badge
                              variant={
                                enrollment.payment_status === 'completed'
                                  ? 'default'
                                  : enrollment.payment_status === 'pending'
                                    ? 'secondary'
                                    : 'destructive'
                              }
                            >
                              {enrollment.payment_status}
                            </Badge>
                          )}
                        </td>
                        <td className="p-2 text-sm">
                          {enrollment.enrolled_at ? format(new Date(enrollment.enrolled_at), 'dd/MM/yyyy HH:mm') : 'N/A'}
                        </td>
                        <td className="p-2">
                          <Badge variant={enrollment.is_active ? 'default' : 'secondary'}>
                            {enrollment.is_active ? 'Yes' : 'No'}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
