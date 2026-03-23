import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminLayout } from '@/components/layouts/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Plus, Edit, Trash2, Video, Radio, Upload, X } from 'lucide-react';
import {
  getAllLiveClassCategories,
  createLiveClassCategory,
  updateLiveClassCategory,
  deleteLiveClassCategory,
  getAllLiveClasses,
  createLiveClass,
  updateLiveClass,
  deleteLiveClass,
  getAllBatches,
  getAllProfiles,
} from '@/db/api';
import type { LiveVideoClassCategory, LiveVideoClass, LiveVideoClassWithCategory, ClassBatch, Profile } from '@/types/types';
import { format } from 'date-fns';
import { supabase } from '@/db/supabase';
import { useAuth } from '@/contexts/AuthContext';

export default function LiveClassesManagement() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<LiveVideoClassCategory[]>([]);
  const [liveClasses, setLiveClasses] = useState<LiveVideoClassWithCategory[]>([]);
  const [batches, setBatches] = useState<ClassBatch[]>([]);
  const [teachers, setTeachers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [classDialogOpen, setClassDialogOpen] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();

  const [categoryForm, setCategoryForm] = useState({
    id: '',
    name: '',
    description: '' as string | null,
    display_order: 0,
    is_enabled: true,
  });

  const [classForm, setClassForm] = useState({
    id: '',
    category_id: '',
    title: '',
    description: '',
    video_url: '',
    recorded_video_url: '',
    is_live: false,
    is_recorded: false,
    save_recording: false,
    is_paid: false,
    price: 0,
    scheduled_at: '',
    comments_enabled: true,
    is_enabled: true,
    assigned_to_all: true,
    batch_id: '',
    teacher_id: '',
  });

  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [videoFile, setVideoFile] = useState<File | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const [categoriesData, classesData, batchesData, profiles] = await Promise.all([
      getAllLiveClassCategories(),
      getAllLiveClasses(),
      getAllBatches(),
      getAllProfiles()
    ]);
    setCategories(categoriesData);
    setLiveClasses(classesData);
    setBatches(batchesData);
    setTeachers(profiles.filter(p => p.role === 'admin' || p.role === 'co-admin'));
    setLoading(false);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!categoryForm.name || !categoryForm.name.trim()) {
      toast({ 
        title: 'Validation Error', 
        description: 'Please enter category name',
        variant: 'destructive'
      });
      return;
    }
    
    try {
      if (categoryForm.id) {
        // Update existing category
        const success = await updateLiveClassCategory(categoryForm.id, categoryForm);
        if (success) {
          toast({ title: 'Success', description: 'Category updated successfully' });
          setCategoryDialogOpen(false);
          resetCategoryForm();
          await loadData();
        } else {
          toast({ 
            title: 'Error', 
            description: 'Failed to update category',
            variant: 'destructive'
          });
        }
      } else {
        // Create new category - remove id field to avoid UUID error
        const { id, ...categoryData } = categoryForm;
        const result = await createLiveClassCategory(categoryData);
        if (result) {
          toast({ title: 'Success', description: 'Category created!' });
          setCategoryDialogOpen(false);
          resetCategoryForm();
          await loadData();
        }
      }
    } catch (error: any) {
      console.error('Error saving category:', error);
      
      // Handle specific error types
      const errorMessage = error?.message || 'An unexpected error occurred';
      
      if (errorMessage.includes('Permission denied') || errorMessage.includes('42501')) {
        toast({ 
          title: 'Permission Denied', 
          description: 'You do not have permission to create category. Contact admin.',
          variant: 'destructive'
        });
      } else if (errorMessage.includes('already exists') || errorMessage.includes('23505')) {
        toast({ 
          title: 'Duplicate Category', 
          description: 'This category already exists. Use another name.',
          variant: 'destructive'
        });
      } else if (errorMessage.includes('uuid') || errorMessage.includes('22P02')) {
        toast({ 
          title: 'Invalid Data', 
          description: 'Please fill all fields correctly.',
          variant: 'destructive'
        });
      } else {
        toast({ 
          title: 'Error', 
          description: errorMessage,
          variant: 'destructive'
        });
      }
    }
  };

  const handleVideoUpload = async (file: File) => {
    if (!file) return;

    // Validate file type
    const validTypes = ['video/mp4', 'video/webm'];
    if (!validTypes.includes(file.type)) {
      toast({
        title: 'Invalid File Type',
        description: 'Please upload MP4 or WEBM video files only',
        variant: 'destructive',
      });
      return;
    }

    // Validate file size (max 500MB)
    const maxSize = 500 * 1024 * 1024; // 500MB
    if (file.size > maxSize) {
      toast({
        title: 'File Too Large',
        description: 'Video file must be less than 500MB',
        variant: 'destructive',
      });
      return;
    }

    setUploadingVideo(true);

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `${fileName}`;

      const { data, error } = await supabase.storage
        .from('app-915j0x0mrvup_live_class_videos')
        .upload(filePath, file);

      if (error) {
        console.error('Upload error:', error);
        toast({
          title: 'Upload Failed',
          description: error.message || 'Failed to upload video',
          variant: 'destructive',
        });
        return;
      }

      const { data: urlData } = supabase.storage
        .from('app-915j0x0mrvup_live_class_videos')
        .getPublicUrl(filePath);

      setClassForm({ ...classForm, recorded_video_url: urlData.publicUrl });
      setVideoFile(file);

      toast({
        title: 'Success',
        description: 'Video uploaded successfully',
      });
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: 'Upload Failed',
        description: 'An unexpected error occurred',
        variant: 'destructive',
      });
    } finally {
      setUploadingVideo(false);
    }
  };

  const handleRemoveVideo = () => {
    setClassForm({ ...classForm, recorded_video_url: '' });
    setVideoFile(null);
  };

  const handleSaveClass = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!classForm.category_id || !classForm.category_id.trim()) {
      toast({ 
        title: 'Validation Error', 
        description: 'Please select a category',
        variant: 'destructive'
      });
      return;
    }
    
    if (!classForm.title || !classForm.title.trim()) {
      toast({ 
        title: 'Validation Error', 
        description: 'Please enter a title',
        variant: 'destructive'
      });
      return;
    }
    
    try {
      // Data normalization for batch_id and assigned_to_all
      const normalizedBatchId = classForm.batch_id === 'null' || !classForm.batch_id ? null : classForm.batch_id;
      const normalizedTeacherId = classForm.teacher_id === 'null' || !classForm.teacher_id ? user?.id : classForm.teacher_id;
      
      const classData = {
        ...classForm,
        batch_id: normalizedBatchId,
        teacher_id: normalizedTeacherId,
        assigned_to_all: normalizedBatchId ? false : classForm.assigned_to_all,
        scheduled_at: classForm.scheduled_at || null,
        started_at: null,
        ended_at: null,
        stream_session_id: null,
        price: Number(classForm.price),
      };

      if (classForm.id) {
        const success = await updateLiveClass(classForm.id, classData);
        if (success) {
          toast({ title: 'Success', description: 'Live class updated successfully' });
          setClassDialogOpen(false);
          resetClassForm();
          loadData();
        } else {
          toast({ 
            title: 'Error', 
            description: 'Failed to update live class',
            variant: 'destructive'
          });
        }
      } else {
        const result = await createLiveClass(classData);
        if (result) {
          toast({ title: 'Success', description: 'Live class created successfully' });
          setClassDialogOpen(false);
          resetClassForm();
          loadData();
        } else {
          toast({ 
            title: 'Error', 
            description: 'Failed to create live class',
            variant: 'destructive'
          });
        }
      }
    } catch (error: any) {
      console.error('Error saving live class:', error);
      toast({ 
        title: 'Error', 
        description: error.message || 'Failed to save live class',
        variant: 'destructive'
      });
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm('Delete this category? All associated live classes will also be deleted.')) return;
    
    const success = await deleteLiveClassCategory(id);
    if (success) {
      toast({ title: 'Success', description: 'Category deleted successfully' });
      loadData();
    }
  };

  const handleDeleteClass = async (id: string) => {
    if (!confirm('Delete this live class?')) return;
    
    const success = await deleteLiveClass(id);
    if (success) {
      toast({ title: 'Success', description: 'Live class deleted successfully' });
      loadData();
    }
  };

  const resetCategoryForm = () => {
    setCategoryForm({
      id: '',
      name: '',
      description: '' as string | null,
      display_order: 0,
      is_enabled: true,
    });
  };

  const resetClassForm = () => {
    setClassForm({
      id: '',
      category_id: '',
      title: '',
      description: '',
      video_url: '',
      recorded_video_url: '',
      is_live: false,
      is_recorded: false,
      save_recording: false,
      is_paid: false,
      price: 0,
      scheduled_at: '',
      comments_enabled: true,
      is_enabled: true,
      assigned_to_all: true,
      batch_id: '',
      teacher_id: '',
    });
    setVideoFile(null);
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Video className="h-8 w-8" />
              Live Video Classes Management
            </h1>
            <p className="text-muted-foreground mt-1">
              Manage categories and live video classes
            </p>
          </div>
        </div>

        <Tabs defaultValue="classes" className="space-y-4">
          <TabsList>
            <TabsTrigger value="classes">Live Classes</TabsTrigger>
            <TabsTrigger value="categories">Categories</TabsTrigger>
          </TabsList>

          <TabsContent value="classes" className="space-y-4">
            <div className="flex justify-end">
              <Dialog open={classDialogOpen} onOpenChange={setClassDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={resetClassForm}>
                    <Plus className="mr-2 h-4 w-4" />
                    Create Live Class
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>
                      {classForm.id ? 'Edit Live Class' : 'Create Live Class'}
                    </DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleSaveClass} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="category">Category *</Label>
                        <Select
                          value={classForm.category_id}
                          onValueChange={(value) => setClassForm({ ...classForm, category_id: value })}
                          required
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent>
                            {categories.map((category) => (
                              <SelectItem key={category.id} value={category.id}>
                                {category.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="batch">Assign to Batch</Label>
                        <Select
                          value={classForm.batch_id}
                          onValueChange={(value) => setClassForm({ ...classForm, batch_id: value })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="All Students" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="null">All Students (Global)</SelectItem>
                            {batches.map((batch) => (
                              <SelectItem key={batch.id} value={batch.id}>
                                {batch.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="teacher">Teacher (Co-Admin) *</Label>
                      <Select
                        value={classForm.teacher_id}
                        onValueChange={(value) => setClassForm({ ...classForm, teacher_id: value })}
                        required
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select Teacher" />
                        </SelectTrigger>
                        <SelectContent>
                          {teachers.map((teacher) => (
                            <SelectItem key={teacher.id} value={teacher.id}>
                              {teacher.username}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>


                    <div>
                      <Label htmlFor="title">Title *</Label>
                      <Input
                        id="title"
                        value={classForm.title}
                        onChange={(e) => setClassForm({ ...classForm, title: e.target.value })}
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        value={classForm.description}
                        onChange={(e) => setClassForm({ ...classForm, description: e.target.value })}
                        rows={3}
                      />
                    </div>

                    <div>
                      <Label htmlFor="video_url">Video URL (YouTube/Embed)</Label>
                      <Input
                        id="video_url"
                        value={classForm.video_url}
                        onChange={(e) => setClassForm({ ...classForm, video_url: e.target.value })}
                        placeholder="https://youtube.com/watch?v=..."
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Upload Recorded Video (Optional)</Label>
                      <div className="text-sm text-muted-foreground mb-2">
                        Upload MP4 or WEBM video file (max 500MB). This will play inside the app.
                      </div>
                      
                      {classForm.recorded_video_url ? (
                        <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                          <Video className="h-5 w-5 text-primary" />
                          <span className="text-sm flex-1">
                            {videoFile?.name || 'Recorded video uploaded'}
                          </span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={handleRemoveVideo}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <Input
                            type="file"
                            accept="video/mp4,video/webm"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleVideoUpload(file);
                            }}
                            disabled={uploadingVideo}
                          />
                          {uploadingVideo && (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          )}
                        </div>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="scheduled_at">Scheduled Date & Time</Label>
                      <Input
                        id="scheduled_at"
                        type="datetime-local"
                        value={classForm.scheduled_at}
                        onChange={(e) => setClassForm({ ...classForm, scheduled_at: e.target.value })}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex items-center space-x-2">
                        <Switch
                          id="is_live"
                          checked={classForm.is_live}
                          onCheckedChange={(checked) => setClassForm({ ...classForm, is_live: checked })}
                        />
                        <Label htmlFor="is_live">Currently Live</Label>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Switch
                          id="is_recorded"
                          checked={classForm.is_recorded}
                          onCheckedChange={(checked) => setClassForm({ ...classForm, is_recorded: checked })}
                        />
                        <Label htmlFor="is_recorded">Recorded</Label>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Switch
                          id="save_recording"
                          checked={classForm.save_recording}
                          onCheckedChange={(checked) => setClassForm({ ...classForm, save_recording: checked })}
                        />
                        <Label htmlFor="save_recording">Save Recording</Label>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Switch
                          id="is_paid"
                          checked={classForm.is_paid}
                          onCheckedChange={(checked) => setClassForm({ ...classForm, is_paid: checked })}
                        />
                        <Label htmlFor="is_paid">Paid Content</Label>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Switch
                          id="comments_enabled"
                          checked={classForm.comments_enabled}
                          onCheckedChange={(checked) => setClassForm({ ...classForm, comments_enabled: checked })}
                        />
                        <Label htmlFor="comments_enabled">Enable Comments</Label>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Switch
                          id="is_enabled"
                          checked={classForm.is_enabled}
                          onCheckedChange={(checked) => setClassForm({ ...classForm, is_enabled: checked })}
                        />
                        <Label htmlFor="is_enabled">Enabled</Label>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Switch
                          id="assigned_to_all"
                          checked={classForm.assigned_to_all}
                          onCheckedChange={(checked) => setClassForm({ ...classForm, assigned_to_all: checked })}
                        />
                        <Label htmlFor="assigned_to_all">Assign to All</Label>
                      </div>
                    </div>

                    {classForm.is_paid && (
                      <div>
                        <Label htmlFor="price">Price (₹)</Label>
                        <Input
                          id="price"
                          type="number"
                          min="0"
                          step="0.01"
                          value={classForm.price}
                          onChange={(e) => setClassForm({ ...classForm, price: parseFloat(e.target.value) || 0 })}
                        />
                      </div>
                    )}

                    <div className="flex justify-end gap-2">
                      <Button type="button" variant="outline" onClick={() => setClassDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button type="submit">Save</Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Live Classes</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Scheduled</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {liveClasses.map((liveClass) => (
                      <TableRow key={liveClass.id}>
                        <TableCell className="font-medium">{liveClass.title}</TableCell>
                        <TableCell>{liveClass.category?.name}</TableCell>
                        <TableCell>
                          <div className="flex gap-1 flex-wrap">
                            {liveClass.is_live && (
                              <Badge variant="destructive" className="gap-1">
                                <Radio className="h-3 w-3" />
                                LIVE
                              </Badge>
                            )}
                            {liveClass.is_recorded && <Badge variant="secondary">Recorded</Badge>}
                            {liveClass.is_paid && <Badge variant="outline">Paid</Badge>}
                            {!liveClass.is_enabled && <Badge variant="secondary">Disabled</Badge>}
                          </div>
                        </TableCell>
                        <TableCell>
                          {liveClass.scheduled_at
                            ? format(new Date(liveClass.scheduled_at), 'MMM d, yyyy h:mm a')
                            : '-'}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            {/* Go Live Button - Show for enabled classes that are not currently live */}
                            {liveClass.is_enabled && !liveClass.is_live && (
                              <Button
                                size="sm"
                                variant="default"
                                className="gap-1 bg-red-600 hover:bg-red-700"
                                onClick={() => navigate(`/admin/live-classes/${liveClass.id}/broadcast`)}
                              >
                                <Radio className="h-4 w-4" />
                                GO LIVE
                              </Button>
                            )}
                            {/* Show LIVE badge if currently live */}
                            {liveClass.is_live && (
                              <Badge variant="destructive" className="animate-pulse">
                                🔴 LIVE NOW
                              </Badge>
                            )}
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setClassForm({
                                  id: liveClass.id,
                                  category_id: liveClass.category_id,
                                  title: liveClass.title,
                                  description: liveClass.description || '',
                                  video_url: liveClass.video_url || '',
                                  recorded_video_url: liveClass.recorded_video_url || '',
                                  is_live: liveClass.is_live,
                                  is_recorded: liveClass.is_recorded,
                                  save_recording: liveClass.save_recording,
                                  is_paid: liveClass.is_paid,
                                  price: liveClass.price,
                                  scheduled_at: liveClass.scheduled_at
                                    ? new Date(liveClass.scheduled_at).toISOString().slice(0, 16)
                                    : '',
                                  comments_enabled: liveClass.comments_enabled,
                                  is_enabled: liveClass.is_enabled,
                                  assigned_to_all: liveClass.assigned_to_all,
                                   batch_id: liveClass.batch_id || '',
                                   teacher_id: liveClass.teacher_id || '',

                                });
                                setClassDialogOpen(true);
                              }}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleDeleteClass(liveClass.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="categories" className="space-y-4">
            <div className="flex justify-end">
              <Dialog open={categoryDialogOpen} onOpenChange={setCategoryDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={resetCategoryForm}>
                    <Plus className="mr-2 h-4 w-4" />
                    Create Category
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>
                      {categoryForm.id ? 'Edit Category' : 'Create Category'}
                    </DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleSaveCategory} className="space-y-4">
                    <div>
                      <Label htmlFor="name">Name *</Label>
                      <Input
                        id="name"
                        value={categoryForm.name}
                        onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="cat_description">Description</Label>
                      <Textarea
                        id="cat_description"
                        value={categoryForm.description || ''}
                        onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                        rows={3}
                      />
                    </div>

                    <div>
                      <Label htmlFor="display_order">Display Order</Label>
                      <Input
                        id="display_order"
                        type="number"
                        value={categoryForm.display_order}
                        onChange={(e) =>
                          setCategoryForm({ ...categoryForm, display_order: parseInt(e.target.value) || 0 })
                        }
                      />
                    </div>

                    <div className="flex items-center space-x-2">
                      <Switch
                        id="cat_is_enabled"
                        checked={categoryForm.is_enabled}
                        onCheckedChange={(checked) => setCategoryForm({ ...categoryForm, is_enabled: checked })}
                      />
                      <Label htmlFor="cat_is_enabled">Enabled</Label>
                    </div>

                    <div className="flex justify-end gap-2">
                      <Button type="button" variant="outline" onClick={() => setCategoryDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button type="submit">Save</Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Categories</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Order</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {categories.map((category) => (
                      <TableRow key={category.id}>
                        <TableCell className="font-medium">{category.name}</TableCell>
                        <TableCell>{category.description || '-'}</TableCell>
                        <TableCell>{category.display_order}</TableCell>
                        <TableCell>
                          <Badge variant={category.is_enabled ? 'default' : 'secondary'}>
                            {category.is_enabled ? 'Enabled' : 'Disabled'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setCategoryForm(category);
                                setCategoryDialogOpen(true);
                              }}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleDeleteCategory(category.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}
