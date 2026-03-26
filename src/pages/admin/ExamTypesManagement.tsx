import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Edit, Trash2, GripVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { getAllExamTypes, createExamType, updateExamType, deleteExamType } from '@/db/api';
import type { ExamType } from '@/types/types';

export default function ExamTypesManagement() {
  const navigate = useNavigate();
  const [examTypes, setExamTypes] = useState<ExamType[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingExamType, setEditingExamType] = useState<ExamType | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    display_order: 0,
    is_enabled: true,
  });

  useEffect(() => {
    loadExamTypes();
  }, []);

  const loadExamTypes = async () => {
    try {
      setLoading(true);
      const data = await getAllExamTypes();
      setExamTypes(data);
    } catch (error) {
      console.error('Error loading exam types:', error);
      toast.error('Failed to load exam types');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (examType?: ExamType) => {
    if (examType) {
      setEditingExamType(examType);
      setFormData({
        name: examType.name,
        description: examType.description || '',
        display_order: examType.display_order,
        is_enabled: examType.is_enabled,
      });
    } else {
      setEditingExamType(null);
      setFormData({
        name: '',
        description: '',
        display_order: examTypes.length,
        is_enabled: true,
      });
    }
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      toast.error('Exam type name is required');
      return;
    }

    try {
      if (editingExamType) {
        await updateExamType(editingExamType.id, formData);
        toast.success('Exam type updated successfully');
      } else {
        await createExamType(formData);
        toast.success('Exam type created successfully');
      }
      setDialogOpen(false);
      loadExamTypes();
    } catch (error) {
      console.error('Error saving exam type:', error);
      toast.error('Failed to save exam type');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this exam type? All courses with this exam type will be affected.')) {
      return;
    }

    try {
      await deleteExamType(id);
      toast.success('Exam type deleted successfully');
      loadExamTypes();
    } catch (error) {
      console.error('Error deleting exam type:', error);
      toast.error('Failed to delete exam type');
    }
  };

  return (
    <div className="min-h-screen bg-background p-4 xl:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate('/admin')}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl xl:text-3xl font-bold text-foreground">Exam Types</h1>
              <p className="text-sm text-muted-foreground">Manage exam types (Prelims, Mains, Foundation, etc.)</p>
            </div>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => handleOpenDialog()}>
                <Plus className="mr-2 h-4 w-4" />
                Add Exam Type
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingExamType ? 'Edit Exam Type' : 'Add New Exam Type'}</DialogTitle>
                <DialogDescription>
                  {editingExamType ? 'Update exam type details' : 'Create a new exam type'}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Exam Type Name *</Label>
                  <Input
                    id="name"
                    placeholder="e.g., Prelims, Mains, Foundation"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Brief description of this exam type"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="display_order">Display Order</Label>
                  <Input
                    id="display_order"
                    type="number"
                    value={formData.display_order}
                    onChange={(e) => setFormData({ ...formData, display_order: parseInt(e.target.value) || 0 })}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="is_enabled">Enabled</Label>
                  <Switch
                    id="is_enabled"
                    checked={formData.is_enabled}
                    onCheckedChange={(checked) => setFormData({ ...formData, is_enabled: checked })}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSave}>
                  {editingExamType ? 'Update' : 'Create'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {loading ? (
          <div className="grid gap-4 xl:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader>
                  <div className="h-6 w-32 bg-muted rounded" />
                  <div className="h-4 w-48 bg-muted rounded" />
                </CardHeader>
              </Card>
            ))}
          </div>
        ) : examTypes.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <p className="text-muted-foreground mb-4">No exam types found</p>
              <Button onClick={() => handleOpenDialog()}>
                <Plus className="mr-2 h-4 w-4" />
                Create First Exam Type
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 xl:grid-cols-2">
            {examTypes.map((examType) => (
              <Card key={examType.id} className={!examType.is_enabled ? 'opacity-60' : ''}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <GripVertical className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <CardTitle className="text-lg">{examType.name}</CardTitle>
                        {examType.description && (
                          <CardDescription className="mt-1">{examType.description}</CardDescription>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="icon" onClick={() => handleOpenDialog(examType)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(examType.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Order: {examType.display_order}</span>
                    <span className={examType.is_enabled ? 'text-success' : 'text-muted-foreground'}>
                      {examType.is_enabled ? 'Enabled' : 'Disabled'}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
