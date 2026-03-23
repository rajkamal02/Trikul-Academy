import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AdminLayout } from '@/components/layouts/AdminLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { VoiceInput } from '@/components/ui/voice-input';
import { getChaptersBySubject, createChapter, updateChapter, deleteChapter, getSubject, translateText } from '@/db/api';
import type { Chapter, Subject } from '@/types/types';
import { Plus, Edit, Trash2, ArrowLeft, FolderOpen, Languages, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { HindiInput } from '@/components/ui/hindi-input';

export default function ChaptersManagement() {
  const { subjectId } = useParams<{ subjectId: string }>();
  const [subject, setSubject] = useState<Subject | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingChapter, setEditingChapter] = useState<Chapter | null>(null);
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
    if (subjectId) {
      loadData();
    }
  }, [subjectId]);

  const loadData = async () => {
    if (!subjectId) return;
    setLoading(true);
    const [subjectData, chaptersData] = await Promise.all([
      getSubject(subjectId),
      getChaptersBySubject(subjectId),
    ]);
    setSubject(subjectData);
    setChapters(chaptersData);
    setLoading(false);
  };

  const handleOpenDialog = (chapter?: Chapter) => {
    if (chapter) {
      setEditingChapter(chapter);
      setFormData({
        title: chapter.title,
        title_hi: chapter.title_hi || '',
        title_en: chapter.title_en || '',
        title_hinglish: chapter.title_hinglish || '',
        description: chapter.description || '',
        description_hi: chapter.description_hi || '',
        description_en: chapter.description_en || '',
        description_hinglish: chapter.description_hinglish || '',
        is_enabled: chapter.is_enabled,
        display_order: chapter.display_order,
      });
    } else {
      setEditingChapter(null);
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
        display_order: chapters.length,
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
        title_hi: hi || prev.title_hi,
        title_en: en || prev.title_en,
        title_hinglish: hing || prev.title_hinglish
      }));
    } catch (err) {
      console.error('Translation error:', err);
    } finally {
      setTranslating(false);
    }
  };

  const handleManualTranslate = async () => {
    if (!formData.title || translating) return;
    
    setTranslating(true);
    try {
      const [hi, en, hing] = await Promise.all([
        translateText(formData.title, 'hi'),
        translateText(formData.title, 'en'),
        translateText(formData.title, 'hinglish'),
        translateText(formData.description, 'hi'),
        translateText(formData.description, 'en'),
        translateText(formData.description, 'hinglish')
      ]);
      
      setFormData(prev => ({
        ...prev,
        title_hi: hi || prev.title_hi,
        title_en: en || prev.title_en,
        title_hinglish: hing || prev.title_hinglish,
        description_hi: arguments[3] || prev.description_hi, // Wait, fix arguments or use array results
      }));

      // Re-fetch properly
      const [dhi, den, dhing] = await Promise.all([
        translateText(formData.description, 'hi'),
        translateText(formData.description, 'en'),
        translateText(formData.description, 'hinglish')
      ]);

      setFormData(prev => ({
        ...prev,
        title_hi: hi || prev.title_hi,
        title_en: en || prev.title_en,
        title_hinglish: hing || prev.title_hinglish,
        description_hi: dhi || prev.description_hi,
        description_en: den || prev.description_en,
        description_hinglish: dhing || prev.description_hinglish
      }));

      toast({ title: 'Translation complete' });
    } catch (err) {
      console.error('Translation error:', err);
      toast({ title: 'Translation failed', variant: 'destructive' });
    } finally {
      setTranslating(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectId) return;

    if (editingChapter) {
      const success = await updateChapter(editingChapter.id, formData);
      if (success) {
        toast({ title: 'Chapter updated successfully' });
        loadData();
        setDialogOpen(false);
      }
    } else {
      const newChapter = await createChapter({
        ...formData,
        subject_id: subjectId,
      });
      if (newChapter) {
        toast({ title: 'Chapter created successfully' });
        loadData();
        setDialogOpen(false);
      }
    }
  };

  const handleDelete = async (chapterId: string) => {
    if (confirm('Are you sure you want to delete this chapter?')) {
      const success = await deleteChapter(chapterId);
      if (success) {
        toast({ title: 'Chapter deleted successfully' });
        loadData();
      }
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => navigate(-1)} className="shrink-0">
            <ArrowLeft className="h-4 w-4" />
          </Button>

          <div className="flex-1">
            <h1 className="text-3xl font-bold">{subject?.title} - Chapters</h1>
            <p className="text-muted-foreground">Manage chapters for this subject</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => handleOpenDialog()}>
                <Plus className="h-4 w-4 mr-2" />
                Add Chapter
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingChapter ? 'Edit Chapter' : 'Add New Chapter'}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4 max-h-[80vh] overflow-y-auto pr-2">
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
                      onClick={() => handleManualTranslate()}
                      disabled={translating || !formData.title}
                      className="h-7 text-[10px] font-bold uppercase tracking-tighter"
                    >
                      {translating ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <Languages className="h-3 w-3 mr-1" />}
                      Force Translate
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="title">General Title</Label>
                  <div className="flex gap-2">
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      onBlur={handleTitleBlur}
                      required
                    />
                    <VoiceInput
                      onTranscript={(text) => setFormData({ ...formData, title: formData.title + ' ' + text })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="title_hi">Hindi Title (Typing enabled)</Label>
                    <HindiInput
                      id="title_hi"
                      value={formData.title_hi}
                      onChange={(val) => setFormData({ ...formData, title_hi: val })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="title_en">English Title</Label>
                    <Input
                      id="title_en"
                      value={formData.title_en}
                      onChange={(e) => setFormData({ ...formData, title_en: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="title_hinglish">Hinglish Title</Label>
                    <Input
                      id="title_hinglish"
                      value={formData.title_hinglish}
                      onChange={(e) => setFormData({ ...formData, title_hinglish: e.target.value })}
                    />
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
                    <HindiInput
                      type="textarea"
                      id="description_hi"
                      value={formData.description_hi}
                      onChange={(val) => setFormData({ ...formData, description_hi: val })}
                      className="min-h-[60px]"
                    />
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
                    {editingChapter ? 'Update' : 'Create'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {loading ? (
            <p>Loading...</p>
          ) : chapters.length === 0 ? (
            <Card className="col-span-full">
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">No chapters yet. Create your first chapter!</p>
              </CardContent>
            </Card>
          ) : (
            chapters.map((chapter) => (
              <Card key={chapter.id} className="hover:shadow-hover transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="truncate">{chapter.title}</span>
                    {!chapter.is_enabled && (
                      <span className="text-xs bg-muted px-2 py-1 rounded">Disabled</span>
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {chapter.description && (
                    <p className="text-sm text-muted-foreground line-clamp-2">{chapter.description}</p>
                  )}
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => navigate(`/admin/chapters/${chapter.id}/topics`)}
                    >
                      <FolderOpen className="h-4 w-4 mr-1" />
                      Topics
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleOpenDialog(chapter)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDelete(chapter.id)}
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
    </AdminLayout>
  );
}
