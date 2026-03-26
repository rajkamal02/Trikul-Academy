import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Plus,
  Edit,
  Trash2,
  Calculator as CalculatorIcon,
  FileText,
  Eye,
  EyeOff,
  Mic,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { VoiceInput } from '@/components/ui/voice-input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { toast } from 'sonner';
import {
  getFormulaCategories,
  createFormulaCategory,
  updateFormulaCategory,
  deleteFormulaCategory,
  getFormulasByCategory,
  createFormula,
  updateFormula,
  deleteFormula,
  getCalculatorsByCategory,
  createCalculator,
  updateCalculator,
  deleteCalculator,
  uploadFormulaMedia,
} from '@/db/api';
import type { FormulaCategory, Formula, Calculator, CalculatorInputField } from '@/types/types';

export default function FormulaHubManagement() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<FormulaCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<FormulaCategory | null>(null);
  const [formulas, setFormulas] = useState<Formula[]>([]);
  const [calculators, setCalculators] = useState<Calculator[]>([]);

  // Dialog states
  const [categoryDialog, setCategoryDialog] = useState(false);
  const [formulaDialog, setFormulaDialog] = useState(false);
  const [calculatorDialog, setCalculatorDialog] = useState(false);
  const [editingCategory, setEditingCategory] = useState<FormulaCategory | null>(null);
  const [editingFormula, setEditingFormula] = useState<Formula | null>(null);
  const [editingCalculator, setEditingCalculator] = useState<Calculator | null>(null);

  // Form states
  const [categoryForm, setCategoryForm] = useState({
    name: '',
    name_hindi: '',
    description: '',
    display_order: 0,
    is_enabled: true,
  });

  const [formulaForm, setFormulaForm] = useState({
    title: '',
    title_hindi: '',
    content: '',
    content_hindi: '',
    explanation: '',
    explanation_hindi: '',
    image_url: '',
    pdf_url: '',
    display_order: 0,
    is_enabled: true,
  });

  const [calculatorForm, setCalculatorForm] = useState({
    name: '',
    name_hindi: '',
    description: '',
    calculator_type: 'simple' as 'simple' | 'scientific' | 'custom',
    input_fields: [] as CalculatorInputField[],
    formula_logic: '',
    is_enabled: true,
    allow_in_tests: false,
    display_order: 0,
  });

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    if (selectedCategory) {
      loadCategoryContent(selectedCategory.id);
    }
  }, [selectedCategory]);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const data = await getFormulaCategories();
      setCategories(data);
      if (data.length > 0 && !selectedCategory) {
        setSelectedCategory(data[0]);
      }
    } catch (error) {
      console.error('Error loading categories:', error);
      toast.error('Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  const loadCategoryContent = async (categoryId: string) => {
    try {
      const [formulasData, calculatorsData] = await Promise.all([
        getFormulasByCategory(categoryId),
        getCalculatorsByCategory(categoryId),
      ]);
      setFormulas(formulasData);
      setCalculators(calculatorsData);
    } catch (error) {
      console.error('Error loading category content:', error);
      toast.error('Failed to load content');
    }
  };

  const handleSaveCategory = async () => {
    try {
      if (!categoryForm.name.trim()) {
        toast.error('Category name is required');
        return;
      }

      if (editingCategory) {
        await updateFormulaCategory(editingCategory.id, categoryForm);
        toast.success('Category updated successfully');
      } else {
        await createFormulaCategory(categoryForm);
        toast.success('Category created successfully');
      }

      setCategoryDialog(false);
      setEditingCategory(null);
      resetCategoryForm();
      loadCategories();
    } catch (error) {
      console.error('Error saving category:', error);
      toast.error('Failed to save category');
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm('Are you sure you want to delete this category? All formulas and calculators will be deleted.')) {
      return;
    }

    try {
      await deleteFormulaCategory(id);
      toast.success('Category deleted successfully');
      loadCategories();
      setSelectedCategory(null);
    } catch (error) {
      console.error('Error deleting category:', error);
      toast.error('Failed to delete category');
    }
  };

  const handleSaveFormula = async () => {
    try {
      if (!formulaForm.title.trim() || !formulaForm.content.trim()) {
        toast.error('Title and content are required');
        return;
      }

      if (!selectedCategory) {
        toast.error('Please select a category first');
        return;
      }

      const formulaData = {
        ...formulaForm,
        category_id: selectedCategory.id,
      };

      if (editingFormula) {
        await updateFormula(editingFormula.id, formulaData);
        toast.success('Formula updated successfully');
      } else {
        await createFormula(formulaData);
        toast.success('Formula created successfully');
      }

      setFormulaDialog(false);
      setEditingFormula(null);
      resetFormulaForm();
      loadCategoryContent(selectedCategory.id);
    } catch (error) {
      console.error('Error saving formula:', error);
      toast.error('Failed to save formula');
    }
  };

  const handleDeleteFormula = async (id: string) => {
    if (!confirm('Are you sure you want to delete this formula?')) {
      return;
    }

    try {
      await deleteFormula(id);
      toast.success('Formula deleted successfully');
      if (selectedCategory) {
        loadCategoryContent(selectedCategory.id);
      }
    } catch (error) {
      console.error('Error deleting formula:', error);
      toast.error('Failed to delete formula');
    }
  };

  const handleSaveCalculator = async () => {
    try {
      if (!calculatorForm.name.trim()) {
        toast.error('Calculator name is required');
        return;
      }

      if (!selectedCategory) {
        toast.error('Please select a category first');
        return;
      }

      const calculatorData = {
        ...calculatorForm,
        category_id: selectedCategory.id,
      };

      if (editingCalculator) {
        await updateCalculator(editingCalculator.id, calculatorData);
        toast.success('Calculator updated successfully');
      } else {
        await createCalculator(calculatorData);
        toast.success('Calculator created successfully');
      }

      setCalculatorDialog(false);
      setEditingCalculator(null);
      resetCalculatorForm();
      loadCategoryContent(selectedCategory.id);
    } catch (error) {
      console.error('Error saving calculator:', error);
      toast.error('Failed to save calculator');
    }
  };

  const handleDeleteCalculator = async (id: string) => {
    if (!confirm('Are you sure you want to delete this calculator?')) {
      return;
    }

    try {
      await deleteCalculator(id);
      toast.success('Calculator deleted successfully');
      if (selectedCategory) {
        loadCategoryContent(selectedCategory.id);
      }
    } catch (error) {
      console.error('Error deleting calculator:', error);
      toast.error('Failed to delete calculator');
    }
  };

  const resetCategoryForm = () => {
    setCategoryForm({
      name: '',
      name_hindi: '',
      description: '',
      display_order: 0,
      is_enabled: true,
    });
  };

  const resetFormulaForm = () => {
    setFormulaForm({
      title: '',
      title_hindi: '',
      content: '',
      content_hindi: '',
      explanation: '',
      explanation_hindi: '',
      image_url: '',
      pdf_url: '',
      display_order: 0,
      is_enabled: true,
    });
  };

  const resetCalculatorForm = () => {
    setCalculatorForm({
      name: '',
      name_hindi: '',
      description: '',
      calculator_type: 'simple',
      input_fields: [],
      formula_logic: '',
      is_enabled: true,
      allow_in_tests: false,
      display_order: 0,
    });
  };

  const openEditCategory = (category: FormulaCategory) => {
    setEditingCategory(category);
    setCategoryForm({
      name: category.name,
      name_hindi: category.name_hindi || '',
      description: category.description || '',
      display_order: category.display_order,
      is_enabled: category.is_enabled,
    });
    setCategoryDialog(true);
  };

  const openEditFormula = (formula: Formula) => {
    setEditingFormula(formula);
    setFormulaForm({
      title: formula.title,
      title_hindi: formula.title_hindi || '',
      content: formula.content,
      content_hindi: formula.content_hindi || '',
      explanation: formula.explanation || '',
      explanation_hindi: formula.explanation_hindi || '',
      image_url: formula.image_url || '',
      pdf_url: formula.pdf_url || '',
      display_order: formula.display_order,
      is_enabled: formula.is_enabled,
    });
    setFormulaDialog(true);
  };

  const openEditCalculator = (calculator: Calculator) => {
    setEditingCalculator(calculator);
    setCalculatorForm({
      name: calculator.name,
      name_hindi: calculator.name_hindi || '',
      description: calculator.description || '',
      calculator_type: calculator.calculator_type,
      input_fields: calculator.input_fields,
      formula_logic: calculator.formula_logic || '',
      is_enabled: calculator.is_enabled,
      allow_in_tests: calculator.allow_in_tests,
      display_order: calculator.display_order,
    });
    setCalculatorDialog(true);
  };

  const addInputField = () => {
    setCalculatorForm({
      ...calculatorForm,
      input_fields: [
        ...calculatorForm.input_fields,
        { name: '', label: '', label_hindi: '', type: 'number', required: true },
      ],
    });
  };

  const removeInputField = (index: number) => {
    const newFields = [...calculatorForm.input_fields];
    newFields.splice(index, 1);
    setCalculatorForm({ ...calculatorForm, input_fields: newFields });
  };

  const updateInputField = (index: number, field: Partial<CalculatorInputField>) => {
    const newFields = [...calculatorForm.input_fields];
    newFields[index] = { ...newFields[index], ...field };
    setCalculatorForm({ ...calculatorForm, input_fields: newFields });
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="mt-2 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 xl:p-6">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => navigate('/admin')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl xl:text-3xl font-bold">Formula & Calculator Hub</h1>
            <p className="text-sm text-muted-foreground">
              Manage formulas and calculators for students
            </p>
          </div>
        </div>
        <Button
          onClick={() => {
            resetCategoryForm();
            setEditingCategory(null);
            setCategoryDialog(true);
          }}
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Category
        </Button>
      </div>

      <div className="grid gap-6 xl:grid-cols-4">
        <Card className="xl:col-span-1">
          <CardHeader>
            <CardTitle>Categories</CardTitle>
            <CardDescription>Select a category to manage</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {categories.length === 0 ? (
              <p className="text-sm text-muted-foreground">No categories yet</p>
            ) : (
              categories.map((category) => (
                <div
                  key={category.id}
                  className={`flex items-center justify-between rounded-lg border p-3 cursor-pointer transition-colors ${
                    selectedCategory?.id === category.id
                      ? 'border-primary bg-primary/5'
                      : 'hover:bg-muted'
                  }`}
                  onClick={() => setSelectedCategory(category)}
                >
                  <div className="flex-1">
                    <p className="font-medium">{category.name}</p>
                    {category.name_hindi && (
                      <p className="text-sm text-muted-foreground">{category.name_hindi}</p>
                    )}
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={(e) => {
                        e.stopPropagation();
                        openEditCategory(category);
                      }}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteCategory(category.id);
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <div className="xl:col-span-3">
          {selectedCategory ? (
            <Tabs defaultValue="formulas">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="formulas">
                  <FileText className="mr-2 h-4 w-4" />
                  Formulas ({formulas.length})
                </TabsTrigger>
                <TabsTrigger value="calculators">
                  <CalculatorIcon className="mr-2 h-4 w-4" />
                  Calculators ({calculators.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="formulas" className="space-y-4">
                <div className="flex justify-end">
                  <Button
                    onClick={() => {
                      resetFormulaForm();
                      setEditingFormula(null);
                      setFormulaDialog(true);
                    }}
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Add Formula
                  </Button>
                </div>

                {formulas.length === 0 ? (
                  <Card>
                    <CardContent className="flex h-40 items-center justify-center">
                      <p className="text-muted-foreground">No formulas yet. Add your first formula!</p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid gap-4">
                    {formulas.map((formula) => (
                      <Card key={formula.id}>
                        <CardHeader>
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <CardTitle className="text-lg">{formula.title}</CardTitle>
                              {formula.title_hindi && (
                                <p className="text-sm text-muted-foreground">{formula.title_hindi}</p>
                              )}
                            </div>
                            <div className="flex gap-2">
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() => openEditFormula(formula)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() => handleDeleteFormula(formula.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2">
                            <div>
                              <p className="text-sm font-medium">Content:</p>
                              <p className="text-sm">{formula.content}</p>
                            </div>
                            {formula.explanation && (
                              <div>
                                <p className="text-sm font-medium">Explanation:</p>
                                <p className="text-sm text-muted-foreground">{formula.explanation}</p>
                              </div>
                            )}
                            <div className="flex items-center gap-2">
                              {formula.is_enabled ? (
                                <Eye className="h-4 w-4 text-success" />
                              ) : (
                                <EyeOff className="h-4 w-4 text-muted-foreground" />
                              )}
                              <span className="text-sm">
                                {formula.is_enabled ? 'Visible' : 'Hidden'}
                              </span>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="calculators" className="space-y-4">
                <div className="flex justify-end">
                  <Button
                    onClick={() => {
                      resetCalculatorForm();
                      setEditingCalculator(null);
                      setCalculatorDialog(true);
                    }}
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Add Calculator
                  </Button>
                </div>

                {calculators.length === 0 ? (
                  <Card>
                    <CardContent className="flex h-40 items-center justify-center">
                      <p className="text-muted-foreground">No calculators yet. Add your first calculator!</p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid gap-4">
                    {calculators.map((calculator) => (
                      <Card key={calculator.id}>
                        <CardHeader>
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <CardTitle className="text-lg">{calculator.name}</CardTitle>
                              {calculator.name_hindi && (
                                <p className="text-sm text-muted-foreground">{calculator.name_hindi}</p>
                              )}
                            </div>
                            <div className="flex gap-2">
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() => openEditCalculator(calculator)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() => handleDeleteCalculator(calculator.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2">
                            <div>
                              <p className="text-sm font-medium">Type:</p>
                              <p className="text-sm capitalize">{calculator.calculator_type}</p>
                            </div>
                            {calculator.description && (
                              <div>
                                <p className="text-sm font-medium">Description:</p>
                                <p className="text-sm text-muted-foreground">{calculator.description}</p>
                              </div>
                            )}
                            <div className="flex items-center gap-4">
                              <div className="flex items-center gap-2">
                                {calculator.is_enabled ? (
                                  <Eye className="h-4 w-4 text-success" />
                                ) : (
                                  <EyeOff className="h-4 w-4 text-muted-foreground" />
                                )}
                                <span className="text-sm">
                                  {calculator.is_enabled ? 'Enabled' : 'Disabled'}
                                </span>
                              </div>
                              {calculator.allow_in_tests && (
                                <span className="text-sm text-primary">✓ Allowed in tests</span>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          ) : (
            <Card>
              <CardContent className="flex h-96 items-center justify-center">
                <p className="text-muted-foreground">Select a category to manage formulas and calculators</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Category Dialog */}
      <Dialog open={categoryDialog} onOpenChange={setCategoryDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingCategory ? 'Edit Category' : 'Add Category'}</DialogTitle>
            <DialogDescription>
              {editingCategory ? 'Update category details' : 'Create a new formula category'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="cat-name">Name (English) *</Label>
              <Input
                id="cat-name"
                value={categoryForm.name}
                onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                placeholder="e.g., Mathematics"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cat-name-hindi">Name (Hindi)</Label>
              <Input
                id="cat-name-hindi"
                value={categoryForm.name_hindi}
                onChange={(e) => setCategoryForm({ ...categoryForm, name_hindi: e.target.value })}
                placeholder="e.g., Mathematics"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cat-desc">Description</Label>
              <Textarea
                id="cat-desc"
                value={categoryForm.description}
                onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                placeholder="Brief description..."
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="cat-enabled">Enabled</Label>
              <Switch
                id="cat-enabled"
                checked={categoryForm.is_enabled}
                onCheckedChange={(checked) => setCategoryForm({ ...categoryForm, is_enabled: checked })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCategoryDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveCategory}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Formula Dialog */}
      <Dialog open={formulaDialog} onOpenChange={setFormulaDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingFormula ? 'Edit Formula' : 'Add Formula'}</DialogTitle>
            <DialogDescription>
              {editingFormula ? 'Update formula details' : 'Create a new formula'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="formula-title">Title (English) *</Label>
              <Input
                id="formula-title"
                value={formulaForm.title}
                onChange={(e) => setFormulaForm({ ...formulaForm, title: e.target.value })}
                placeholder="e.g., Pythagorean Theorem"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="formula-title-hindi">Title (Hindi)</Label>
              <Input
                id="formula-title-hindi"
                value={formulaForm.title_hindi}
                onChange={(e) => setFormulaForm({ ...formulaForm, title_hindi: e.target.value })}
                placeholder="e.g., Pythagoras Theorem"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="formula-content">Formula Content (English) *</Label>
              <Textarea
                id="formula-content"
                value={formulaForm.content}
                onChange={(e) => setFormulaForm({ ...formulaForm, content: e.target.value })}
                placeholder="e.g., a² + b² = c²"
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="formula-content-hindi">Formula Content (Hindi)</Label>
              <div className="flex gap-2">
                <Textarea
                  id="formula-content-hindi"
                  value={formulaForm.content_hindi}
                  onChange={(e) => setFormulaForm({ ...formulaForm, content_hindi: e.target.value })}
                  placeholder="Hindi formula content..."
                  rows={3}
                  className="flex-1"
                />
                <Button
                  variant="outline"
                  size="icon"
                  title="Voice input (Hindi)"
                  onClick={() => toast.info('Voice input feature coming soon')}
                >
                  <Mic className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="formula-explanation">Explanation (English)</Label>
              <Textarea
                id="formula-explanation"
                value={formulaForm.explanation}
                onChange={(e) => setFormulaForm({ ...formulaForm, explanation: e.target.value })}
                placeholder="Explain the formula..."
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="formula-explanation-hindi">Explanation (Hindi)</Label>
              <Textarea
                id="formula-explanation-hindi"
                value={formulaForm.explanation_hindi}
                onChange={(e) => setFormulaForm({ ...formulaForm, explanation_hindi: e.target.value })}
                placeholder="Formula explanation..."
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="formula-image">Image URL (Optional)</Label>
              <Input
                id="formula-image"
                value={formulaForm.image_url}
                onChange={(e) => setFormulaForm({ ...formulaForm, image_url: e.target.value })}
                placeholder="https://example.com/image.png"
              />
            </div>
            <div className="space-y-4 rounded-lg border-2 border-dashed p-4">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="h-5 w-5 text-primary" />
                <Label className="font-bold">PDF of Formulas (Optional)</Label>
              </div>
              <div className="space-y-2">
                <Label htmlFor="formula-pdf-url">PDF URL</Label>
                <Input
                  id="formula-pdf-url"
                  value={formulaForm.pdf_url}
                  onChange={(e) => setFormulaForm({ ...formulaForm, pdf_url: e.target.value })}
                  placeholder="https://example.com/formulas.pdf"
                />
              </div>
              <div className="space-y-2 mt-2">
                <Label>Or Upload PDF</Label>
                <Input
                  type="file"
                  accept=".pdf"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      try {
                        const path = `formulas/${Date.now()}_${file.name.replace(/\s+/g, '_')}`;
                        const url = await uploadFormulaMedia(file, path);
                        if (url) {
                          setFormulaForm({ ...formulaForm, pdf_url: url });
                          toast.success('PDF uploaded successfully');
                        }
                      } catch (err) {
                        console.error('Upload error:', err);
                        toast.error('Failed to upload PDF');
                      }
                    }
                  }}
                />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="formula-enabled">Enabled</Label>
              <Switch
                id="formula-enabled"
                checked={formulaForm.is_enabled}
                onCheckedChange={(checked) => setFormulaForm({ ...formulaForm, is_enabled: checked })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFormulaDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveFormula}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Calculator Dialog */}
      <Dialog open={calculatorDialog} onOpenChange={setCalculatorDialog}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingCalculator ? 'Edit Calculator' : 'Add Calculator'}</DialogTitle>
            <DialogDescription>
              {editingCalculator ? 'Update calculator details' : 'Create a new calculator'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="calc-name">Name (English) *</Label>
              <Input
                id="calc-name"
                value={calculatorForm.name}
                onChange={(e) => setCalculatorForm({ ...calculatorForm, name: e.target.value })}
                placeholder="e.g., Area Calculator"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="calc-name-hindi">Name (Hindi)</Label>
              <Input
                id="calc-name-hindi"
                value={calculatorForm.name_hindi}
                onChange={(e) => setCalculatorForm({ ...calculatorForm, name_hindi: e.target.value })}
                placeholder="e.g., Area Calculator"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="calc-desc">Description</Label>
              <Textarea
                id="calc-desc"
                value={calculatorForm.description}
                onChange={(e) => setCalculatorForm({ ...calculatorForm, description: e.target.value })}
                placeholder="Brief description..."
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="calc-type">Calculator Type</Label>
              <Select
                value={calculatorForm.calculator_type}
                onValueChange={(value: 'simple' | 'scientific' | 'custom') =>
                  setCalculatorForm({ ...calculatorForm, calculator_type: value })
                }
              >
                <SelectTrigger id="calc-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="simple">Simple Calculator</SelectItem>
                  <SelectItem value="scientific">Scientific Calculator</SelectItem>
                  <SelectItem value="custom">Custom Formula Calculator</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {calculatorForm.calculator_type === 'custom' && (
              <>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Input Fields</Label>
                    <Button variant="outline" size="sm" onClick={addInputField}>
                      <Plus className="mr-2 h-4 w-4" />
                      Add Field
                    </Button>
                  </div>
                  {calculatorForm.input_fields.map((field, index) => (
                    <Card key={index}>
                      <CardContent className="pt-4 space-y-2">
                        <div className="flex gap-2">
                          <Input
                            placeholder="Field name (e.g., length)"
                            value={field.name}
                            onChange={(e) => updateInputField(index, { name: e.target.value })}
                          />
                          <Input
                            placeholder="Label (e.g., Length)"
                            value={field.label}
                            onChange={(e) => updateInputField(index, { label: e.target.value })}
                          />
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => removeInputField(index)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                        <Input
                          placeholder="Hindi label (optional)"
                          value={field.label_hindi || ''}
                          onChange={(e) => updateInputField(index, { label_hindi: e.target.value })}
                        />
                      </CardContent>
                    </Card>
                  ))}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="calc-logic">Formula Logic (JavaScript)</Label>
                  <Textarea
                    id="calc-logic"
                    value={calculatorForm.formula_logic}
                    onChange={(e) => setCalculatorForm({ ...calculatorForm, formula_logic: e.target.value })}
                    placeholder="e.g., return length * width;"
                    rows={4}
                    className="font-mono text-sm"
                  />
                  <p className="text-xs text-muted-foreground">
                    Use field names as variables. Example: return length * width;
                  </p>
                </div>
              </>
            )}

            <div className="flex items-center justify-between">
              <Label htmlFor="calc-enabled">Enabled</Label>
              <Switch
                id="calc-enabled"
                checked={calculatorForm.is_enabled}
                onCheckedChange={(checked) => setCalculatorForm({ ...calculatorForm, is_enabled: checked })}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="calc-tests">Allow in Tests</Label>
              <Switch
                id="calc-tests"
                checked={calculatorForm.allow_in_tests}
                onCheckedChange={(checked) =>
                  setCalculatorForm({ ...calculatorForm, allow_in_tests: checked })
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCalculatorDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveCalculator}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
