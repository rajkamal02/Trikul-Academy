import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { 
  getHRAttendance, 
  markHRAttendance, 
  autoMarkAttendanceForLiveClasses 
} from '@/db/api';
import type { HREmployee, HRAttendance, AttendanceStatus } from '@/types/types';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay } from 'date-fns';
import { Check, X, Clock, AlertCircle, RefreshCw, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';

interface AttendanceSystemProps {
  employees: HREmployee[];
}

export default function AttendanceSystem({ employees }: AttendanceSystemProps) {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [attendance, setAttendance] = useState<HRAttendance[]>([]);
  const [loading, setLoading] = useState(false);
  const [autoMarking, setAutoMarking] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchAttendance();
  }, [selectedDate]);

  const fetchAttendance = async () => {
    setLoading(true);
    const month = selectedDate.getMonth() + 1;
    const year = selectedDate.getFullYear();
    const data = await getHRAttendance(month, year);
    setAttendance(data);
    setLoading(false);
  };

  const handleMarkAttendance = async (employeeId: string, status: AttendanceStatus) => {
    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    const existing = attendance.find(a => a.employee_id === employeeId && a.attendance_date === dateStr);
    
    const success = await markHRAttendance({
      employee_id: employeeId,
      attendance_date: dateStr,
      status,
      check_in_time: status === 'present' ? '09:00:00' : null,
      total_hours: status === 'present' ? 8 : (status === 'half_day' ? 4 : 0),
      is_late: false,
      late_minutes: 0,
      auto_marked: false
    });

    if (success) {
      toast({ title: 'Attendance Updated', description: `Marked as ${status}` });
      fetchAttendance();
    }
  };

  const handleAutoMark = async () => {
    setAutoMarking(true);
    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    const count = await autoMarkAttendanceForLiveClasses(dateStr);
    
    toast({ 
      title: 'Auto-Mark Complete', 
      description: `Successfully marked attendance for ${count} teachers based on live classes.` 
    });
    
    fetchAttendance();
    setAutoMarking(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <Card className="lg:col-span-1">
        <CardHeader>
          <CardTitle>Calendar</CardTitle>
          <CardDescription>Select a date to mark attendance</CardDescription>
        </CardHeader>
        <CardContent>
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={(date) => date && setSelectedDate(date)}
            className="rounded-md border mx-auto"
          />
          <div className="mt-6 space-y-2">
            <Button 
              className="w-full bg-indigo-600 hover:bg-indigo-700" 
              onClick={handleAutoMark}
              disabled={autoMarking}
            >
              {autoMarking ? <RefreshCw className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
              Sync with Live Classes
            </Button>
            <p className="text-[10px] text-muted-foreground text-center italic">
              Automatically marks teachers present if they had a scheduled live class.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Daily Attendance: {format(selectedDate, 'dd MMM yyyy')}</CardTitle>
              <CardDescription>Mark presence, absence or leave for staff</CardDescription>
            </div>
            {loading && <RefreshCw className="h-4 w-4 animate-spin text-primary" />}
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {employees.map((emp) => {
              const record = attendance.find(a => 
                a.employee_id === emp.id && 
                a.attendance_date === format(selectedDate, 'yyyy-MM-dd')
              );

              return (
                <div key={emp.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/30 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                      {emp.username?.[0].toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium text-sm">{emp.username}</p>
                      <p className="text-[10px] text-muted-foreground uppercase">{emp.designation || 'Staff'}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {record?.auto_marked && (
                      <Badge variant="outline" className="text-[10px] text-indigo-600 border-indigo-200 bg-indigo-50">
                        Auto
                      </Badge>
                    )}
                    
                    <Select 
                      value={record?.status || 'absent'} 
                      onValueChange={(val) => handleMarkAttendance(emp.id, val as AttendanceStatus)}
                    >
                      <SelectTrigger className="w-[120px] h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="present">Present</SelectItem>
                        <SelectItem value="absent">Absent</SelectItem>
                        <SelectItem value="half_day">Half Day</SelectItem>
                        <SelectItem value="leave">On Leave</SelectItem>
                      </SelectContent>
                    </Select>

                    <div className={`h-8 w-8 rounded-full flex items-center justify-center ${
                      record?.status === 'present' ? 'bg-green-100 text-green-600' : 
                      record?.status === 'absent' ? 'bg-red-100 text-red-600' : 
                      'bg-amber-100 text-amber-600'
                    }`}>
                      {record?.status === 'present' ? <Check className="h-4 w-4" /> : 
                       record?.status === 'absent' ? <X className="h-4 w-4" /> : 
                       <Clock className="h-4 w-4" />}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
