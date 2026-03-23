import { useEffect, useState } from 'react';
import { AdminLayout } from '@/components/layouts/AdminLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { VoiceInput } from '@/components/ui/voice-input';
import { getAllSubjects, createSubject, updateSubject, deleteSubject, getChaptersBySubject } from '@/db/api';
import type { Subject } from '@/types/types';
import { Plus, Edit, Trash2, Eye, FolderOpen, Languages, Loader2, ArrowLeft } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { translateText } from '@/db/api';
import { HindiInput } from '@/components/ui/hindi-input';


export default function SubjectsManagement() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [subjectToDelete, setSubjectToDelete] = useState<Subject | null>(null);
  const [translating, setTranslating] = useState(false);
  const [autoTranslate, setAutoTranslate] = useState(true);
  
  const { toast } = useToast();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    title_hi: '',
    title_en: '',
    title_hinglish: '',
    description: '',
    description_hi: '',
    description_en: '',
    description_hinglish: '',
    is_enabled: true,
    display_order: 0,
  });

  useEffect(() => {
    loadSubjects();
  }, []);

  const loadSubjects = async () => {
    setLoading(true);
    const data = await getAllSubjects();
    setSubjects(data);
    setLoading(false);
  };

  const handleOpenDialog = (subject?: Subject) => {
    if (subject) {
      setEditingSubject(subject);
      setFormData({
        title: subject.title,
        title_hi: subject.title_hi || '',
        title_en: subject.title_en || '',
        title_hinglish: subject.title_hinglish || '',
        description: subject.description || '',
        description_hi: subject.description_hi || '',
        description_en: subject.description_en || '',
        description_hinglish: subject.description_hinglish || '',
        is_enabled: subject.is_enabled,
        display_order: subject.display_order,
      });
    } else {
      setEditingSubject(null);
      setFormData({
        title: '',
        title_hi: '',
        title_en: '',
        title_hinglish: '',
        description: '',
        description_hi: '',
        description_en: '',
        description_hinglish: '',
        is_enabled: true,
        display_order: subjects.length,
      });
    }
    setDialogOpen(true);
  };

  const handleTitleBlur = async () => {
    if (!autoTranslate || !formData.title || translating) return;
    
    setTranslating(true);
    try {
      const [hi, en, hing] = await Promise.all([
        translateText(formData.title, 'hi'),
        translateText(formData.title, 'en'),
        translateText(formData.title, 'hinglish')
      ]);
      setFormData(prev => ({
        ...prev,
        title_hi: hi,
        title_en: en,
        title_hinglish: hing
      }));
    } catch (error) {
      console.error('Translation blur error:', error);
    } finally {
      setTranslating(false);
    }
  };

  const handleManualTranslate = async () => {
    if (!formData.title) return;
    
    setTranslating(true);
    try {
      const [hi, en, hing] = await Promise.all([
        translateText(formData.title, 'hi'),
        translateText(formData.title, 'en'),
        translateText(formData.title, 'hinglish')
      ]);
      setFormData(prev => ({
        ...prev,
        title_hi: hi,
        title_en: en,
        title_hinglish: hing
      }));
      toast({ title: 'Translation complete' });
    } catch (error) {
      toast({ title: 'Translation failed', variant: 'destructive' });
    } finally {
      setTranslating(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (editingSubject) {
      const success = await updateSubject(editingSubject.id, formData);
      if (success) {
        toast({ title: 'Subject updated successfully' });
        loadSubjects();
        setDialogOpen(false);
      } else {
        toast({ title: 'Failed to update subject', variant: 'destructive' });
      }
    } else {
      const { data: newSubject, error } = await createSubject({
        ...formData,
        thumbnail_url: null,
      });
      if (newSubject) {
        toast({ title: 'Subject created successfully' });
        loadSubjects();
        setDialogOpen(false);
      } else {
        const errorMsg = error?.message || 'Check browser console for details';
        toast({ 
          title: 'Failed to create subject', 
          description: errorMsg,
          variant: 'destructive' 
        });
        console.error('Create subject failed:', error);
      }
    }
  };

  const handleDelete = async () => {
    if (!subjectToDelete) return;

    const success = await deleteSubject(subjectToDelete.id);
    if (success) {
      toast({ title: 'Subject deleted successfully' });
      loadSubjects();
    } else {
      toast({ title: 'Failed to delete subject', variant: 'destructive' });
    }
    setDeleteDialogOpen(false);
    setSubjectToDelete(null);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Button variant="outline" size="icon" onClick={() => navigate(-1)} className="shrink-0">
            <ArrowLeft className="h-4 w-4" />
          </Button>

          <div>
            <h1 className="text-3xl font-bold">Subjects Management</h1>
            <p className="text-muted-foreground">Manage your course subjects</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => handleOpenDialog()}>
                <Plus className="h-4 w-4 mr-2" />
                Add Subject
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingSubject ? 'Edit Subject' : 'Add New Subject'}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center justify-between bg-muted/30 p-2 rounded-lg border border-dashed border-primary/20">
                  <div className="flex items-center gap-2">
                    <Languages className="h-4 w-4 text-primary" />
                    <span className="text-xs font-bold uppercase tracking-widest opacity-70">Translation Mode</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <Switch 
                        id="auto-translate" 
                        checked={autoTranslate} 
                        onCheckedChange={setAutoTranslate}
                      />
                      <Label htmlFor="auto-translate" className="text-[10px] font-bold uppercase cursor-pointer">Auto</Label>
                    </div>
                    <Button 
                      type="button" 
                      variant="ghost" 
                      size="sm" 
                      onClick={handleManualTranslate}
                      disabled={translating || !formData.title}
                      className="h-7 text-[10px] font-bold uppercase tracking-tighter"
                    >
                      {translating ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <Languages className="h-3 w-3 mr-1" />}
                      Force Translate
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="title">General Title (Type in English/Hinglish)</Label>
                  <div className="flex gap-2">
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      onBlur={handleTitleBlur}
                      placeholder="e.g., Biology Padho"
                      required
                    />
                    <VoiceInput
                      onTranscript={(text) => {
                        const newTitle = formData.title + ' ' + text;
                        setFormData({ ...formData, title: newTitle });
                        // Trigger translation after voice input
                        if (autoTranslate) {
                          setTimeout(() => handleManualTranslate(), 500);
                        }
                      }}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="title_hi">Hindi Title (Typing enabled)</Label>
                    <div className="flex gap-2">
                      <HindiInput
                        id="title_hi"
                        value={formData.title_hi}
                        onChange={(val) => setFormData({ ...formData, title_hi: val })}
                        className="flex-1"
                      />
                      <VoiceInput
                        language="hi-IN"
                        onTranscript={(text) => setFormData({ ...formData, title_hi: formData.title_hi + ' ' + text })}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="title_en">English Title</Label>
                    <div className="flex gap-2">
                      <Input
                        id="title_en"
                        value={formData.title_en}
                        onChange={(e) => setFormData({ ...formData, title_en: e.target.value })}
                      />
                      <VoiceInput
                        onTranscript={(text) => setFormData({ ...formData, title_en: formData.title_en + ' ' + text })}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="title_hinglish">Hinglish Title</Label>
                    <div className="flex gap-2">
                      <Input
                        id="title_hinglish"
                        value={formData.title_hinglish}
                        onChange={(e) => setFormData({ ...formData, title_hinglish: e.target.value })}
                      />
                      <VoiceInput
                        onTranscript={(text) => setFormData({ ...formData, title_hinglish: formData.title_hinglish + ' ' + text })}
                      />
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">General Description</Label>
                  <div className="flex gap-2">
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      rows={2}
                    />
                    <VoiceInput
                      onTranscript={(text) => setFormData({ ...formData, description: formData.description + ' ' + text })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="description_hi">Hindi Description (Typing enabled)</Label>
                    <div className="flex gap-2">
                      <HindiInput
                        type="textarea"
                        id="description_hi"
                        value={formData.description_hi}
                        onChange={(val) => setFormData({ ...formData, description_hi: val })}
                        className="min-h-[60px]"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description_en">English Description</Label>
                    <Textarea
                      id="description_en"
                      value={formData.description_en}
                      onChange={(e) => setFormData({ ...formData, description_en: e.target.value })}
                      className="min-h-[60px]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description_hinglish">Hinglish Description</Label>
                    <Textarea
                      id="description_hinglish"
                      value={formData.description_hinglish}
                      onChange={(e) => setFormData({ ...formData, description_hinglish: e.target.value })}
                      className="min-h-[60px]"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="display_order">Display Order</Label>
                  <Input
                    id="display_order"
                    type="number"
                    value={formData.display_order}
                    onChange={(e) => setFormData({ ...formData, display_order: parseInt(e.target.value) })}
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="is_enabled"
                    checked={formData.is_enabled}
                    onCheckedChange={(checked) => setFormData({ ...formData, is_enabled: checked })}
                  />
                  <Label htmlFor="is_enabled">Enabled</Label>
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">
                    {editingSubject ? 'Update' : 'Create'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {loading ? (
            <p>Loading...</p>
          ) : subjects.length === 0 ? (
            <Card className="col-span-full">
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">No subjects yet. Create your first subject!</p>
              </CardContent>
            </Card>
          ) : (
            subjects.map((subject) => (
              <Card key={subject.id} className="hover:shadow-hover transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="truncate">{subject.title}</span>
                    {!subject.is_enabled && (
                      <span className="text-xs bg-muted px-2 py-1 rounded">Disabled</span>
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {subject.description && (
                    <p className="text-sm text-muted-foreground line-clamp-2">{subject.description}</p>
                  )}
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => navigate(`/admin/subjects/${subject.id}/chapters`)}
                    >
                      <FolderOpen className="h-4 w-4 mr-1" />
                      Chapters
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleOpenDialog(subject)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSubjectToDelete(subject);
                        setDeleteDialogOpen(true);
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Subject</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{subjectToDelete?.title}"? This will also delete all chapters, topics, videos, and PDFs under this subject.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
}
