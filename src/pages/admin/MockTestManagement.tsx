import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  MoreVertical, 
  Eye, 
  FileText, 
  Layers, 
  GraduationCap,
  Clock,
  CheckCircle2,
  XCircle,
  LayoutGrid,
  ChevronLeft,
  ChevronRight,
  ChevronDown
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter,
  DialogDescription
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { 
  getExamCategories, 
  createExamCategory, 
  updateExamCategory, 
  deleteExamCategory,
  getExamsByCategory,
  createExam,
  updateExam,
  deleteExam,
  getMockTestsByExam,
  createMockTest,
  updateMockTest,
  deleteMockTest
} from '@/db/api';
import type { ExamCategory, Exam, MockTest } from '@/types/types';
import { toast } from 'sonner';

export default function MockTestManagement() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('categories');
  const [loading, setLoading] = useState(true);
  
  // Data State
  const [categories, setCategories] = useState<ExamCategory[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [exams, setExams] = useState<Exam[]>([]);
  const [selectedExamId, setSelectedExamId] = useState<string | null>(null);
  const [mockTests, setMockTests] = useState<MockTest[]>([]);

  // Dialog State
  const [categoryDialog, setCategoryDialog] = useState(false);
  const [examDialog, setExamDialog] = useState(false);
  const [testDialog, setTestDialog] = useState(false);
  
  const [editingCategory, setEditingCategory] = useState<ExamCategory | null>(null);
  const [editingExam, setEditingExam] = useState<Exam | null>(null);
  const [editingTest, setEditingTest] = useState<MockTest | null>(null);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    setLoading(true);
    try {
      const data = await getExamCategories();
      setCategories(data);
    } catch (error) {
      toast.error('Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  const loadExams = async (catId: string) => {
    try {
      const data = await getExamsByCategory(catId);
      setExams(data);
    } catch (error) {
      toast.error('Failed to load exams');
    }
  };

  const loadMockTests = async (examId: string) => {
    try {
      const data = await getMockTestsByExam(examId);
      setMockTests(data);
    } catch (error) {
      toast.error('Failed to load mock tests');
    }
  };

  const handleCategorySelect = (id: string) => {
    setSelectedCategoryId(id);
    setSelectedExamId(null);
    setMockTests([]);
    loadExams(id);
    setActiveTab('exams');
  };

  const handleExamSelect = (id: string) => {
    setSelectedExamId(id);
    loadMockTests(id);
    setActiveTab('tests');
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm('Are you sure? All exams and tests under this category will be affected.')) return;
    try {
      await deleteExamCategory(id);
      toast.success('Category deleted');
      loadCategories();
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const handleDeleteExam = async (id: string) => {
    if (!confirm('Are you sure? All tests under this exam will be affected.')) return;
    try {
      await deleteExam(id);
      toast.success('Exam deleted');
      if (selectedCategoryId) loadExams(selectedCategoryId);
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const handleDeleteTest = async (id: string) => {
    if (!confirm('Are you sure? This will delete the test and all its questions.')) return;
    try {
      await deleteMockTest(id);
      toast.success('Test deleted');
      if (selectedExamId) loadMockTests(selectedExamId);
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/admin')}>
            <ChevronLeft className="h-6 w-6" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Mock Test Management</h1>
            <p className="text-muted-foreground">Organize and manage exam categories, exams, and mock tests.</p>
          </div>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid grid-cols-3 w-[400px]">
          <TabsTrigger value="categories">Categories</TabsTrigger>
          <TabsTrigger value="exams" disabled={!selectedCategoryId}>Exams</TabsTrigger>
          <TabsTrigger value="tests" disabled={!selectedExamId}>Mock Tests</TabsTrigger>
        </TabsList>

        <TabsContent value="categories" className="mt-6 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Layers className="h-5 w-5" /> Exam Categories
            </h2>
            <Button onClick={() => { setEditingCategory(null); setCategoryDialog(true); }}>
              <Plus className="h-4 w-4 mr-2" /> Add Category
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((category) => (
              <Card key={category.id} className={`hover:border-primary transition-all cursor-pointer ${selectedCategoryId === category.id ? 'border-primary ring-1 ring-primary' : ''}`}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                      <LayoutGrid className="h-5 w-5" />
                    </div>
                    <CardTitle className="text-lg">{category.name}</CardTitle>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => { setEditingCategory(category); setCategoryDialog(true); }}>
                        <Edit className="h-4 w-4 mr-2" /> Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive" onClick={() => handleDeleteCategory(category.id)}>
                        <Trash2 className="h-4 w-4 mr-2" /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">{category.name_hi}</p>
                  <Button variant="outline" className="w-full justify-between" onClick={() => handleCategorySelect(category.id)}>
                    View Exams <ChevronRight className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="exams" className="mt-6 space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center gap-4">
              <Button variant="outline" size="sm" onClick={() => setActiveTab('categories')}>
                <ChevronLeft className="h-4 w-4 mr-2" /> Back
              </Button>
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <GraduationCap className="h-5 w-5" /> Exams under {categories.find(c => c.id === selectedCategoryId)?.name}
              </h2>
            </div>
            <Button onClick={() => { setEditingExam(null); setExamDialog(true); }}>
              <Plus className="h-4 w-4 mr-2" /> Add Exam
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {exams.map((exam) => (
              <Card key={exam.id} className={`hover:border-primary transition-all cursor-pointer ${selectedExamId === exam.id ? 'border-primary ring-1 ring-primary' : ''}`}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-600">
                      <GraduationCap className="h-5 w-5" />
                    </div>
                    <CardTitle className="text-lg">{exam.name}</CardTitle>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => { setEditingExam(exam); setExamDialog(true); }}>
                        <Edit className="h-4 w-4 mr-2" /> Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive" onClick={() => handleDeleteExam(exam.id)}>
                        <Trash2 className="h-4 w-4 mr-2" /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">{exam.name_hi}</p>
                  <Button variant="outline" className="w-full justify-between" onClick={() => handleExamSelect(exam.id)}>
                    View Tests <ChevronRight className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="tests" className="mt-6 space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center gap-4">
              <Button variant="outline" size="sm" onClick={() => setActiveTab('exams')}>
                <ChevronLeft className="h-4 w-4 mr-2" /> Back
              </Button>
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <FileText className="h-5 w-5" /> Mock Tests for {exams.find(e => e.id === selectedExamId)?.name}
              </h2>
            </div>
            <Button onClick={() => { setEditingTest(null); setTestDialog(true); }}>
              <Plus className="h-4 w-4 mr-2" /> Add Mock Test
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {mockTests.map((test) => (
              <Card key={test.id} className="hover:border-primary transition-all">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-lg">{test.title}</CardTitle>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => navigate(`/admin/mock-tests/${test.id}/questions`)}>
                        <Eye className="h-4 w-4 mr-2" /> Manage Questions
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => { setEditingTest(test); setTestDialog(true); }}>
                        <Edit className="h-4 w-4 mr-2" /> Edit Test
                      </DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive" onClick={() => handleDeleteTest(test.id)}>
                        <Trash2 className="h-4 w-4 mr-2" /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="secondary" className="flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {test.duration_minutes}m
                    </Badge>
                    <Badge variant="secondary" className="flex items-center gap-1">
                      <FileText className="h-3 w-3" /> {test.total_questions} Qs
                    </Badge>
                    <Badge variant="outline" className="flex items-center gap-1">
                      {test.is_enabled ? <CheckCircle2 className="h-3 w-3 text-emerald-500" /> : <XCircle className="h-3 w-3 text-destructive" />}
                      {test.is_enabled ? 'Active' : 'Draft'}
                    </Badge>
                  </div>
                  <Button variant="default" className="w-full" onClick={() => navigate(`/admin/mock-tests/${test.id}/questions`)}>
                    Manage Questions
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Dialogs for Category, Exam, Test CRUD */}
      <Dialog open={categoryDialog} onOpenChange={setCategoryDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingCategory ? 'Edit Category' : 'Add New Category'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Category Name (English)</Label>
              <Input 
                value={editingCategory?.name || ''} 
                onChange={(e) => setEditingCategory(prev => ({ ...prev!, name: e.target.value }))}
                placeholder="e.g. SSC"
              />
            </div>
            <div className="space-y-2">
              <Label>Category Name (Hindi)</Label>
              <Input 
                value={editingCategory?.name_hi || ''} 
                onChange={(e) => setEditingCategory(prev => ({ ...prev!, name_hi: e.target.value }))}
                placeholder="e.g. एसएससी"
              />
            </div>
            <div className="space-y-2">
              <Label>Display Order</Label>
              <Input 
                type="number"
                value={editingCategory?.display_order || 0} 
                onChange={(e) => setEditingCategory(prev => ({ ...prev!, display_order: parseInt(e.target.value) }))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCategoryDialog(false)}>Cancel</Button>
            <Button onClick={async () => {
              if (editingCategory?.id) {
                await updateExamCategory(editingCategory.id, { 
                  name: editingCategory.name, 
                  name_hi: editingCategory.name_hi ?? undefined, 
                  display_order: editingCategory.display_order 
                });
              } else {
                await createExamCategory({ name: editingCategory?.name || '', name_hi: editingCategory?.name_hi || '', display_order: editingCategory?.display_order || 0 });
              }
              setCategoryDialog(false);
              loadCategories();
              toast.success('Category saved');
            }}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={examDialog} onOpenChange={setExamDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingExam ? 'Edit Exam' : 'Add New Exam'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Exam Name (English)</Label>
              <Input 
                value={editingExam?.name || ''} 
                onChange={(e) => setEditingExam(prev => ({ ...prev!, name: e.target.value }))}
                placeholder="e.g. SSC CGL"
              />
            </div>
            <div className="space-y-2">
              <Label>Exam Name (Hindi)</Label>
              <Input 
                value={editingExam?.name_hi || ''} 
                onChange={(e) => setEditingExam(prev => ({ ...prev!, name_hi: e.target.value }))}
                placeholder="e.g. एसएससी सीजीएल"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setExamDialog(false)}>Cancel</Button>
            <Button onClick={async () => {
              if (editingExam?.id) {
                await updateExam(editingExam.id, { 
                  name: editingExam.name, 
                  name_hi: editingExam.name_hi ?? undefined 
                });
              } else {
                await createExam({ 
                  name: editingExam?.name || '', 
                  name_hi: editingExam?.name_hi || '', 
                  category_id: selectedCategoryId! 
                });
              }
              setExamDialog(false);
              if (selectedCategoryId) loadExams(selectedCategoryId);
              toast.success('Exam saved');
            }}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={testDialog} onOpenChange={setTestDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingTest ? 'Edit Mock Test' : 'Add New Mock Test'}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-4">
            <div className="space-y-2">
              <Label>Test Title (English)</Label>
              <Input 
                value={editingTest?.title || ''} 
                onChange={(e) => setEditingTest(prev => ({ ...prev!, title: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Test Title (Hindi)</Label>
              <Input 
                value={editingTest?.title_hi || ''} 
                onChange={(e) => setEditingTest(prev => ({ ...prev!, title_hi: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Duration (Minutes)</Label>
              <Input 
                type="number"
                value={editingTest?.duration_minutes || 60} 
                onChange={(e) => setEditingTest(prev => ({ ...prev!, duration_minutes: parseInt(e.target.value) }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Passing Marks</Label>
              <Input 
                type="number"
                value={editingTest?.passing_marks || 0} 
                onChange={(e) => setEditingTest(prev => ({ ...prev!, passing_marks: parseInt(e.target.value) }))}
              />
            </div>
            <div className="col-span-2 space-y-2">
              <Label>Test Type</Label>
              <Select 
                value={editingTest?.test_type || 'full_length'}
                onValueChange={(val: any) => setEditingTest(prev => ({ ...prev!, test_type: val }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="full_length">Full Length Test</SelectItem>
                  <SelectItem value="chapter_wise">Chapter Wise Test</SelectItem>
                  <SelectItem value="pyq">Previous Year Question</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center justify-between col-span-2 p-2 border rounded-lg">
              <div className="space-y-0.5">
                <Label>Enable Test</Label>
                <p className="text-xs text-muted-foreground">Make it visible to students</p>
              </div>
              <Switch 
                checked={editingTest?.is_enabled ?? true}
                onCheckedChange={(val) => setEditingTest(prev => ({ ...prev!, is_enabled: val }))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTestDialog(false)}>Cancel</Button>
            <Button onClick={async () => {
              const testData = {
                title: editingTest?.title || '',
                title_hi: editingTest?.title_hi || '',
                duration_minutes: editingTest?.duration_minutes || 60,
                total_questions: editingTest?.total_questions || 0,
                total_marks: editingTest?.total_marks || 0,
                passing_marks: editingTest?.passing_marks || 0,
                test_type: editingTest?.test_type || 'full_length',
                is_enabled: editingTest?.is_enabled ?? true,
                exam_id: selectedExamId!
              };

              if (editingTest?.id) {
                await updateMockTest(editingTest.id, testData);
              } else {
                await createMockTest(testData);
              }
              setTestDialog(false);
              if (selectedExamId) loadMockTests(selectedExamId);
              toast.success('Mock Test saved');
            }}>Save Test</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
