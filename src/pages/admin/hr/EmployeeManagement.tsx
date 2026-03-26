import { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { 
  Plus, 
  Pencil, 
  Trash2, 
  Search, 
  Check, 
  X, 
  Briefcase,
  Calendar,
  IndianRupee,
  User,
  Building2,
  Landmark
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';

import { Checkbox } from '@/components/ui/checkbox';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from '@/components/ui/dialog';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  getAllProfiles, 
  createHREmployee, 
  updateHREmployee, 
  deleteHREmployee 
} from '@/db/api';
import type { HREmployee, Profile } from '@/types/types';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';

interface EmployeeManagementProps {
  employees: HREmployee[];
  onUpdate: () => void;
}

export default function EmployeeManagement({ employees, onUpdate }: EmployeeManagementProps) {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<HREmployee | null>(null);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    profile_id: '',
    base_salary: '',
    salary_type: 'fixed',
    hra: '0',
    allowances: '0',
    hourly_rate: '0',
    per_class_rate: '0',
    over_time_rate: '0',
    joining_date: format(new Date(), 'yyyy-MM-dd'),
    pf_applicable: false,
    pf_percentage: '12',
    designation: '',
    bank_name: '',
    bank_account_no: '',
    ifsc_code: ''
  });

  useEffect(() => {
    fetchProfiles();
  }, []);

  const fetchProfiles = async () => {
    const data = await getAllProfiles();
    setProfiles(data.filter(p => p.role !== 'student'));
  };

  const handleOpenAdd = () => {
    setFormData({
      profile_id: '',
      base_salary: '',
      salary_type: 'fixed',
      hra: '0',
      allowances: '0',
      hourly_rate: '0',
      per_class_rate: '0',
      over_time_rate: '0',
      joining_date: format(new Date(), 'yyyy-MM-dd'),
      pf_applicable: false,
      pf_percentage: '12',
      designation: '',
      bank_name: '',
      bank_account_no: '',
      ifsc_code: ''
    });
    setIsAdding(true);
  };

  const handleOpenEdit = (employee: HREmployee) => {
    setSelectedEmployee(employee);
    setFormData({
      profile_id: employee.profile_id,
      base_salary: employee.base_salary.toString(),
      salary_type: employee.salary_type || 'fixed',
      hra: (employee.hra || 0).toString(),
      allowances: (employee.allowances || 0).toString(),
      hourly_rate: (employee.hourly_rate || 0).toString(),
      per_class_rate: (employee.per_class_rate || 0).toString(),
      over_time_rate: (employee.over_time_rate || 0).toString(),
      joining_date: employee.joining_date,
      pf_applicable: employee.pf_applicable,
      pf_percentage: employee.pf_percentage.toString(),
      designation: employee.designation || '',
      bank_name: employee.bank_name || '',
      bank_account_no: employee.account_number || '',
      ifsc_code: employee.ifsc_code || ''
    });
    setIsEditing(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload: any = {
        profile_id: formData.profile_id,
        base_salary: parseFloat(formData.base_salary) || 0,
        salary_type: formData.salary_type,
        hra: parseFloat(formData.hra) || 0,
        allowances: parseFloat(formData.allowances) || 0,
        hourly_rate: parseFloat(formData.hourly_rate) || 0,
        per_class_rate: parseFloat(formData.per_class_rate) || 0,
        over_time_rate: parseFloat(formData.over_time_rate) || 0,
        joining_date: formData.joining_date,
        pf_applicable: formData.pf_applicable,
        pf_percentage: parseFloat(formData.pf_percentage),
        designation: formData.designation,
        bank_name: formData.bank_name,
        account_number: formData.bank_account_no,
        ifsc_code: formData.ifsc_code
      };

      if (isEditing && selectedEmployee) {
        await updateHREmployee(selectedEmployee.id, payload);
        toast({ title: 'Success', description: 'Employee updated successfully' });
      } else {
        await createHREmployee(payload);
        toast({ title: 'Success', description: 'Employee added successfully' });
      }
      onUpdate();
      setIsAdding(false);
      setIsEditing(false);
    } catch (error) {
      console.error('Error saving employee:', error);
      toast({ title: 'Error', description: 'Failed to save employee', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this employee? This will delete all their records.')) return;
    try {
      await deleteHREmployee(id);
      toast({ title: 'Success', description: 'Employee deleted successfully' });
      onUpdate();
    } catch (error) {
      console.error('Error deleting employee:', error);
      toast({ title: 'Error', description: 'Failed to delete employee', variant: 'destructive' });
    }
  };

  const filteredEmployees = employees.filter(emp => 
    emp.username?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    emp.designation?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const EmployeeForm = () => (
    <form onSubmit={handleSubmit} className="space-y-4 pt-4">
      <Tabs defaultValue="basic" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="basic">Basic Info</TabsTrigger>
          <TabsTrigger value="salary">Salary Structure</TabsTrigger>
          <TabsTrigger value="bank">Bank Details</TabsTrigger>
        </TabsList>
        
        <TabsContent value="basic" className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label>Select Profile</Label>
            <Select 
              value={formData.profile_id} 
              onValueChange={(val) => setFormData({...formData, profile_id: val})}
              disabled={isEditing}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select Profile" />
              </SelectTrigger>
              <SelectContent>
                {profiles
                  .filter(p => isEditing ? p.id === formData.profile_id : !employees.some(emp => emp.profile_id === p.id))
                  .map(p => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.username} ({p.role})
                    </SelectItem>
                  ))
                }
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Designation</Label>
            <Input 
              value={formData.designation} 
              onChange={(e) => setFormData({...formData, designation: e.target.value})}
              placeholder="e.g. Senior Math Teacher"
            />
          </div>

          <div className="space-y-2">
            <Label>Joining Date</Label>
            <Input 
              type="date" 
              value={formData.joining_date} 
              onChange={(e) => setFormData({...formData, joining_date: e.target.value})}
              required
            />
          </div>
        </TabsContent>

        <TabsContent value="salary" className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label>Salary Type</Label>
            <Select 
              value={formData.salary_type} 
              onValueChange={(val) => setFormData({...formData, salary_type: val})}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="fixed">Fixed Monthly</SelectItem>
                <SelectItem value="per_class">Per Class Basis</SelectItem>
                <SelectItem value="hourly">Hourly Basis</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {formData.salary_type === 'fixed' && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Basic Salary</Label>
                <Input 
                  type="number" 
                  value={formData.base_salary} 
                  onChange={(e) => setFormData({...formData, base_salary: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>HRA</Label>
                <Input 
                  type="number" 
                  value={formData.hra} 
                  onChange={(e) => setFormData({...formData, hra: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <Label>Allowances</Label>
                <Input 
                  type="number" 
                  value={formData.allowances} 
                  onChange={(e) => setFormData({...formData, allowances: e.target.value})}
                />
              </div>
            </div>
          )}

          {formData.salary_type === 'per_class' && (
            <div className="space-y-2">
              <Label>Rate Per Class</Label>
              <Input 
                type="number" 
                value={formData.per_class_rate} 
                onChange={(e) => setFormData({...formData, per_class_rate: e.target.value})}
              />
            </div>
          )}

          {formData.salary_type === 'hourly' && (
            <div className="space-y-2">
              <Label>Hourly Rate</Label>
              <Input 
                type="number" 
                value={formData.hourly_rate} 
                onChange={(e) => setFormData({...formData, hourly_rate: e.target.value})}
              />
            </div>
          )}
          
          <div className="space-y-2 pt-2 border-t">
            <Label>Overtime Rate (Per Hour)</Label>
            <Input 
              type="number" 
              value={formData.over_time_rate} 
              onChange={(e) => setFormData({...formData, over_time_rate: e.target.value})}
            />
          </div>

          <div className="flex items-center space-x-2 pt-2">
            <Checkbox 
              id="pf" 
              checked={formData.pf_applicable} 
              onCheckedChange={(val) => setFormData({...formData, pf_applicable: !!val})}
            />
            <Label htmlFor="pf">PF Applicable (12%)</Label>
          </div>
        </TabsContent>

        <TabsContent value="bank" className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label>Bank Name</Label>
            <Input 
              value={formData.bank_name} 
              onChange={(e) => setFormData({...formData, bank_name: e.target.value})}
              placeholder="e.g. HDFC Bank"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Account Number</Label>
              <Input 
                value={formData.bank_account_no} 
                onChange={(e) => setFormData({...formData, bank_account_no: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label>IFSC Code</Label>
              <Input 
                value={formData.ifsc_code} 
                onChange={(e) => setFormData({...formData, ifsc_code: e.target.value})}
              />
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <DialogFooter className="pt-4">
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'Saving...' : (isEditing ? 'Update Employee' : 'Add Employee')}
        </Button>
      </DialogFooter>
    </form>
  );

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Employee List</CardTitle>
          <CardDescription>View and manage staff members</CardDescription>
        </div>
        <Dialog open={isAdding} onOpenChange={setIsAdding}>
          <DialogTrigger asChild>
            <Button onClick={handleOpenAdd}>
              <Plus className="h-4 w-4 mr-2" />
              Add Employee
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Register New Employee</DialogTitle>
            </DialogHeader>
            <EmployeeForm />
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search by name or designation..." 
              className="pl-9"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="border rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">Employee</th>
                  <th className="px-4 py-3 text-left font-medium">Designation</th>
                  <th className="px-4 py-3 text-left font-medium">Type</th>
                  <th className="px-4 py-3 text-right font-medium">Rate/Salary</th>
                  <th className="px-4 py-3 text-center font-medium">PF</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredEmployees.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">No employees found</td>
                  </tr>
                ) : (
                  filteredEmployees.map(emp => (
                    <tr key={emp.id} className="hover:bg-muted/50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                            {emp.username?.[0].toUpperCase()}
                          </div>
                          <div>
                            <p className="font-medium">{emp.username}</p>
                            <p className="text-xs text-muted-foreground">{emp.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">{emp.designation || 'N/A'}</td>
                      <td className="px-4 py-3 capitalize">
                        <Badge variant="outline">{emp.salary_type?.replace('_', ' ') || 'Fixed'}</Badge>
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-primary">
                        {emp.salary_type === 'fixed' && `₹${emp.base_salary.toLocaleString()}`}
                        {emp.salary_type === 'per_class' && `₹${emp.per_class_rate}/class`}
                        {emp.salary_type === 'hourly' && `₹${emp.hourly_rate}/hr`}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {emp.pf_applicable ? (
                          <Check className="h-4 w-4 text-green-500 mx-auto" />
                        ) : (
                          <X className="h-4 w-4 text-muted-foreground mx-auto" />
                        )}
                      </td>
                      <td className="px-4 py-3 text-right space-x-2">
                        <Button variant="ghost" size="icon" onClick={() => handleOpenEdit(emp)}>
                          <Pencil className="h-4 w-4 text-muted-foreground" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(emp.id)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </CardContent>

      <Dialog open={isEditing} onOpenChange={setIsEditing}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Employee Profile</DialogTitle>
          </DialogHeader>
          <EmployeeForm />
        </DialogContent>
      </Dialog>
    </Card>
  );
}
