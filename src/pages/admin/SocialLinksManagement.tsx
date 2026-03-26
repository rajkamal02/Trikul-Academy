import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { Loader2, Plus, Pencil, Trash2, Link as LinkIcon, FolderOpen } from 'lucide-react';
import {
  getAllSocialCategories,
  createSocialCategory,
  updateSocialCategory,
  deleteSocialCategory,
  createSocialLink,
  updateSocialLink,
  deleteSocialLink,
} from '@/db/api';
import type { SocialMediaCategory, SocialMediaLink, SocialMediaCategoryWithLinks } from '@/types/types';
import { BackButton } from '@/components/common/BackButton';

export default function SocialLinksManagement() {
  const [categories, setCategories] = useState<SocialMediaCategoryWithLinks[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [linkDialogOpen, setLinkDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<SocialMediaCategory | null>(null);
  const [editingLink, setEditingLink] = useState<SocialMediaLink | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');
  const [categoryFormData, setCategoryFormData] = useState({
    name: '',
    icon: '',
    display_order: 0,
    is_enabled: true,
  });
  const [linkFormData, setLinkFormData] = useState({
    category_id: '',
    title: '',
    url: '',
    description: '',
    display_order: 0,
    is_enabled: true,
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    setLoading(true);
    const data = await getAllSocialCategories();
    setCategories(data);
    setLoading(false);
  };

  const handleOpenCategoryDialog = (category?: SocialMediaCategory) => {
    if (category) {
      setEditingCategory(category);
      setCategoryFormData({
        name: category.name,
        icon: category.icon || '',
        display_order: category.display_order,
        is_enabled: category.is_enabled,
      });
    } else {
      setEditingCategory(null);
      setCategoryFormData({
        name: '',
        icon: '',
        display_order: categories.length,
        is_enabled: true,
      });
    }
    setCategoryDialogOpen(true);
  };

  const handleOpenLinkDialog = (categoryId: string, link?: SocialMediaLink) => {
    setSelectedCategoryId(categoryId);
    if (link) {
      setEditingLink(link);
      setLinkFormData({
        category_id: link.category_id,
        title: link.title,
        url: link.url,
        description: link.description || '',
        display_order: link.display_order,
        is_enabled: link.is_enabled,
      });
    } else {
      setEditingLink(null);
      const category = categories.find((c) => c.id === categoryId);
      setLinkFormData({
        category_id: categoryId,
        title: '',
        url: '',
        description: '',
        display_order: category?.links?.length || 0,
        is_enabled: true,
      });
    }
    setLinkDialogOpen(true);
  };

  const handleSubmitCategory = async () => {
    if (!categoryFormData.name.trim()) {
      toast.error('Please enter category name');
      return;
    }

    setSubmitting(true);
    try {
      if (editingCategory) {
        const success = await updateSocialCategory(editingCategory.id, categoryFormData);
        if (success) {
          toast.success('Category updated successfully');
          loadCategories();
          setCategoryDialogOpen(false);
        } else {
          toast.error('Failed to update category');
        }
      } else {
        const newCategory = await createSocialCategory(categoryFormData);
        if (newCategory) {
          toast.success('Category created successfully');
          loadCategories();
          setCategoryDialogOpen(false);
        } else {
          toast.error('Failed to create category');
        }
      }
    } catch (error) {
      console.error('Error saving category:', error);
      toast.error('An error occurred');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitLink = async () => {
    if (!linkFormData.title.trim() || !linkFormData.url.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    setSubmitting(true);
    try {
      if (editingLink) {
        const success = await updateSocialLink(editingLink.id, linkFormData);
        if (success) {
          toast.success('Link updated successfully');
          loadCategories();
          setLinkDialogOpen(false);
        } else {
          toast.error('Failed to update link');
        }
      } else {
        const newLink = await createSocialLink(linkFormData);
        if (newLink) {
          toast.success('Link created successfully');
          loadCategories();
          setLinkDialogOpen(false);
        } else {
          toast.error('Failed to create link');
        }
      }
    } catch (error) {
      console.error('Error saving link:', error);
      toast.error('An error occurred');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm('Are you sure? This will delete all links in this category.')) return;

    const success = await deleteSocialCategory(id);
    if (success) {
      toast.success('Category deleted successfully');
      loadCategories();
    } else {
      toast.error('Failed to delete category');
    }
  };

  const handleDeleteLink = async (id: string) => {
    if (!confirm('Are you sure you want to delete this link?')) return;

    const success = await deleteSocialLink(id);
    if (success) {
      toast.success('Link deleted successfully');
      loadCategories();
    } else {
      toast.error('Failed to delete link');
    }
  };

  const toggleCategoryEnabled = async (category: SocialMediaCategory) => {
    const success = await updateSocialCategory(category.id, {
      is_enabled: !category.is_enabled,
    });
    if (success) {
      toast.success(`Category ${!category.is_enabled ? 'enabled' : 'disabled'}`);
      loadCategories();
    } else {
      toast.error('Failed to update status');
    }
  };

  const toggleLinkEnabled = async (link: SocialMediaLink) => {
    const success = await updateSocialLink(link.id, {
      is_enabled: !link.is_enabled,
    });
    if (success) {
      toast.success(`Link ${!link.is_enabled ? 'enabled' : 'disabled'}`);
      loadCategories();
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
          <h1 className="text-3xl font-bold">Social Media Links</h1>
          <p className="text-muted-foreground">Manage official social media links</p>
        </div>
        <Dialog open={categoryDialogOpen} onOpenChange={setCategoryDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => handleOpenCategoryDialog()}>
              <Plus className="h-4 w-4 mr-2" />
              Add Category
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingCategory ? 'Edit Category' : 'Add New Category'}</DialogTitle>
              <DialogDescription>
                Create or update a social media category
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="cat_name">Category Name *</Label>
                <Input
                  id="cat_name"
                  value={categoryFormData.name}
                  onChange={(e) => setCategoryFormData({ ...categoryFormData, name: e.target.value })}
                  placeholder="e.g., WhatsApp, YouTube"
                />
              </div>
              <div>
                <Label htmlFor="cat_icon">Icon (emoji)</Label>
                <Input
                  id="cat_icon"
                  value={categoryFormData.icon}
                  onChange={(e) => setCategoryFormData({ ...categoryFormData, icon: e.target.value })}
                  placeholder="e.g., 💬 📺 📷"
                />
              </div>
              <div>
                <Label htmlFor="cat_order">Display Order</Label>
                <Input
                  id="cat_order"
                  type="number"
                  value={categoryFormData.display_order}
                  onChange={(e) => setCategoryFormData({ ...categoryFormData, display_order: Number.parseInt(e.target.value) })}
                />
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  id="cat_enabled"
                  checked={categoryFormData.is_enabled}
                  onCheckedChange={(checked) => setCategoryFormData({ ...categoryFormData, is_enabled: checked })}
                />
                <Label htmlFor="cat_enabled">Enable category</Label>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setCategoryDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSubmitCategory} disabled={submitting}>
                {submitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                {editingCategory ? 'Update' : 'Create'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue={categories[0]?.id} className="w-full">
        <TabsList className="w-full justify-start overflow-x-auto">
          {categories.map((category) => (
            <TabsTrigger key={category.id} value={category.id}>
              {category.icon} {category.name}
            </TabsTrigger>
          ))}
        </TabsList>

        {categories.map((category) => (
          <TabsContent key={category.id} value={category.id} className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      {category.icon} {category.name}
                      {!category.is_enabled && (
                        <span className="text-xs bg-muted px-2 py-1 rounded">Disabled</span>
                      )}
                    </CardTitle>
                    <CardDescription>{category.link_count || 0} links</CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toggleCategoryEnabled(category)}
                    >
                      {category.is_enabled ? 'Disable' : 'Enable'}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleOpenCategoryDialog(category)}
                    >
                      <Pencil className="h-4 w-4 mr-2" />
                      Edit
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDeleteCategory(category.id)}
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </Button>
                  </div>
                </div>
              </CardHeader>
            </Card>

            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Links</h3>
              <Dialog open={linkDialogOpen} onOpenChange={setLinkDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" onClick={() => handleOpenLinkDialog(category.id)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Link
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{editingLink ? 'Edit Link' : 'Add New Link'}</DialogTitle>
                    <DialogDescription>
                      Create or update a social media link
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="link_title">Title *</Label>
                      <Input
                        id="link_title"
                        value={linkFormData.title}
                        onChange={(e) => setLinkFormData({ ...linkFormData, title: e.target.value })}
                        placeholder="e.g., Official Channel"
                      />
                    </div>
                    <div>
                      <Label htmlFor="link_url">URL *</Label>
                      <Input
                        id="link_url"
                        value={linkFormData.url}
                        onChange={(e) => setLinkFormData({ ...linkFormData, url: e.target.value })}
                        placeholder="https://..."
                      />
                    </div>
                    <div>
                      <Label htmlFor="link_desc">Description</Label>
                      <Textarea
                        id="link_desc"
                        value={linkFormData.description}
                        onChange={(e) => setLinkFormData({ ...linkFormData, description: e.target.value })}
                        placeholder="Optional description"
                        rows={3}
                      />
                    </div>
                    <div>
                      <Label htmlFor="link_order">Display Order</Label>
                      <Input
                        id="link_order"
                        type="number"
                        value={linkFormData.display_order}
                        onChange={(e) => setLinkFormData({ ...linkFormData, display_order: Number.parseInt(e.target.value) })}
                      />
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="link_enabled"
                        checked={linkFormData.is_enabled}
                        onCheckedChange={(checked) => setLinkFormData({ ...linkFormData, is_enabled: checked })}
                      />
                      <Label htmlFor="link_enabled">Enable link</Label>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setLinkDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleSubmitLink} disabled={submitting}>
                      {submitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                      {editingLink ? 'Update' : 'Create'}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid gap-4">
              {category.links && category.links.length > 0 ? (
                category.links.map((link) => (
                  <Card key={link.id} className={!link.is_enabled ? 'opacity-60' : ''}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-base flex items-center gap-2">
                            <LinkIcon className="h-4 w-4" />
                            {link.title}
                            {!link.is_enabled && (
                              <span className="text-xs bg-muted px-2 py-1 rounded">Disabled</span>
                            )}
                          </CardTitle>
                          <CardDescription className="mt-1">
                            <a
                              href={link.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary hover:underline"
                            >
                              {link.url}
                            </a>
                          </CardDescription>
                          {link.description && (
                            <p className="text-sm text-muted-foreground mt-2">{link.description}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => toggleLinkEnabled(link)}
                          >
                            {link.is_enabled ? '👁️' : '🚫'}
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleOpenLinkDialog(category.id, link)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteLink(link.id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                  </Card>
                ))
              ) : (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-12">
                    <FolderOpen className="h-12 w-12 text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">No links yet. Add your first link!</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
