import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { AdminLayout } from '@/components/layouts/AdminLayout';
import { StudentLayout } from '@/components/layouts/StudentLayout';

import { 
  Users, 
  Calendar, 
  Clock, 
  CreditCard, 
  Plus, 
  Search, 
  Download,
  Filter,
  CheckCircle2,
  XCircle,
  AlertCircle,
  BarChart3,
  TrendingUp,
  FileText,
  RefreshCw,
  ArrowLeft
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  getAllHREmployees, 
  getHRSalaryRecords, 
  getAllHRLeaves,
  getHREmployeeByProfileId,
  getHRPerformance
} from '@/db/api';
import type { HREmployee, HRSalaryRecord, HRLeave, HRPerformance } from '@/types/types';
import { format } from 'date-fns';
import EmployeeManagement from './EmployeeManagement';
import AttendanceSystem from './AttendanceSystem';
import LeaveManagement from './LeaveManagement';
import { SalaryManagement } from './SalaryManagement';
import Reports from './Reports';

export default function HRDashboard() {
  const { profile } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [employees, setEmployees] = useState<HREmployee[]>([]);
  const [salaryRecords, setSalaryRecords] = useState<HRSalaryRecord[]>([]);
  const [pendingLeaves, setPendingLeaves] = useState<HRLeave[]>([]);
  const [performances, setPerformances] = useState<HRPerformance[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentEmployee, setCurrentEmployee] = useState<HREmployee | null>(null);

  const isAdmin = profile?.role === 'admin';
  const currentMonth = new Date().getMonth() + 1;
  const currentYear = new Date().getFullYear();

  useEffect(() => {
    loadData();
  }, [profile]);

  const loadData = async () => {
    setLoading(true);
    try {
      if (isAdmin) {
        const [empData, salaryData, leaveData, perfData] = await Promise.all([
          getAllHREmployees(),
          getHRSalaryRecords(currentMonth, currentYear),
          getAllHRLeaves(),
          getHRPerformance(currentMonth, currentYear)
        ]);
        setEmployees(empData);
        setSalaryRecords(salaryData);
        setPendingLeaves(leaveData.filter(l => l.status === 'pending'));
        setPerformances(perfData);
      } else if (profile?.id) {
        const emp = await getHREmployeeByProfileId(profile.id);
        setCurrentEmployee(emp);
      }
    } catch (error) {
      console.error('Error loading HR data:', error);
    } finally {
      setLoading(false);
    }
  };

  const Layout = isAdmin || profile?.role === 'co-admin' ? AdminLayout : StudentLayout;

  if (loading) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center h-96 gap-4">
          <RefreshCw className="h-10 w-10 animate-spin text-primary" />
          <p className="text-muted-foreground animate-pulse font-medium">Initializing Enterprise Payroll System...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-4">
            <Button variant="outline" size="icon" onClick={() => navigate(-1)} className="shrink-0">
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Enterprise HR & Payroll</h1>
              <p className="text-muted-foreground">Comprehensive human resource management and automated payroll engine.</p>
            </div>
          </div>
        </div>

      {isAdmin ? (
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid grid-cols-2 md:grid-cols-6 w-full h-auto p-1 bg-muted/50">
            <TabsTrigger value="overview" className="py-2">Dashboard</TabsTrigger>
            <TabsTrigger value="employees" className="py-2">Staff</TabsTrigger>
            <TabsTrigger value="attendance" className="py-2">Attendance</TabsTrigger>
            <TabsTrigger value="leaves" className="py-2 relative">
              Leaves
              {pendingLeaves.length > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px] text-white font-bold">
                  {pendingLeaves.length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="salary" className="py-2">Payroll</TabsTrigger>
            <TabsTrigger value="reports" className="py-2">Intelligence</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="border-l-4 border-l-blue-500">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Total Workforce</CardTitle>
                  <Users className="h-4 w-4 text-blue-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{employees.length}</div>
                  <p className="text-[10px] text-muted-foreground font-medium">Registered Active Employees</p>
                </CardContent>
              </Card>
              
              <Card className="border-l-4 border-l-amber-500">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Action Required</CardTitle>
                  <Clock className="h-4 w-4 text-amber-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-amber-600">{pendingLeaves.length}</div>
                  <p className="text-[10px] text-muted-foreground font-medium">Pending Leave Approvals</p>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-l-emerald-500">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Monthly Payout</CardTitle>
                  <CreditCard className="h-4 w-4 text-emerald-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-emerald-600">
                    ₹{salaryRecords.reduce((sum, r) => sum + r.net_salary, 0).toLocaleString()}
                  </div>
                  <p className="text-[10px] text-muted-foreground font-medium">Generated for {format(new Date(), 'MMM yyyy')}</p>
                </CardContent>
              </Card>

              <Card className="border-l-4 border-l-purple-500">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Avg Performance</CardTitle>
                  <TrendingUp className="h-4 w-4 text-purple-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">
                    {performances.length > 0 
                      ? (performances.reduce((acc, curr) => acc + curr.performance_score, 0) / performances.length).toFixed(1) 
                      : 'N/A'
                    }
                  </div>
                  <p className="text-[10px] text-muted-foreground font-medium">Team Efficiency Index</p>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Clock className="h-5 w-5 text-amber-500" />
                    Pending Leave Requests
                  </CardTitle>
                  <CardDescription>Awaiting administrative approval</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {pendingLeaves.length === 0 ? (
                      <div className="text-center py-10 bg-muted/20 rounded-lg border-2 border-dashed">
                        <CheckCircle2 className="mx-auto h-8 w-8 text-muted-foreground opacity-30 mb-2" />
                        <p className="text-sm font-medium text-muted-foreground">All clear! No pending leaves.</p>
                      </div>
                    ) : (
                      pendingLeaves.slice(0, 5).map(leave => (
                        <div key={leave.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/30 transition-colors">
                          <div className="flex items-center gap-3">
                             <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs uppercase">
                               {leave.employee_name?.[0]}
                             </div>
                             <div>
                               <p className="font-semibold text-sm">{leave.employee_name}</p>
                               <p className="text-[10px] text-muted-foreground uppercase">
                                 {format(new Date(leave.start_date), 'dd MMM')} - {format(new Date(leave.end_date), 'dd MMM')} • {leave.leave_type}
                               </p>
                             </div>
                          </div>
                          <Button variant="ghost" size="sm" className="h-7 text-[10px] font-bold uppercase" onClick={() => setActiveTab('leaves')}>Process</Button>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-indigo-500" />
                    System Quick Launch
                  </CardTitle>
                  <CardDescription>Instant access to payroll modules</CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-3">
                  <Button variant="outline" className="h-24 flex flex-col gap-2 hover:bg-indigo-50 border-dashed hover:border-solid hover:border-indigo-200" onClick={() => setActiveTab('attendance')}>
                    <Calendar className="h-6 w-6 text-indigo-500" />
                    <span className="text-xs font-bold uppercase">Attendance</span>
                  </Button>
                  <Button variant="outline" className="h-24 flex flex-col gap-2 hover:bg-emerald-50 border-dashed hover:border-solid hover:border-emerald-200" onClick={() => setActiveTab('salary')}>
                    <CreditCard className="h-6 w-6 text-emerald-500" />
                    <span className="text-xs font-bold uppercase">Run Payroll</span>
                  </Button>
                  <Button variant="outline" className="h-24 flex flex-col gap-2 hover:bg-blue-50 border-dashed hover:border-solid hover:border-blue-200" onClick={() => setActiveTab('employees')}>
                    <Users className="h-6 w-6 text-blue-500" />
                    <span className="text-xs font-bold uppercase">Manage Staff</span>
                  </Button>
                  <Button variant="outline" className="h-24 flex flex-col gap-2 hover:bg-purple-50 border-dashed hover:border-solid hover:border-purple-200" onClick={() => setActiveTab('reports')}>
                    <FileText className="h-6 w-6 text-purple-500" />
                    <span className="text-xs font-bold uppercase">Export Intel</span>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="employees">
            <EmployeeManagement employees={employees} onUpdate={loadData} />
          </TabsContent>

          <TabsContent value="attendance">
            <AttendanceSystem employees={employees} />
          </TabsContent>

          <TabsContent value="leaves">
            <LeaveManagement isAdmin={true} onUpdate={loadData} />
          </TabsContent>

          <TabsContent value="salary">
            <SalaryManagement />
          </TabsContent>

          <TabsContent value="reports">
            <Reports />
          </TabsContent>
        </Tabs>
      ) : (
        <div className="space-y-6">
          {currentEmployee ? (
            <Tabs defaultValue="my-overview" className="space-y-4">
              <TabsList className="bg-muted/50 p-1">
                <TabsTrigger value="my-overview">Pay Slips</TabsTrigger>
                <TabsTrigger value="my-leaves">Leave Center</TabsTrigger>
                <TabsTrigger value="my-attendance">Attendance Log</TabsTrigger>
              </TabsList>
              <TabsContent value="my-overview">
                <SalaryManagement employeeId={currentEmployee.id} />
              </TabsContent>
              <TabsContent value="my-leaves">
                <LeaveManagement isAdmin={false} employeeId={currentEmployee.id} />
              </TabsContent>
              <TabsContent value="my-attendance">
                <AttendanceSystem employees={[currentEmployee]} />
              </TabsContent>
            </Tabs>
          ) : (
            <Card className="bg-muted/30 border-dashed border-2">
              <CardContent className="flex flex-col items-center justify-center h-80 text-center">
                <div className="h-16 w-16 bg-muted rounded-full flex items-center justify-center mb-4">
                  <Users className="h-8 w-8 text-muted-foreground opacity-50" />
                </div>
                <p className="text-xl font-bold">Awaiting HR Registration</p>
                <p className="text-muted-foreground max-w-sm">You haven't been added to the enterprise payroll system yet. Please contact the administration to complete your onboarding.</p>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
    </Layout>
  );
}
