import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { 
  getHRSalaryRecords, 
  updateHRSalaryPaymentStatus, 
  calculatePayroll, 
  getAllHREmployees 
} from '@/db/api';
import type { HRSalaryRecord, HREmployee } from '@/types/types';
import { format } from 'date-fns';
import { Download, RefreshCw, CheckCircle2, AlertCircle, FileText, Landmark } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface SalaryManagementProps {
  employees?: HREmployee[]; // Optional now as we fetch inside if not provided
  employeeId?: string; // For self view
}

export function SalaryManagement({ employeeId }: SalaryManagementProps) {
  const [records, setRecords] = useState<HRSalaryRecord[]>([]);
  const [employees, setEmployees] = useState<HREmployee[]>([]);
  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const { toast } = useToast();

  useEffect(() => {
    fetchData();
  }, [month, year, employeeId]);

  const fetchData = async () => {
    setLoading(true);
    const [salaryData, empData] = await Promise.all([
      getHRSalaryRecords(month, year, employeeId),
      getAllHREmployees()
    ]);
    setRecords(salaryData);
    setEmployees(empData);
    setLoading(false);
  };

  const handleCalculatePayroll = async () => {
    setCalculating(true);
    const success = await calculatePayroll(month, year);
    if (success) {
      toast({
        title: "Payroll Generated",
        description: `Salary records for ${format(new Date(year, month - 1), 'MMMM yyyy')} have been generated successfully.`,
      });
      fetchData();
    } else {
      toast({
        title: "Calculation Failed",
        description: "Failed to generate payroll records.",
        variant: "destructive"
      });
    }
    setCalculating(false);
  };

  const handleStatusUpdate = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'pending' ? 'paid' : 'pending';
    const success = await updateHRSalaryPaymentStatus(id, newStatus);
    if (success) {
      toast({
        title: "Status Updated",
        description: `Payment marked as ${newStatus}.`,
      });
      fetchData();
    }
  };

  const generatePDF = (record: HRSalaryRecord) => {
    const doc = new jsPDF();
    const emp = employees.find(e => e.id === record.employee_id);
    
    // Header
    doc.setFontSize(22);
    doc.setTextColor(33, 150, 243);
    doc.text('TRIKOL ACADEMY', 105, 20, { align: 'center' });
    
    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0);
    doc.text('Monthly Salary Slip', 105, 30, { align: 'center' });
    doc.text(`${format(new Date(record.year, record.month - 1), 'MMMM yyyy')}`, 105, 38, { align: 'center' });
    
    // Employee Info
    doc.line(20, 45, 190, 45);
    doc.setFontSize(10);
    doc.text(`Employee Name: ${record.employee_name || 'N/A'}`, 20, 55);
    doc.text(`Designation: ${record.designation || 'Staff'}`, 20, 62);
    doc.text(`Employee ID: ${record.employee_id.substring(0, 8)}`, 20, 69);
    
    doc.text(`Bank Name: ${record.bank_name || 'N/A'}`, 120, 55);
    doc.text(`A/C No: ${record.account_number || 'N/A'}`, 120, 62);
    doc.text(`Working Days: ${record.total_working_days}`, 120, 69);
    
    // Salary Table
    autoTable(doc, {
      startY: 80,
      head: [['Description', 'Earnings', 'Deductions']],
      body: [
        ['Basic Salary', `Rs. ${record.base_amount.toFixed(2)}`, ''],
        ['HRA', `Rs. ${record.hra_amount.toFixed(2)}`, ''],
        ['Allowances', `Rs. ${record.allowances_amount.toFixed(2)}`, ''],
        ['Bonus', `Rs. ${record.bonus_amount.toFixed(2)}`, ''],
        ['Overtime', `Rs. ${record.overtime_pay.toFixed(2)}`, ''],
        ['PF Deduction', '', `Rs. ${record.pf_deduction.toFixed(2)}`],
        ['Late Penalty', '', `Rs. ${record.late_penalty_amount.toFixed(2)}`],
        ['Other Deductions', '', `Rs. ${record.other_deductions.toFixed(2)}`],
      ],
      foot: [[
        'Total', 
        `Rs. ${record.gross_salary.toFixed(2)}`, 
        `Rs. ${(record.pf_deduction + record.late_penalty_amount + record.other_deductions).toFixed(2)}`
      ]],
      theme: 'striped',
      headStyles: { fillColor: [33, 150, 243] },
      footStyles: { fillColor: [240, 240, 240], textColor: [0, 0, 0], fontStyle: 'bold' }
    });
    
    // Net Salary
    const finalY = (doc as any).lastAutoTable.finalY + 10;
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text(`Net Salary Payable: Rs. ${record.net_salary.toFixed(2)}`, 20, finalY + 10);
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('This is a computer generated salary slip and does not require signature.', 105, 280, { align: 'center' });
    
    doc.save(`SalarySlip_${record.employee_name}_${record.month}_${record.year}.pdf`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Advanced Payroll Engine</h2>
          <p className="text-muted-foreground">Automated salary calculation and payment tracking.</p>
        </div>
        
        <div className="flex flex-wrap gap-2">
          <Select value={String(month)} onValueChange={(v) => setMonth(parseInt(v))}>
            <SelectTrigger className="w-[130px]">
              <SelectValue placeholder="Month" />
            </SelectTrigger>
            <SelectContent>
              {Array.from({ length: 12 }).map((_, i) => (
                <SelectItem key={i + 1} value={String(i + 1)}>
                  {format(new Date(2026, i, 1), 'MMMM')}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Select value={String(year)} onValueChange={(v) => setYear(parseInt(v))}>
            <SelectTrigger className="w-[100px]">
              <SelectValue placeholder="Year" />
            </SelectTrigger>
            <SelectContent>
              {[2025, 2026].map(y => (
                <SelectItem key={y} value={String(y)}>{y}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          {!employeeId && (
            <Button 
              onClick={handleCalculatePayroll} 
              disabled={calculating}
              variant="default"
              className="bg-primary hover:bg-primary/90"
            >
              {calculating ? <RefreshCw className="mr-2 h-4 w-4 animate-spin" /> : <Landmark className="mr-2 h-4 w-4" />}
              Generate Payroll
            </Button>
          )}
        </div>
      </div>

      {!employeeId && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="bg-primary/5 border-primary/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Total Monthly Payout</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">
                ₹ {records.reduce((acc, curr) => acc + curr.net_salary, 0).toLocaleString()}
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Total Employees Paid</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {records.filter(r => r.payment_status === 'paid').length} / {records.length}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Pending Approvals</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-amber-600">
                {records.filter(r => r.payment_status === 'pending').length}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Payroll Summary - {format(new Date(year, month - 1), 'MMMM yyyy')}</CardTitle>
          <CardDescription>Review and process payments for all registered employees.</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center p-8">
              <RefreshCw className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : records.length === 0 ? (
            <div className="text-center p-12 bg-muted/20 rounded-lg border-2 border-dashed">
              <AlertCircle className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium">No payroll records found</h3>
              <p className="text-muted-foreground mb-4">
                {!employeeId ? "You need to generate the payroll for this month first." : "No records available for this month."}
              </p>
              {!employeeId && (
                <Button onClick={handleCalculatePayroll}>
                  <Landmark className="mr-2 h-4 w-4" /> Generate Now
                </Button>
              )}
            </div>
          ) : (
            <div className="rounded-md border overflow-hidden">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead>Employee</TableHead>
                    <TableHead>Work Details</TableHead>
                    <TableHead>Net Salary</TableHead>
                    <TableHead>Payment Info</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {records.map((record) => (
                    <TableRow key={record.id} className="hover:bg-muted/30 transition-colors">
                      <TableCell>
                        <div>
                          <p className="font-semibold text-foreground">{record.employee_name}</p>
                          <p className="text-xs text-muted-foreground">{record.designation}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <Badge variant="secondary" className="text-[10px] h-4">
                            Days: {record.present_days}P / {record.absent_days}A
                          </Badge>
                          {record.bonus_amount > 0 && (
                            <p className="text-[10px] text-green-600 font-medium">+ Performance Bonus</p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <p className="font-bold text-primary">₹ {record.net_salary.toLocaleString()}</p>
                        <p className="text-[10px] text-muted-foreground line-through">₹ {record.gross_salary.toLocaleString()}</p>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Landmark className="h-3 w-3" />
                          <span>{record.bank_name || 'No Bank Info'}</span>
                        </div>
                        <p className="text-[10px] font-mono pl-5">{record.account_number || '---'}</p>
                      </TableCell>
                      <TableCell>
                        <Badge variant={record.payment_status === 'paid' ? 'default' : 'secondary'} className={record.payment_status === 'paid' ? 'bg-green-600 hover:bg-green-700' : 'bg-amber-100 text-amber-800'}>
                          {record.payment_status === 'paid' ? <CheckCircle2 className="mr-1 h-3 w-3" /> : null}
                          {record.payment_status.toUpperCase()}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button 
                            variant="outline" 
                            size="icon" 
                            className="h-8 w-8 text-primary border-primary/30 hover:bg-primary/5"
                            onClick={() => generatePDF(record)}
                            title="Download Payslip"
                          >
                            <FileText className="h-4 w-4" />
                          </Button>
                          {!employeeId && (
                            <Button 
                              variant={record.payment_status === 'paid' ? 'outline' : 'default'}
                              size="sm"
                              className="h-8"
                              onClick={() => handleStatusUpdate(record.id, record.payment_status)}
                            >
                              {record.payment_status === 'paid' ? 'Rollback' : 'Mark Paid'}
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
