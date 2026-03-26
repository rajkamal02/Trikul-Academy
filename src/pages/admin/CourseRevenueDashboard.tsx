import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, DollarSign, TrendingUp, Users, BookOpen, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { supabase } from '@/db/supabase';
import type { Course, CourseOrder } from '@/types/types';
import { format, startOfMonth, endOfMonth, subMonths } from 'date-fns';

interface RevenueStats {
  totalRevenue: number;
  totalOrders: number;
  completedOrders: number;
  pendingOrders: number;
  averageOrderValue: number;
  topCourses: Array<{
    course: Course;
    revenue: number;
    orders: number;
  }>;
}

export default function CourseRevenueDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<RevenueStats>({
    totalRevenue: 0,
    totalOrders: 0,
    completedOrders: 0,
    pendingOrders: 0,
    averageOrderValue: 0,
    topCourses: []
  });
  const [orders, setOrders] = useState<CourseOrder[]>([]);
  const [selectedPeriod, setSelectedPeriod] = useState<string>('all');

  useEffect(() => {
    loadData();
  }, [selectedPeriod]);

  const loadData = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('course_orders')
        .select(`
          *,
          courses (
            id,
            title,
            thumbnail_url
          )
        `)
        .order('created_at', { ascending: false });

      // Apply date filter
      if (selectedPeriod !== 'all') {
        const now = new Date();
        let startDate: Date;

        switch (selectedPeriod) {
          case 'today':
            startDate = new Date(now.setHours(0, 0, 0, 0));
            break;
          case 'week':
            startDate = new Date(now.setDate(now.getDate() - 7));
            break;
          case 'month':
            startDate = startOfMonth(now);
            break;
          case 'last_month':
            startDate = startOfMonth(subMonths(now, 1));
            const endDate = endOfMonth(subMonths(now, 1));
            query = query.gte('created_at', startDate.toISOString()).lte('created_at', endDate.toISOString());
            break;
          case 'year':
            startDate = new Date(now.getFullYear(), 0, 1);
            break;
          default:
            startDate = new Date(0);
        }

        if (selectedPeriod !== 'last_month') {
          query = query.gte('created_at', startDate.toISOString());
        }
      }

      const { data: ordersData, error } = await query;

      if (error) throw error;

      const orders = (ordersData || []) as any[];
      setOrders(orders);

      // Calculate stats
      const completedOrders = orders.filter((o: any) => o.status === 'completed');
      const pendingOrders = orders.filter((o: any) => o.status === 'pending');
      const totalRevenue = completedOrders.reduce((sum: number, o: any) => sum + (o.final_amount || 0), 0);
      const averageOrderValue = completedOrders.length > 0 ? totalRevenue / completedOrders.length : 0;

      // Calculate top courses
      const courseRevenue = new Map<string, { course: Course; revenue: number; orders: number }>();
      for (const order of completedOrders) {
        if (order.courses && order.course_id) {
          const existing = courseRevenue.get(order.course_id);
          if (existing) {
            existing.revenue += order.final_amount || 0;
            existing.orders += 1;
          } else {
            courseRevenue.set(order.course_id, {
              course: order.courses as Course,
              revenue: order.final_amount || 0,
              orders: 1
            });
          }
        }
      }

      const topCourses = Array.from(courseRevenue.values())
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 5);

      setStats({
        totalRevenue,
        totalOrders: ordersData?.length || 0,
        completedOrders: completedOrders.length,
        pendingOrders: pendingOrders.length,
        averageOrderValue,
        topCourses
      });
    } catch (error: any) {
      toast.error('Failed to load revenue data: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const exportToCSV = () => {
    const headers = ['Order ID', 'Course', 'Customer Name', 'Customer Email', 'Amount', 'Status', 'Date'];
    const rows = orders.map((o: any) => [
      o.id.substring(0, 8),
      o.courses?.title || 'N/A',
      o.customer_name || 'N/A',
      o.customer_email || 'N/A',
      o.final_amount || 0,
      o.status,
      format(new Date(o.created_at || ''), 'dd/MM/yyyy HH:mm')
    ]);

    const csv = [headers, ...rows].map((row) => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `course_revenue_${format(new Date(), 'yyyyMMdd')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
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
            <h1 className="text-2xl xl:text-3xl font-bold">Course Revenue Dashboard</h1>
            <p className="text-sm text-muted-foreground">Track course sales and revenue</p>
          </div>
          <div className="flex gap-2">
            <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Time</SelectItem>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="week">Last 7 Days</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
                <SelectItem value="last_month">Last Month</SelectItem>
                <SelectItem value="year">This Year</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={exportToCSV} variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 xl:grid-cols-5">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <DollarSign className="h-4 w-4" />
                Total Revenue
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">₹{stats.totalRevenue.toFixed(2)}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <BookOpen className="h-4 w-4" />
                Total Orders
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalOrders}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Completed
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{stats.completedOrders}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Users className="h-4 w-4" />
                Pending
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{stats.pendingOrders}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Avg Order Value</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">₹{stats.averageOrderValue.toFixed(2)}</div>
            </CardContent>
          </Card>
        </div>

        {/* Top Courses */}
        <Card>
          <CardHeader>
            <CardTitle>Top Performing Courses</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8 text-muted-foreground">Loading...</div>
            ) : stats.topCourses.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <BookOpen className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No course sales yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {stats.topCourses.map((item, index) => (
                  <div key={item.course.id} className="flex items-center gap-4 p-4 rounded-lg border">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                      {index + 1}
                    </div>
                    {item.course.thumbnail_url && (
                      <img
                        src={item.course.thumbnail_url}
                        alt={item.course.title}
                        className="h-16 w-24 rounded object-cover"
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium truncate">{item.course.title}</h4>
                      <p className="text-sm text-muted-foreground">{item.orders} orders</p>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-green-600">₹{item.revenue.toFixed(2)}</div>
                      <div className="text-xs text-muted-foreground">Revenue</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Orders */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8 text-muted-foreground">Loading...</div>
            ) : orders.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <DollarSign className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No orders found</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2 font-medium">Order ID</th>
                      <th className="text-left p-2 font-medium">Course</th>
                      <th className="text-left p-2 font-medium">Customer</th>
                      <th className="text-left p-2 font-medium">Amount</th>
                      <th className="text-left p-2 font-medium">Status</th>
                      <th className="text-left p-2 font-medium">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.slice(0, 20).map((order: any) => (
                      <tr key={order.id} className="border-b hover:bg-muted/50">
                        <td className="p-2 font-mono text-sm">{order.id.substring(0, 8)}...</td>
                        <td className="p-2">
                          <div className="font-medium">{order.courses?.title || 'N/A'}</div>
                        </td>
                        <td className="p-2">
                          <div>{order.customer_name || 'N/A'}</div>
                          <div className="text-xs text-muted-foreground">{order.customer_email}</div>
                        </td>
                        <td className="p-2 font-medium">₹{order.final_amount || 0}</td>
                        <td className="p-2">
                          <span
                            className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                              order.status === 'completed'
                                ? 'bg-green-100 text-green-800'
                                : order.status === 'pending'
                                  ? 'bg-yellow-100 text-yellow-800'
                                  : order.status === 'cancelled'
                                    ? 'bg-gray-100 text-gray-800'
                                    : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {order.status}
                          </span>
                        </td>
                        <td className="p-2 text-sm">
                          {order.created_at ? format(new Date(order.created_at), 'dd/MM/yyyy HH:mm') : 'N/A'}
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
