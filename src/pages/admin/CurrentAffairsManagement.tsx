import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { Loader2, Plus, Pencil, Trash2, Calendar, Eye, EyeOff, X, Upload, Image as ImageIcon } from 'lucide-react';
import { getAllCurrentAffairs, createCurrentAffair, updateCurrentAffair, deleteCurrentAffair } from '@/db/api';
import type { DailyCurrentAffair } from '@/types/types';
import { format } from 'date-fns';
import { useSupabaseUpload } from '@/hooks/use-supabase-upload';
import { supabase } from '@/db/supabase';
import { BackButton } from '@/components/common/BackButton';

export default function CurrentAffairsManagement() {
  const { user } = useAuth();
  const [affairs, setAffairs] = useState<DailyCurrentAffair[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingAffair, setEditingAffair] = useState<DailyCurrentAffair | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    image_url: '',
    images: [] as string[],
    is_enabled: true,
  });
  const [submitting, setSubmitting] = useState(false);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    loadAffairs();
  }, []);

  const loadAffairs = async () => {
    setLoading(true);
    const data = await getAllCurrentAffairs();
    setAffairs(data);
    setLoading(false);
  };

  const handleOpenDialog = (affair?: DailyCurrentAffair) => {
    if (affair) {
      setEditingAffair(affair);
      setFormData({
        title: affair.title,
        content: affair.content,
        image_url: affair.image_url || '',
        images: affair.images || [],
        is_enabled: affair.is_enabled,
      });
      setImagePreviews(affair.images || []);
    } else {
      setEditingAffair(null);
      setFormData({
        title: '',
        content: '',
        image_url: '',
        images: [],
        is_enabled: true,
      });
      setImagePreviews([]);
    }
    setImageFiles([]);
    setDialogOpen(true);
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    // Limit to 5 images
    const remainingSlots = 5 - imagePreviews.length;
    const filesToAdd = files.slice(0, remainingSlots);

    setImageFiles([...imageFiles, ...filesToAdd]);

    // Generate previews
    filesToAdd.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviews((prev) => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleRemoveImage = (index: number) => {
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
    setImageFiles((prev) => prev.filter((_, i) => i !== index));
    
    // Also remove from formData.images if it's an existing URL
    if (index < formData.images.length) {
      setFormData({
        ...formData,
        images: formData.images.filter((_, i) => i !== index),
      });
    }
  };

  const uploadImages = async (): Promise<string[]> => {
    if (imageFiles.length === 0) return formData.images;

    setUploading(true);
    const uploadedUrls: string[] = [...formData.images];

    try {
      for (const file of imageFiles) {
        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
        const filePath = `${fileName}`;

        const { data, error } = await supabase.storage
          .from('app-915j0x0mrvup_current_affairs_images')
          .upload(filePath, file, {
            cacheControl: '3600',
            upsert: false,
          });

        if (error) {
          console.error('Upload error:', error);
          toast.error(`Failed to upload ${file.name}`);
          continue;
        }

        const { data: { publicUrl } } = supabase.storage
          .from('app-915j0x0mrvup_current_affairs_images')
          .getPublicUrl(filePath);

        uploadedUrls.push(publicUrl);
      }
    } catch (error) {
      console.error('Error uploading images:', error);
      toast.error('Failed to upload some images');
    } finally {
      setUploading(false);
    }

    return uploadedUrls;
  };

  const handleSubmit = async () => {
    if (!formData.title.trim() || !formData.content.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    setSubmitting(true);
    try {
      // Upload new images
      const uploadedImageUrls = await uploadImages();

      if (editingAffair) {
        const success = await updateCurrentAffair(editingAffair.id, {
          title: formData.title,
          content: formData.content,
          image_url: formData.image_url || null,
          images: uploadedImageUrls,
          is_enabled: formData.is_enabled,
        });
        if (success) {
          toast.success('Current affair updated successfully');
          loadAffairs();
          setDialogOpen(false);
        } else {
          toast.error('Failed to update current affair');
        }
      } else {
        const newAffair = await createCurrentAffair({
          title: formData.title,
          content: formData.content,
          image_url: formData.image_url || null,
          images: uploadedImageUrls,
          is_enabled: formData.is_enabled,
          posted_by: user?.id || null,
        });
        if (newAffair) {
          toast.success('Current affair created successfully');
          loadAffairs();
          setDialogOpen(false);
        } else {
          toast.error('Failed to create current affair');
        }
      }
    } catch (error) {
      console.error('Error saving current affair:', error);
      toast.error('An error occurred');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this post?')) return;

    const success = await deleteCurrentAffair(id);
    if (success) {
      toast.success('Current affair deleted successfully');
      loadAffairs();
    } else {
      toast.error('Failed to delete current affair');
    }
  };

  const toggleEnabled = async (affair: DailyCurrentAffair) => {
    const success = await updateCurrentAffair(affair.id, {
      is_enabled: !affair.is_enabled,
    });
    if (success) {
      toast.success(`Post ${!affair.is_enabled ? 'enabled' : 'disabled'}`);
      loadAffairs();
    } else {
      toast.error('Failed to update status');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <BackButton to="/admin" label="Back to Dashboard" />
      
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Daily Current Affairs</h1>
          <p className="text-muted-foreground">Manage daily updates and news</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => handleOpenDialog()}>
              <Plus className="h-4 w-4 mr-2" />
              Add Post
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editingAffair ? 'Edit Post' : 'Add New Post'}</DialogTitle>
              <DialogDescription>
                Create or update a daily current affairs post
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Enter post title"
                />
              </div>
              <div>
                <Label htmlFor="content">Content *</Label>
                <Textarea
                  id="content"
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="Enter post content"
                  rows={6}
                />
              </div>
              <div>
                <Label htmlFor="image_url">Image URL (optional)</Label>
                <Input
                  id="image_url"
                  value={formData.image_url}
                  onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                  placeholder="https://example.com/image.jpg"
                />
              </div>

              <div>
                <Label>Upload Images (Max 5)</Label>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageSelect}
                      disabled={imagePreviews.length >= 5}
                      className="cursor-pointer"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={imagePreviews.length >= 5}
                    >
                      <Upload className="h-4 w-4 mr-2" />
                      Select
                    </Button>
                  </div>

                  {imagePreviews.length > 0 && (
                    <div className="grid grid-cols-3 gap-3">
                      {imagePreviews.map((preview, index) => (
                        <div key={index} className="relative group">
                          <img
                            src={preview}
                            alt={`Preview ${index + 1}`}
                            className="w-full h-24 object-cover rounded-lg border"
                          />
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            className="absolute top-1 right-1 h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => handleRemoveImage(index)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}

                  {uploading && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Uploading images...
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="is_enabled"
                  checked={formData.is_enabled}
                  onCheckedChange={(checked) => setFormData({ ...formData, is_enabled: checked })}
                />
                <Label htmlFor="is_enabled">Enable post</Label>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSubmit} disabled={submitting || uploading}>
                {(submitting || uploading) && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                {editingAffair ? 'Update' : 'Create'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {affairs.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <p className="text-muted-foreground">No posts yet. Create your first post!</p>
            </CardContent>
          </Card>
        ) : (
          affairs.map((affair) => (
            <Card key={affair.id} className={!affair.is_enabled ? 'opacity-60' : ''}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="flex items-center gap-2">
                      {affair.title}
                      {!affair.is_enabled && (
                        <span className="text-xs bg-muted px-2 py-1 rounded">Disabled</span>
                      )}
                    </CardTitle>
                    <CardDescription className="flex items-center gap-2 mt-1">
                      <Calendar className="h-3 w-3" />
                      {format(new Date(affair.posted_at), 'PPp')}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => toggleEnabled(affair)}
                      title={affair.is_enabled ? 'Disable' : 'Enable'}
                    >
                      {affair.is_enabled ? (
                        <Eye className="h-4 w-4" />
                      ) : (
                        <EyeOff className="h-4 w-4" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleOpenDialog(affair)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(affair.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm whitespace-pre-wrap">{affair.content}</p>
                {affair.image_url && (
                  <div className="mt-4">
                    <img
                      src={affair.image_url}
                      alt={affair.title}
                      className="rounded-lg max-h-64 object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
