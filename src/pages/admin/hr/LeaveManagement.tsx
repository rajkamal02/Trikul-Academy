import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { 
  Plus, 
  Check, 
  X, 
  Calendar, 
  Clock, 
  AlertCircle,
  FileText
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
import { 
  getAllHRLeaves, 
  getHREmployeeLeaves, 
  createHRLeave, 
  updateHRLeaveStatus 
} from '@/db/api';
import type { HRLeave, LeaveType, LeaveStatus } from '@/types/types';
import { useToast } from '@/hooks/use-toast';
import { format, differenceInDays } from 'date-fns';

interface LeaveManagementProps {
  isAdmin: boolean;
  employeeId?: string;
  onUpdate?: () => void;
}

export default function LeaveManagement({ isAdmin, employeeId, onUpdate }: LeaveManagementProps) {
  const { profile } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const [leaves, setLeaves] = useState<HRLeave[]>([]);
  const [loading, setLoading] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  const [formData, setFormData] = useState({
    start_date: format(new Date(), 'yyyy-MM-dd'),
    end_date: format(new Date(), 'yyyy-MM-dd'),
    leave_type: 'paid' as LeaveType,
    reason: ''
  });

  useEffect(() => {
    loadLeaves();
  }, [isAdmin, employeeId]);

  const loadLeaves = async () => {
    setLoading(true);
    try {
      if (isAdmin) {
        const data = await getAllHRLeaves();
        setLeaves(data);
      } else if (employeeId) {
        const data = await getHREmployeeLeaves(employeeId);
        setLeaves(data);
      }
    } catch (error) {
      console.error('Error loading leaves:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!employeeId) return;
    setLoading(true);
    try {
      await createHRLeave({
        employee_id: employeeId,
        ...formData
      });
      toast({ title: 'Success', description: 'Leave request submitted successfully' });
      loadLeaves();
      setIsAdding(false);
    } catch (error) {
      console.error('Error submitting leave:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id: string, status: LeaveStatus) => {
    if (!profile?.id) return;
    try {
      await updateHRLeaveStatus(id, status, profile.id);
      toast({ title: 'Success', description: `Leave ${status}` });
      loadLeaves();
      if (onUpdate) onUpdate();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved': return <span className="px-2 py-0.5 rounded-full bg-green-100 text-green-700 text-xs font-medium border border-green-200">Approved</span>;
      case 'rejected': return <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-xs font-medium border border-red-200">Rejected</span>;
      case 'pending': return <span className="px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-700 text-xs font-medium border border-yellow-200">Pending</span>;
      default: return null;
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>{isAdmin ? 'All Leave Requests' : 'My Leave History'}</CardTitle>
            <CardDescription>
              {isAdmin ? 'Review and manage staff leave applications' : 'Track your leave requests and their status'}
            </CardDescription>
          </div>
          {!isAdmin && (
            <Dialog open={isAdding} onOpenChange={setIsAdding}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Apply Leave
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Apply for Leave</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 pt-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Start Date</Label>
                      <Input 
                        type="date" 
                        value={formData.start_date} 
                        onChange={(e) => setFormData({...formData, start_date: e.target.value})}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>End Date</Label>
                      <Input 
                        type="date" 
                        value={formData.end_date} 
                        onChange={(e) => setFormData({...formData, end_date: e.target.value})}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Leave Type</Label>
                    <Select value={formData.leave_type} onValueChange={(val) => setFormData({...formData, leave_type: val as LeaveType})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="paid">Paid Leave</SelectItem>
                        <SelectItem value="unpaid">Unpaid Leave</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Reason</Label>
                    <Textarea 
                      value={formData.reason} 
                      onChange={(e) => setFormData({...formData, reason: e.target.value})}
                      placeholder="Enter reason for leave"
                      required
                    />
                  </div>

                  <DialogFooter>
                    <Button type="submit" className="w-full" disabled={loading}>
                      {loading ? 'Submitting...' : 'Submit Request'}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {leaves.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground bg-muted/20 rounded-lg border border-dashed">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-20" />
                <p>No leave requests found</p>
              </div>
            ) : (
              leaves.map(leave => (
                <div key={leave.id} className="flex flex-col md:flex-row md:items-center justify-between p-4 border rounded-lg gap-4 hover:bg-muted/30 transition-colors">
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <p className="font-bold">{isAdmin ? leave.employee_name : format(new Date(leave.start_date), 'dd MMM yyyy')}</p>
                      {getStatusBadge(leave.status)}
                    </div>
                    {isAdmin && (
                      <p className="text-sm font-medium">
                        {format(new Date(leave.start_date), 'dd MMM')} - {format(new Date(leave.end_date), 'dd MMM yyyy')}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground italic">"{leave.reason}"</p>
                    <div className="flex items-center gap-4 text-[10px] text-muted-foreground uppercase tracking-wider font-semibold pt-1">
                      <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {differenceInDays(new Date(leave.end_date), new Date(leave.start_date)) + 1} Days</span>
                      <span className="flex items-center gap-1"><AlertCircle className="h-3 w-3" /> {leave.leave_type}</span>
                    </div>
                  </div>

                  {isAdmin && leave.status === 'pending' && (
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" className="text-green-600 border-green-200 hover:bg-green-50" onClick={() => handleStatusUpdate(leave.id, 'approved')}>
                        <Check className="h-4 w-4 mr-1" /> Approve
                      </Button>
                      <Button variant="outline" size="sm" className="text-destructive border-red-200 hover:bg-red-50" onClick={() => handleStatusUpdate(leave.id, 'rejected')}>
                        <X className="h-4 w-4 mr-1" /> Reject
                      </Button>
                    </div>
                  )}

                  {!isAdmin && leave.status === 'approved' && (
                    <div className="text-xs text-muted-foreground">
                      Request approved by Administrator
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
