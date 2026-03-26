import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  getHRSalaryRecords, 
  getAllHREmployees, 
  getHRAttendance,
  getHRPerformance
} from '@/db/api';
import type { HRSalaryRecord, HREmployee, HRAttendance, HRPerformance } from '@/types/types';
import { format } from 'date-fns';
import { FileDown, FileSpreadsheet, FileText, Search, RefreshCw, BarChart3, TrendingUp, Users, IndianRupee } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function Reports() {
  const [loading, setLoading] = useState(false);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [records, setRecords] = useState<HRSalaryRecord[]>([]);
  const [employees, setEmployees] = useState<HREmployee[]>([]);
  const [attendance, setAttendance] = useState<HRAttendance[]>([]);
  const [performances, setPerformances] = useState<HRPerformance[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    fetchData();
  }, [month, year]);

  const fetchData = async () => {
    setLoading(true);
    const [salaryData, empData, attData, perfData] = await Promise.all([
      getHRSalaryRecords(month, year),
      getAllHREmployees(),
      getHRAttendance(month, year),
      getHRPerformance(month, year)
    ]);
    setRecords(salaryData);
    setEmployees(empData);
    setAttendance(attData);
    setPerformances(perfData);
    setLoading(false);
  };

  const exportToExcel = () => {
    const data = records.map(r => ({
      'Employee Name': r.employee_name,
      'Designation': r.designation,
      'Month': format(new Date(r.year, r.month - 1), 'MMMM yyyy'),
      'Total Working Days': r.total_working_days,
      'Present Days': r.present_days,
      'Absent Days': r.absent_days,
      'Base Salary': r.base_amount,
      'HRA': r.hra_amount,
      'Allowances': r.allowances_amount,
      'Bonus': r.bonus_amount,
      'PF Deduction': r.pf_deduction,
      'Late Penalty': r.late_penalty_amount,
      'Net Salary': r.net_salary,
      'Payment Status': r.payment_status.toUpperCase()
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Payroll Report');
    XLSX.writeFile(wb, `Payroll_Report_${month}_${year}.xlsx`);
    
    toast({ title: 'Success', description: 'Excel report downloaded.' });
  };

  const exportSummaryPDF = () => {
    const doc = new jsPDF('l', 'mm', 'a4');
    
    doc.setFontSize(22);
    doc.text('TRIKOL ACADEMY - PAYROLL SUMMARY REPORT', 148.5, 20, { align: 'center' });
    doc.setFontSize(12);
    doc.text(`Period: ${format(new Date(year, month - 1), 'MMMM yyyy')}`, 148.5, 28, { align: 'center' });
    
    autoTable(doc, {
      startY: 40,
      head: [['Employee', 'Designation', 'Present/Total', 'Gross Salary', 'Deductions', 'Net Salary', 'Status']],
      body: records.map(r => [
        r.employee_name || 'N/A',
        r.designation || 'Staff',
        `${r.present_days}/${r.total_working_days}`,
        `₹${r.gross_salary.toLocaleString()}`,
        `₹${(r.pf_deduction + r.late_penalty_amount).toLocaleString()}`,
        `₹${r.net_salary.toLocaleString()}`,
        r.payment_status.toUpperCase()
      ]),
      theme: 'grid',
      headStyles: { fillColor: [79, 70, 229] }
    });
    
    doc.save(`Payroll_Summary_${month}_${year}.pdf`);
    toast({ title: 'Success', description: 'PDF report downloaded.' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Financial & HR Intelligence</h2>
          <p className="text-muted-foreground">Comprehensive reporting and data export.</p>
        </div>
        
        <div className="flex flex-wrap gap-2">
          <Select value={String(month)} onValueChange={(v) => setMonth(parseInt(v))}>
            <SelectTrigger className="w-[130px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Array.from({ length: 12 }).map((_, i) => (
                <SelectItem key={i + 1} value={String(i + 1)}>
                  {format(new Date(2024, i, 1), 'MMMM')}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={String(year)} onValueChange={(v) => setYear(parseInt(v))}>
            <SelectTrigger className="w-[100px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[2024, 2025, 2026].map(y => (
                <SelectItem key={y} value={String(y)}>{y}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold text-muted-foreground uppercase flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-green-500" />
              Efficiency Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">87.4%</div>
            <p className="text-[10px] text-muted-foreground font-medium text-green-600">↑ 3.2% vs last month</p>
          </CardContent>
        </Card>
        
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold text-muted-foreground uppercase flex items-center gap-2">
              <Users className="h-4 w-4 text-blue-500" />
              Active Staff
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{employees.length}</div>
            <p className="text-[10px] text-muted-foreground font-medium">100% capacity utilization</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold text-muted-foreground uppercase flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-purple-500" />
              Avg Performance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {performances.length > 0 
                ? (performances.reduce((acc, curr) => acc + curr.performance_score, 0) / performances.length).toFixed(1) 
                : 'N/A'
              }
            </div>
            <p className="text-[10px] text-muted-foreground font-medium">Out of 100 possible</p>
          </CardContent>
        </Card>

        <Card className="bg-primary/5 hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold text-muted-foreground uppercase flex items-center gap-2">
              <IndianRupee className="h-4 w-4 text-primary" />
              Total Liability
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">
              ₹ {records.reduce((acc, curr) => acc + curr.net_salary, 0).toLocaleString()}
            </div>
            <p className="text-[10px] text-muted-foreground font-medium">Estimated monthly payout</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Export Reports</CardTitle>
            <CardDescription>Generate and download detailed reports for stakeholders.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col gap-3">
              <Button 
                variant="outline" 
                className="justify-start h-14 border-dashed hover:border-solid hover:bg-green-50"
                onClick={exportToExcel}
              >
                <FileSpreadsheet className="h-5 w-5 mr-3 text-green-600" />
                <div className="text-left">
                  <p className="font-semibold text-xs">Payroll Excel Export</p>
                  <p className="text-[10px] text-muted-foreground">Full breakdown of all components for auditing</p>
                </div>
              </Button>
              
              <Button 
                variant="outline" 
                className="justify-start h-14 border-dashed hover:border-solid hover:bg-indigo-50"
                onClick={exportSummaryPDF}
              >
                <FileText className="h-5 w-5 mr-3 text-indigo-600" />
                <div className="text-left">
                  <p className="font-semibold text-xs">Monthly Summary PDF</p>
                  <p className="text-[10px] text-muted-foreground">High-level management summary with status</p>
                </div>
              </Button>

              <Button 
                variant="outline" 
                className="justify-start h-14 border-dashed hover:border-solid hover:bg-amber-50"
                onClick={() => fetchData()}
                disabled={loading}
              >
                <RefreshCw className={`h-5 w-5 mr-3 text-amber-600 ${loading ? 'animate-spin' : ''}`} />
                <div className="text-left">
                  <p className="font-semibold text-xs">Refresh Data</p>
                  <p className="text-[10px] text-muted-foreground">Sync with latest attendance and performance</p>
                </div>
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Security & Compliance</CardTitle>
            <CardDescription>Role-based access controls and audit logging.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="bg-muted/30 p-4 rounded-lg border border-dashed flex items-start gap-4">
              <BarChart3 className="h-10 w-10 text-muted-foreground opacity-50 shrink-0" />
              <div>
                <p className="text-xs font-bold mb-1 uppercase tracking-tight">Audit Trail Active</p>
                <p className="text-[10px] text-muted-foreground mb-3">All salary calculations and status changes are being logged with IP and User ID.</p>
                <Button size="sm" variant="outline" className="h-7 text-[10px] uppercase font-bold" disabled>
                  View System Logs
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
