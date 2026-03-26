import { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Calendar,
  ChevronLeft,
  ChevronRight,
  Info
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { 
  getHRAttendance, 
  markHRAttendance 
} from '@/db/api';
import type { HREmployee, HRAttendance, AttendanceStatus } from '@/types/types';
import { useToast } from '@/hooks/use-toast';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay } from 'date-fns';

interface AttendanceManagementProps {
  employees: HREmployee[];
  employeeId?: string; // For self view
}

export default function AttendanceManagement({ employees, employeeId }: AttendanceManagementProps) {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [attendanceData, setAttendanceData] = useState<Record<string, HRAttendance[]>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadAttendance();
  }, [selectedMonth, selectedYear]);

  const loadAttendance = async () => {
    setLoading(true);
    try {
      const records = await getHRAttendance(selectedMonth + 1, selectedYear);
      const data: Record<string, HRAttendance[]> = {};
      
      employees.forEach(emp => {
        data[emp.id] = records.filter(r => r.employee_id === emp.id);
      });
      
      setAttendanceData(data);
    } catch (error) {
      console.error('Error loading attendance:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAttendance = async (empId: string, status: AttendanceStatus) => {
    try {
      const success = await markHRAttendance({
        employee_id: empId,
        attendance_date: format(selectedDate, 'yyyy-MM-dd'),
        status: status,
        total_hours: 0,
        is_late: false,
        late_minutes: 0,
        auto_marked: false
      });
      if (success) {
        toast({ title: 'Success', description: `Attendance marked as ${status}` });
        loadAttendance();
      }
    } catch (error) {
      console.error('Error marking attendance:', error);
    }
  };

  const daysInMonth = eachDayOfInterval({
    start: startOfMonth(new Date(selectedYear, selectedMonth - 1)),
    end: endOfMonth(new Date(selectedYear, selectedMonth - 1))
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'present': return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case 'absent': return <XCircle className="h-4 w-4 text-destructive" />;
      case 'half_day': return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'leave': return <Info className="h-4 w-4 text-blue-500" />;
      default: return null;
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Attendance Tracking</CardTitle>
            <CardDescription>Monitor and mark employee attendance</CardDescription>
          </div>
          <div className="flex items-center gap-4">
            <Select value={selectedMonth.toString()} onValueChange={(val) => setSelectedMonth(parseInt(val))}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Month" />
              </SelectTrigger>
              <SelectContent>
                {Array.from({ length: 12 }, (_, i) => (
                  <SelectItem key={i + 1} value={(i + 1).toString()}>
                    {format(new Date(2024, i, 1), 'MMMM')}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={selectedYear.toString()} onValueChange={(val) => setSelectedYear(parseInt(val))}>
              <SelectTrigger className="w-24">
                <SelectValue placeholder="Year" />
              </SelectTrigger>
              <SelectContent>
                {[2023, 2024, 2025, 2026].map(y => (
                  <SelectItem key={y} value={y.toString()}>{y}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {!employeeId && (
            <div className="flex items-center gap-4 mb-8 p-4 bg-muted/50 rounded-lg">
              <div className="space-y-2">
                <Label>Date to Mark</Label>
                <Input 
                  type="date" 
                  value={selectedDate} 
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-48"
                />
              </div>
              <div className="pt-8">
                <p className="text-xs text-muted-foreground italic">Select a date and click status buttons below each employee.</p>
              </div>
            </div>
          )}

          <div className="overflow-x-auto border rounded-lg">
            <table className="w-full text-xs">
              <thead className="bg-muted">
                <tr>
                  <th className="px-3 py-2 text-left sticky left-0 bg-muted z-10 w-48 border-r">Employee</th>
                  {daysInMonth.map(day => (
                    <th key={day.toString()} className="px-1 py-2 text-center border-r min-w-[30px]">
                      {format(day, 'd')}
                      <br />
                      <span className="text-[10px] text-muted-foreground">{format(day, 'EEE')[0]}</span>
                    </th>
                  ))}
                  <th className="px-3 py-2 text-center border-l bg-muted font-bold">P</th>
                  <th className="px-3 py-2 text-center bg-muted font-bold">A</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {employees.map(emp => {
                  const records = attendanceData[emp.id] || [];
                  const presentCount = records.filter(r => r.status === 'present').length + (records.filter(r => r.status === 'half_day').length * 0.5);
                  const absentCount = records.filter(r => r.status === 'absent').length;

                  return (
                    <tr key={emp.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-3 py-2 sticky left-0 bg-background z-10 border-r">
                        <div className="flex flex-col">
                          <span className="font-medium truncate max-w-[150px]">{emp.username}</span>
                          {!employeeId && (
                            <div className="flex gap-1 mt-1">
                              <button onClick={() => handleMarkAttendance(emp.id, 'present')} className="p-0.5 hover:bg-green-100 rounded text-green-600"><CheckCircle2 className="h-3 w-3" /></button>
                              <button onClick={() => handleMarkAttendance(emp.id, 'absent')} className="p-0.5 hover:bg-red-100 rounded text-destructive"><XCircle className="h-3 w-3" /></button>
                              <button onClick={() => handleMarkAttendance(emp.id, 'half_day')} className="p-0.5 hover:bg-yellow-100 rounded text-yellow-600"><Clock className="h-3 w-3" /></button>
                            </div>
                          )}
                        </div>
                      </td>
                      {daysInMonth.map(day => {
                        const record = records.find(r => isSameDay(new Date(r.attendance_date), day));
                        return (
                          <td key={day.toString()} className="p-1 border-r text-center">
                            {record ? getStatusIcon(record.status) : '-'}
                          </td>
                        );
                      })}
                      <td className="px-3 py-2 text-center border-l font-bold text-green-600">{presentCount}</td>
                      <td className="px-3 py-2 text-center font-bold text-destructive">{absentCount}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex gap-4 mt-6 text-[10px]">
            <div className="flex items-center gap-1"><CheckCircle2 className="h-3 w-3 text-green-500" /> Present</div>
            <div className="flex items-center gap-1"><XCircle className="h-3 w-3 text-destructive" /> Absent</div>
            <div className="flex items-center gap-1"><Clock className="h-3 w-3 text-yellow-500" /> Half Day</div>
            <div className="flex items-center gap-1"><Info className="h-3 w-3 text-blue-500" /> Leave</div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
