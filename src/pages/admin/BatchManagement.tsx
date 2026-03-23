import { useEffect, useState } from 'react';
import { AdminLayout } from '@/components/layouts/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, Users, Trash2, Edit, CheckCircle, XCircle, CreditCard, UserPlus } from 'lucide-react';
import { getAllBatches, createBatch, updateBatch, deleteBatch, getAllProfiles, getStudentsByBatch, addStudentToBatch, removeStudentFromBatch } from '@/db/api';
import { supabase } from '@/db/supabase';
import { useToast } from '@/hooks/use-toast';
import type { ClassBatch, Profile } from '@/types/types';
import { Switch } from '@/components/ui/switch';

export default function BatchManagement() {
  const [batches, setBatches] = useState<ClassBatch[]>([]);
  const [students, setStudents] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState<ClassBatch | null>(null);
  const [batchStudents, setBatchStudents] = useState<string[]>([]);
  const [formData, setFormData] = useState({ 
    id: '',
    name: '', 
    description: '', 
    is_active: true,
    is_paid: false,
    price: 0
  });
  const { toast } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const [batchesData, profiles] = await Promise.all([
      getAllBatches(),
      getAllProfiles()
    ]);
    setBatches(batchesData);
    setStudents(profiles.filter(p => p.role === 'student'));
    setLoading(false);
  };

  const handleOpenDialog = (batch?: ClassBatch) => {
    if (batch) {
      setFormData({
        id: batch.id,
        name: batch.name,
        description: batch.description || '',
        is_active: batch.is_active,
        is_paid: batch.is_paid,
        price: batch.price
      });
    } else {
      setFormData({
        id: '',
        name: '',
        description: '',
        is_active: true,
        is_paid: false,
        price: 0
      });
    }
    setDialogOpen(true);
  };

  const handleSaveBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.id) {
      const success = await updateBatch(formData.id, formData);
      if (success) {
        toast({ title: 'Success', description: 'Batch updated successfully' });
        setDialogOpen(false);
        loadData();
      }
    } else {
      const { id, ...createData } = formData;
      const result = await createBatch(createData);
      if (result) {
        toast({ title: 'Success', description: 'Batch created successfully' });
        setDialogOpen(false);
        loadData();
      }
    }
  };

  const handleDeleteBatch = async (id: string) => {
    if (confirm('Are you sure you want to delete this batch?')) {
      const success = await deleteBatch(id);
      if (success) {
        toast({ title: 'Success', description: 'Batch deleted' });
        loadData();
      }
    }
  };

  const handleOpenAssign = async (batch: ClassBatch) => {
    setSelectedBatch(batch);
    const currentStudents = await getStudentsByBatch(batch.id);
    setBatchStudents(currentStudents.map(s => s.id));
    setAssignDialogOpen(true);
  };

  const toggleStudentInBatch = async (studentId: string) => {
    if (!selectedBatch) return;

    if (batchStudents.includes(studentId)) {
      const success = await removeStudentFromBatch(selectedBatch.id, studentId);
      if (success) {
        setBatchStudents(prev => prev.filter(id => id !== studentId));
      }
    } else {
      const success = await addStudentToBatch(selectedBatch.id, studentId);
      if (success) {
        setBatchStudents(prev => [...prev, studentId]);
      }
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Users className="h-8 w-8" />
              Batch Management
            </h1>
            <p className="text-muted-foreground">Manage student batches for live classes</p>
          </div>
          <Button onClick={() => handleOpenDialog()}>
            <Plus className="mr-2 h-4 w-4" />
            Create Batch
          </Button>
        </div>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{formData.id ? 'Edit Batch' : 'Create New Batch'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSaveBatch} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label htmlFor="name">Batch Name</Label>
                <Input 
                  id="name" 
                  value={formData.name} 
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  placeholder="e.g. SSC CGL 2024 Morning Batch"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="desc">Description</Label>
                <Input 
                  id="desc" 
                  value={formData.description} 
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  placeholder="Optional description"
                />
              </div>

              <div className="flex items-center justify-between border p-3 rounded-lg">
                <div className="space-y-0.5">
                  <Label>Batch Payment Requirement</Label>
                  <p className="text-xs text-muted-foreground">If enabled, students must pay to access this batch</p>
                </div>
                <Switch 
                  checked={formData.is_paid}
                  onCheckedChange={(checked) => setFormData({...formData, is_paid: checked})}
                />
              </div>

              {formData.is_paid && (
                <div className="space-y-2">
                  <Label htmlFor="price">Batch Price (₹)</Label>
                  <Input 
                    id="price" 
                    type="number"
                    value={formData.price} 
                    onChange={e => setFormData({...formData, price: parseFloat(e.target.value) || 0})}
                  />
                </div>
              )}

              <div className="flex items-center space-x-2">
                <Switch 
                  id="active"
                  checked={formData.is_active}
                  onCheckedChange={(checked) => setFormData({...formData, is_active: checked})}
                />
                <Label htmlFor="active">Batch is Active</Label>
              </div>

              <Button type="submit" className="w-full">{formData.id ? 'Update' : 'Create'} Batch</Button>
            </form>
          </DialogContent>
        </Dialog>

        <Dialog open={assignDialogOpen} onOpenChange={setAssignDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col">
            <DialogHeader>
              <DialogTitle>Assign Students to {selectedBatch?.name}</DialogTitle>
            </DialogHeader>
            <div className="flex-1 overflow-y-auto space-y-2 py-4">
              {students.map(student => (
                <div key={student.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
                  <div>
                    <p className="font-semibold">{student.username}</p>
                    <p className="text-xs text-muted-foreground">{student.email || student.phone}</p>
                  </div>
                  <Button 
                    variant={batchStudents.includes(student.id) ? "destructive" : "default"}
                    size="sm"
                    onClick={() => toggleStudentInBatch(student.id)}
                  >
                    {batchStudents.includes(student.id) ? "Remove" : "Add"}
                  </Button>
                </div>
              ))}
            </div>
          </DialogContent>
        </Dialog>

        <div className="grid gap-6">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Batch Name</TableHead>
                    <TableHead>Payment</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created At</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow><TableCell colSpan={5} className="text-center py-8">Loading...</TableCell></TableRow>
                  ) : batches.length === 0 ? (
                    <TableRow><TableCell colSpan={5} className="text-center py-8">No batches found</TableCell></TableRow>
                  ) : (
                    batches.map((batch) => (
                      <TableRow key={batch.id}>
                        <TableCell className="font-bold">
                          <div>{batch.name}</div>
                          <div className="text-xs font-normal text-muted-foreground">{batch.description}</div>
                        </TableCell>
                        <TableCell>
                          {batch.is_paid ? (
                            <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50">
                              ₹{batch.price}
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-blue-600 border-blue-200 bg-blue-50">Free</Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant={batch.is_active ? 'default' : 'secondary'}>
                            {batch.is_active ? 'Active' : 'Inactive'}
                          </Badge>
                        </TableCell>
                        <TableCell>{new Date(batch.created_at).toLocaleDateString()}</TableCell>
                        <TableCell className="text-right flex justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => handleOpenAssign(batch)} title="Assign Students">
                            <UserPlus className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleOpenDialog(batch)}><Edit className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDeleteBatch(batch.id)}>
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
