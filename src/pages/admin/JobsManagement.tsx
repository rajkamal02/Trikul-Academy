import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { AdminLayout } from '@/components/layouts/AdminLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Plus, Edit, Trash2, ExternalLink, Briefcase } from 'lucide-react';
import {
  getAllGovtJobCategories,
  getGovtJobItemsByCategory,
  createGovtJobCategory,
  updateGovtJobCategory,
  deleteGovtJobCategory,
  createGovtJobItem,
  updateGovtJobItem,
  deleteGovtJobItem,
  getWebsiteSetting,
  updateWebsiteSetting,
} from '@/db/api';
import type { GovtJobCategory, GovtJobItem } from '@/types/types';
import { Switch } from '@/components/ui/switch';

export default function JobsManagement() {
  const { user, profile } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();

  // Check permissions
  const hasPermission = 
    profile?.role === 'admin' || 
    (profile?.role === 'co-admin' && profile?.permissions?.can_manage_jobs);

  const [categories, setCategories] = useState<GovtJobCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<GovtJobCategory | null>(null);
  const [jobItems, setJobItems] = useState<GovtJobItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [moduleEnabled, setModuleEnabled] = useState(false);

  // Category dialog state
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<GovtJobCategory | null>(null);
  const [categoryForm, setCategoryForm] = useState({
    name_hi: '',
    name_en: '',
  });

  // Job item dialog state
  const [jobDialogOpen, setJobDialogOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<GovtJobItem | null>(null);
  const [jobForm, setJobForm] = useState({
    job_title_hi: '',
    job_title_en: '',
    official_link: '',
    publish_date: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedCategory) {
      loadJobItems(selectedCategory.id);
    }
  }, [selectedCategory]);

  async function loadData() {
    setLoading(true);
    try {
      const [categoriesData, settingValue] = await Promise.all([
        getAllGovtJobCategories(),
        getWebsiteSetting('enable_govt_jobs_module'),
      ]);
      setCategories(categoriesData);
      setModuleEnabled(settingValue === 'true');
      if (categoriesData.length > 0 && !selectedCategory) {
        setSelectedCategory(categoriesData[0]);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      toast({
        title: 'Error',
        description: 'Failed to load data',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }

  async function loadJobItems(categoryId: string) {
    try {
      const items = await getGovtJobItemsByCategory(categoryId);
      setJobItems(items);
    } catch (error) {
      console.error('Error loading job items:', error);
    }
  }

  async function handleToggleModule(enabled: boolean) {
    const success = await updateWebsiteSetting('enable_govt_jobs_module', enabled.toString());
    if (success) {
      setModuleEnabled(enabled);
      toast({
        title: 'Success',
        description: `Module ${enabled ? 'enabled' : 'disabled'} successfully`,
      });
    } else {
      toast({
        title: 'Error',
        description: 'Failed to update module status',
        variant: 'destructive',
      });
    }
  }

  function openCategoryDialog(category?: GovtJobCategory) {
    if (category) {
      setEditingCategory(category);
      setCategoryForm({
        name_hi: category.name_hi,
        name_en: category.name_en,
      });
    } else {
      setEditingCategory(null);
      setCategoryForm({
        name_hi: '',
        name_en: '',
      });
    }
    setCategoryDialogOpen(true);
  }

  async function handleSaveCategory() {
    if (!categoryForm.name_hi && !categoryForm.name_en) {
      toast({
        title: 'Error',
        description: 'Please provide at least one name (Hindi or English)',
        variant: 'destructive',
      });
      return;
    }

    try {
      if (editingCategory) {
        const success = await updateGovtJobCategory(editingCategory.id, categoryForm);
        if (success) {
          toast({ title: 'Success', description: 'Category updated successfully' });
          loadData();
          setCategoryDialogOpen(false);
        }
      } else {
        const newCategory = await createGovtJobCategory(categoryForm);
        if (newCategory) {
          toast({ title: 'Success', description: 'Category created successfully' });
          loadData();
          setCategoryDialogOpen(false);
        }
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to save category',
        variant: 'destructive',
      });
    }
  }

  async function handleDeleteCategory(id: string) {
    if (!confirm('Are you sure you want to delete this category? All jobs under it will be deleted.')) {
      return;
    }

    const success = await deleteGovtJobCategory(id);
    if (success) {
      toast({ title: 'Success', description: 'Category deleted successfully' });
      if (selectedCategory?.id === id) {
        setSelectedCategory(null);
        setJobItems([]);
      }
      loadData();
    } else {
      toast({
        title: 'Error',
        description: 'Failed to delete category',
        variant: 'destructive',
      });
    }
  }

  function openJobDialog(job?: GovtJobItem) {
    if (!selectedCategory) {
      toast({
        title: 'Error',
        description: 'Please select a category first',
        variant: 'destructive',
      });
      return;
    }

    if (job) {
      setEditingJob(job);
      setJobForm({
        job_title_hi: job.job_title_hi || '',
        job_title_en: job.job_title_en || '',
        official_link: job.official_link,
        publish_date: job.publish_date,
      });
    } else {
      setEditingJob(null);
      setJobForm({
        job_title_hi: '',
        job_title_en: '',
        official_link: '',
        publish_date: new Date().toISOString().split('T')[0],
      });
    }
    setJobDialogOpen(true);
  }

  async function handleSaveJob() {
    if (!selectedCategory) return;

    if (!jobForm.job_title_hi && !jobForm.job_title_en) {
      toast({
        title: 'Error',
        description: 'Please provide at least one job title (Hindi or English)',
        variant: 'destructive',
      });
      return;
    }

    if (!jobForm.official_link) {
      toast({
        title: 'Error',
        description: 'Official link is required',
        variant: 'destructive',
      });
      return;
    }

    // Validate URL
    try {
      new URL(jobForm.official_link);
    } catch {
      toast({
        title: 'Error',
        description: 'Please enter a valid URL',
        variant: 'destructive',
      });
      return;
    }

    try {
      if (editingJob) {
        const success = await updateGovtJobItem(editingJob.id, jobForm);
        if (success) {
          toast({ title: 'Success', description: 'Job updated successfully' });
          loadJobItems(selectedCategory.id);
          setJobDialogOpen(false);
        }
      } else {
        const newJob = await createGovtJobItem({
          category_id: selectedCategory.id,
          ...jobForm,
          job_title_hi: jobForm.job_title_hi || null,
          job_title_en: jobForm.job_title_en || null,
        });
        if (newJob) {
          toast({ title: 'Success', description: 'Job created successfully' });
          loadJobItems(selectedCategory.id);
          setJobDialogOpen(false);
        }
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to save job',
        variant: 'destructive',
      });
    }
  }

  async function handleDeleteJob(id: string) {
    if (!confirm('Are you sure you want to delete this job?')) {
      return;
    }

    const success = await deleteGovtJobItem(id);
    if (success) {
      toast({ title: 'Success', description: 'Job deleted successfully' });
      if (selectedCategory) {
        loadJobItems(selectedCategory.id);
      }
    } else {
      toast({
        title: 'Error',
        description: 'Failed to delete job',
        variant: 'destructive',
      });
    }
  }

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </AdminLayout>
    );
  }

  if (!hasPermission) {
    return (
      <AdminLayout>
        <div className="flex flex-col items-center justify-center h-96 text-center">
          <Briefcase className="h-16 w-16 text-muted-foreground mb-4" />
          <h2 className="text-2xl font-bold mb-2">Access Denied</h2>
          <p className="text-muted-foreground">
            You don't have permission to manage government jobs.
          </p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Latest Govt Jobs</h1>
            <p className="text-muted-foreground">Manage government job notifications</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Label htmlFor="module-toggle">Enable Module</Label>
              <Switch
                id="module-toggle"
                checked={moduleEnabled}
                onCheckedChange={handleToggleModule}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Categories Section */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Categories</CardTitle>
                <Dialog open={categoryDialogOpen} onOpenChange={setCategoryDialogOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm" onClick={() => openCategoryDialog()}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>
                        {editingCategory ? 'Edit Category' : 'Add Category'}
                      </DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="name_hi">Name (Hindi)</Label>
                        <Input
                          id="name_hi"
                          value={categoryForm.name_hi}
                          onChange={(e) =>
                            setCategoryForm({ ...categoryForm, name_hi: e.target.value })
                          }
                          placeholder="e.g., Madhya Pradesh"
                        />
                      </div>
                      <div>
                        <Label htmlFor="name_en">Name (English)</Label>
                        <Input
                          id="name_en"
                          value={categoryForm.name_en}
                          onChange={(e) =>
                            setCategoryForm({ ...categoryForm, name_en: e.target.value })
                          }
                          placeholder="Example: Madhya Pradesh"
                        />
                      </div>
                      <Button onClick={handleSaveCategory} className="w-full">
                        Save Category
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {categories.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No categories yet
                  </p>
                ) : (
                  categories.map((category) => (
                    <div
                      key={category.id}
                      className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                        selectedCategory?.id === category.id
                          ? 'bg-primary/10 border-primary'
                          : 'hover:bg-muted'
                      }`}
                      onClick={() => setSelectedCategory(category)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <p className="font-medium">{category.name_en || category.name_hi}</p>
                          {category.name_hi && category.name_en && (
                            <p className="text-sm text-muted-foreground">{category.name_hi}</p>
                          )}
                        </div>
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              openCategoryDialog(category);
                            }}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteCategory(category.id);
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          {/* Jobs Section */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>
                  {selectedCategory
                    ? `Jobs in ${selectedCategory.name_en || selectedCategory.name_hi}`
                    : 'Select a category'}
                </CardTitle>
                {selectedCategory && (
                  <Dialog open={jobDialogOpen} onOpenChange={setJobDialogOpen}>
                    <DialogTrigger asChild>
                      <Button size="sm" onClick={() => openJobDialog()}>
                        <Plus className="h-4 w-4 mr-2" />
                        Add Job
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>{editingJob ? 'Edit Job' : 'Add Job'}</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="job_title_hi">Job Title (Hindi)</Label>
                          <Input
                            id="job_title_hi"
                            value={jobForm.job_title_hi}
                            onChange={(e) =>
                              setJobForm({ ...jobForm, job_title_hi: e.target.value })
                            }
                            placeholder="e.g., Police Recruitment"
                          />
                        </div>
                        <div>
                          <Label htmlFor="job_title_en">Job Title (English)</Label>
                          <Input
                            id="job_title_en"
                            value={jobForm.job_title_en}
                            onChange={(e) =>
                              setJobForm({ ...jobForm, job_title_en: e.target.value })
                            }
                            placeholder="Example: Police Recruitment"
                          />
                        </div>
                        <div>
                          <Label htmlFor="official_link">Official Link *</Label>
                          <Input
                            id="official_link"
                            type="url"
                            value={jobForm.official_link}
                            onChange={(e) =>
                              setJobForm({ ...jobForm, official_link: e.target.value })
                            }
                            placeholder="https://example.com/notification"
                          />
                        </div>
                        <div>
                          <Label htmlFor="publish_date">Publish Date</Label>
                          <Input
                            id="publish_date"
                            type="date"
                            value={jobForm.publish_date}
                            onChange={(e) =>
                              setJobForm({ ...jobForm, publish_date: e.target.value })
                            }
                          />
                        </div>
                        <Button onClick={handleSaveJob} className="w-full">
                          Save Job
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {!selectedCategory ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Briefcase className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">
                    Select a category to view and manage jobs
                  </p>
                </div>
              ) : jobItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Briefcase className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No jobs in this category yet</p>
                  <Button
                    variant="outline"
                    className="mt-4"
                    onClick={() => openJobDialog()}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add First Job
                  </Button>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Job Title</TableHead>
                      <TableHead>Publish Date</TableHead>
                      <TableHead>Link</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {jobItems.map((job) => (
                      <TableRow key={job.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">
                              {job.job_title_en || job.job_title_hi}
                            </p>
                            {job.job_title_hi && job.job_title_en && (
                              <p className="text-sm text-muted-foreground">
                                {job.job_title_hi}
                              </p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          {new Date(job.publish_date).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => window.open(job.official_link, '_blank')}
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => openJobDialog(job)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDeleteJob(job.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}
