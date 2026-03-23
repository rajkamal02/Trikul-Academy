import { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';

import { AdminLayout } from '@/components/layouts/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Calendar, Clock, Trash2 } from 'lucide-react';
import { getTimetable, createTimetableEntry, deleteTimetableEntry, getAllBatches, getAllSubjects, getAllProfiles } from '@/db/api';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import type { ClassBatch, Subject, Profile } from '@/types/types';

const DAYS = [
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' },
  { value: 0, label: 'Sunday' },
];

export default function TimetableManagement() {
  const [timetable, setTimetable] = useState<any[]>([]);
  const [batches, setBatches] = useState<ClassBatch[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [teachers, setTeachers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    teacher_id: '',
    subject_id: '',
    batch_id: '',
    day_of_week: 1,
    start_time: '10:00',
    end_time: '11:00',
    repeat_type: 'weekly'
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const [timetableData, batchesData, subjectsData, profiles] = await Promise.all([
      getTimetable(),
      getAllBatches(),
      getAllSubjects(),
      getAllProfiles()
    ]);
    setTimetable(timetableData);
    setBatches(batchesData);
    setSubjects(subjectsData);
    setTeachers(profiles.filter(p => p.role === 'admin' || p.role === 'co-admin'));
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await createTimetableEntry(formData);
    if (result) {
      toast({ title: 'Success', description: 'Timetable entry added' });
      setDialogOpen(false);
      loadData();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this timetable entry?')) return;
    const success = await deleteTimetableEntry(id);
    if (success) {
      toast({ title: 'Success', description: 'Deleted' });
      loadData();
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Calendar className="h-8 w-8" />
              Timetable Management
            </h1>
            <p className="text-muted-foreground">Schedule live classes for different batches</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Schedule
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Add Class to Timetable</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4 pt-4">
                <div className="col-span-2 space-y-2">
                  <Label>Teacher *</Label>
                  <Select value={formData.teacher_id} onValueChange={val => setFormData({...formData, teacher_id: val})} required>
                    <SelectTrigger><SelectValue placeholder="Select Teacher" /></SelectTrigger>
                    <SelectContent>
                      {teachers.map(t => <SelectItem key={t.id} value={t.id}>{t.username}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Subject *</Label>
                  <Select value={formData.subject_id} onValueChange={val => setFormData({...formData, subject_id: val})} required>
                    <SelectTrigger><SelectValue placeholder="Select Subject" /></SelectTrigger>
                    <SelectContent>
                      {subjects.map(s => <SelectItem key={s.id} value={s.id}>{s.title}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Batch *</Label>
                  <Select value={formData.batch_id} onValueChange={val => setFormData({...formData, batch_id: val})} required>
                    <SelectTrigger><SelectValue placeholder="Select Batch" /></SelectTrigger>
                    <SelectContent>
                      {batches.map(b => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Day of Week *</Label>
                  <Select value={String(formData.day_of_week)} onValueChange={val => setFormData({...formData, day_of_week: parseInt(val)})} required>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {DAYS.map(d => <SelectItem key={d.value} value={String(d.value)}>{d.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Repeat Type</Label>
                  <Select value={formData.repeat_type} onValueChange={val => setFormData({...formData, repeat_type: val})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Start Time *</Label>
                  <Input type="time" value={formData.start_time} onChange={e => setFormData({...formData, start_time: e.target.value})} required />
                </div>
                <div className="space-y-2">
                  <Label>End Time *</Label>
                  <Input type="time" value={formData.end_time} onChange={e => setFormData({...formData, end_time: e.target.value})} required />
                </div>
                <Button type="submit" className="col-span-2 mt-2">Add to Timetable</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-6">
          <Card className="border-none shadow-xl bg-card/50 backdrop-blur-md">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Day</TableHead>
                    <TableHead>Time</TableHead>
                    <TableHead>Teacher</TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead>Batch</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow><TableCell colSpan={6} className="text-center py-8">Loading...</TableCell></TableRow>
                  ) : timetable.length === 0 ? (
                    <TableRow><TableCell colSpan={6} className="text-center py-8">No scheduled classes found</TableCell></TableRow>
                  ) : (
                    timetable.map((entry) => (
                      <TableRow key={entry.id} className="group hover:bg-muted/50 transition-colors">
                        <TableCell className="font-bold">{DAYS.find(d => d.value === entry.day_of_week)?.label}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1 text-primary">
                            <Clock className="h-3 w-3" />
                            {entry.start_time.slice(0, 5)} - {entry.end_time.slice(0, 5)}
                          </div>
                        </TableCell>
                        <TableCell>{entry.teacher?.username || 'Unknown'}</TableCell>
                        <TableCell>{entry.subject?.title || 'Unknown'}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="border-primary/20 text-primary bg-primary/5 uppercase font-black text-[10px]">
                            {entry.batch?.name || 'Unknown'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right flex justify-end gap-2">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => handleDelete(entry.id)}
                            className="text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}
