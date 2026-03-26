import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Calculator as CalculatorIcon, FileText, Search, X, Eye, BookOpen, SearchX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ContentFilter, FilterState } from '@/components/common/ContentFilter';
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import { useLanguage } from '@/contexts/LanguageContext';
import {
  getFormulaCategoriesWithContent,
  getFormulasByCategory,
  getCalculatorsByCategory,
  getAllFormulas, 
  getAllCalculators
} from '@/db/api';
import type { FormulaCategoryWithContent, Formula, Calculator } from '@/types/types';
import { ScientificCalculator } from '@/components/calculator/ScientificCalculator';

export default function StudentFormulaHub() {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<FormulaCategoryWithContent[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<FormulaCategoryWithContent | null>(null);
  const [formulas, setFormulas] = useState<Formula[]>([]);
  const [calculators, setCalculators] = useState<Calculator[]>([]);
  const [allFormulas, setAllFormulas] = useState<Formula[]>([]);
  const [allCalculators, setAllCalculators] = useState<Calculator[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCalculator, setSelectedCalculator] = useState<Calculator | null>(null);
  const [calculatorInputs, setCalculatorInputs] = useState<Record<string, number>>({});
  const [calculatorResult, setCalculatorResult] = useState<number | null>(null);
  
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    subject: 'all',
    topic: 'all',
    category: 'all',
    sort: 'newest',
  });

  useEffect(() => {
    loadCategories();
    loadAllContent();
  }, []);

  useEffect(() => {
    if (selectedCategory && !isFiltering) {
      loadCategoryContent(selectedCategory.id);
    }
  }, [selectedCategory]);

  const loadAllContent = async () => {
    try {
      const [allF, allC] = await Promise.all([
        getAllFormulas(),
        getAllCalculators()
      ]);
      
      setAllFormulas(allF.filter(f => f.is_enabled));
      setAllCalculators(allC.filter(c => c.is_enabled));
    } catch (err) {
      console.error("Error loading all content for search", err);
    }
  };

  const loadCategories = async () => {
    try {
      setLoading(true);
      const data = await getFormulaCategoriesWithContent();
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
      setFormulas(formulasData.filter((f) => f.is_enabled));
      setCalculators(calculatorsData.filter((c) => c.is_enabled));
    } catch (error) {
      console.error('Error loading category content:', error);
      toast.error('Failed to load content');
    }
  };

  const openCalculator = (calculator: Calculator) => {
    setSelectedCalculator(calculator);
    setCalculatorInputs({});
    setCalculatorResult(null);
  };

  const closeCalculator = () => {
    setSelectedCalculator(null);
    setCalculatorInputs({});
    setCalculatorResult(null);
  };

  const handleCalculate = () => {
    if (!selectedCalculator) return;

    try {
      if (selectedCalculator.calculator_type === 'simple') {
        // Simple calculator logic would go here
        toast.info('Simple calculator functionality');
      } else if (selectedCalculator.calculator_type === 'scientific') {
        // Scientific calculator logic would go here
        toast.info('Scientific calculator functionality');
      } else if (selectedCalculator.calculator_type === 'custom') {
        // Execute custom formula logic
        if (!selectedCalculator.formula_logic) {
          toast.error('Calculator formula not configured');
          return;
        }

        // Check if all required inputs are provided
        const missingInputs = selectedCalculator.input_fields.filter(
          (field) => field.required && !calculatorInputs[field.name]
        );

        if (missingInputs.length > 0) {
          toast.error('Please fill in all required fields');
          return;
        }

        // Create a function from the formula logic
        const func = new Function(...Object.keys(calculatorInputs), selectedCalculator.formula_logic);
        const result = func(...Object.values(calculatorInputs));
        setCalculatorResult(result);
      }
    } catch (error) {
      console.error('Calculation error:', error);
      toast.error('Error performing calculation');
    }
  };

  const isFiltering = filters.search || filters.category !== 'all' || filters.sort !== 'newest';

  const filteredContent = useMemo(() => {
    if (!isFiltering) return { formulas: [], calculators: [] };

    let fResult = [...allFormulas];
    let cResult = [...allCalculators];

    if (filters.search) {
      const q = filters.search.toLowerCase();
      fResult = fResult.filter(f => f.title.toLowerCase().includes(q) || f.content.toLowerCase().includes(q));
      cResult = cResult.filter(c => c.name.toLowerCase().includes(q) || c.description?.toLowerCase().includes(q));
    }

    if (filters.category !== 'all') {
        // Here we can map categories if we have ids
        // For now let's assume filtering by type (formula vs calculator)
        if (filters.category === 'formulas') {
            cResult = [];
        } else if (filters.category === 'calculators') {
            fResult = [];
        }
    }

    return { formulas: fResult, calculators: cResult };
  }, [allFormulas, allCalculators, filters, isFiltering]);

  // Use either the selected category content OR the global filtered content
  const displayFormulas = isFiltering ? filteredContent.formulas : formulas;
  const displayCalculators = isFiltering ? filteredContent.calculators : calculators;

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
      <div className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => navigate('/student')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl xl:text-3xl font-bold">
              Formula & Calculator Hub
            </h1>
            <p className="text-sm text-muted-foreground">
              View formulas and use calculators
            </p>
          </div>
        </div>
      </div>

      <div className="mb-8">
        <ContentFilter 
            onFilterChange={setFilters}
            categories={[
              { id: 'all', title: 'All Resources' },
              { id: 'formulas', title: 'Formulas Only' },
              { id: 'calculators', title: 'Calculators Only' },
            ]}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-4">
        {!isFiltering && (
            <Card className="xl:col-span-1 h-fit">
            <CardHeader>
                <CardTitle>Categories</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
                {categories.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                    No categories available
                </p>
                ) : (
                categories.map((category) => (
                    <div
                    key={category.id}
                    className={`rounded-lg border p-3 cursor-pointer transition-colors ${
                        selectedCategory?.id === category.id
                        ? 'border-primary bg-primary/5'
                        : 'hover:bg-muted'
                    }`}
                    onClick={() => setSelectedCategory(category)}
                    >
                    <p className="font-medium">
                        {category.name}
                    </p>
                    {category.description && (
                        <p className="text-xs text-muted-foreground">{category.description}</p>
                    )}
                    </div>
                ))
                )}
            </CardContent>
            </Card>
        )}

        <div className={isFiltering ? "xl:col-span-4" : "xl:col-span-3"}>
          {isFiltering ? (
             <div className="space-y-8">
                <div>
                    <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                        <FileText className="h-5 w-5" /> Found Formulas ({displayFormulas.length})
                    </h2>
                    {displayFormulas.length === 0 ? (
                        <p className="text-muted-foreground text-sm">No formulas found matching your search.</p>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {displayFormulas.map(formula => (
                                <Card key={formula.id}>
                                    <CardHeader>
                                    <CardTitle className="text-lg">
                                        {formula.title}
                                    </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                    <div className="rounded-lg bg-muted p-3 font-mono text-sm truncate">
                                        {formula.content}
                                    </div>
                                    <Button size="sm" variant="outline" className="w-full" onClick={() => {
                                        // If we are filtering, we might want to navigate to the category or open a modal
                                        // For now, let's just do nothing or maybe open modal?
                                        // The original design has tabs. 
                                        // Let's reset filter and select category if we want to view details? 
                                        // Or just show content here.
                                    }}>
                                        View Details
                                    </Button>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}
                </div>

                <div>
                    <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                        <CalculatorIcon className="h-5 w-5" /> Found Calculators ({displayCalculators.length})
                    </h2>
                    {displayCalculators.length === 0 ? (
                         <p className="text-muted-foreground text-sm">No calculators found matching your search.</p>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {displayCalculators.map(calculator => (
                                <Card key={calculator.id} className="cursor-pointer hover:border-primary transition-colors">
                                <CardHeader>
                                  <CardTitle className="text-lg flex items-center gap-2">
                                    <CalculatorIcon className="h-5 w-5" />
                                    {calculator.name}
                                  </CardTitle>
                                </CardHeader>
                                <CardContent>
                                  <Button className="w-full" onClick={() => openCalculator(calculator)}>
                                    Open Calculator
                                  </Button>
                                </CardContent>
                              </Card>
                            ))}
                        </div>
                    )}
                </div>
             </div>
          ) : selectedCategory ? (
            <Tabs defaultValue="formulas">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="formulas">
                  <FileText className="mr-2 h-4 w-4" />
                  Formulas ({displayFormulas.length})
                </TabsTrigger>
                <TabsTrigger value="calculators">
                  <CalculatorIcon className="mr-2 h-4 w-4" />
                  Calculators ({displayCalculators.length})
                </TabsTrigger>
                <TabsTrigger value="advanced">
                  <CalculatorIcon className="mr-2 h-4 w-4" />
                  🧮 Advanced Calculator
                </TabsTrigger>
              </TabsList>

              <TabsContent value="formulas" className="space-y-4">
                {displayFormulas.length === 0 ? (
                  <Card>
                    <CardContent className="flex h-40 items-center justify-center">
                      <p className="text-muted-foreground">
                        No formulas available
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid gap-4">
                    {displayFormulas.map((formula) => (
                      <Card key={formula.id}>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0">
                          <CardTitle className="text-lg">
                            {formula.title}
                          </CardTitle>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-primary hover:bg-primary/10"
                            title="Open in Scientific Calculator"
                            onClick={() => {
                              // Switch to advanced tab
                              const tabTrigger = document.querySelector('[value="advanced"]') as HTMLButtonElement;
                              if (tabTrigger) tabTrigger.click();
                            }}
                          >
                            <CalculatorIcon className="h-4 w-4" />
                          </Button>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div>
                            <p className="text-sm font-medium mb-2">
                              Formula:
                            </p>
                            <div className="rounded-lg bg-muted p-4 font-mono text-lg">
                              {formula.content}
                            </div>
                          </div>
                          {(formula.explanation) && (
                            <div>
                              <p className="text-sm font-medium mb-2">
                                Explanation:
                              </p>
                              <p className="text-sm text-muted-foreground">
                                {formula.explanation}
                              </p>
                            </div>
                          )}
                          {formula.image_url && (
                            <div>
                              <img
                                src={formula.image_url}
                                alt={formula.title}
                                className="max-w-full rounded-lg border"
                              />
                            </div>
                          )}
                          {formula.pdf_url && (
                            <div className="pt-4 border-t">
                              <p className="text-sm font-medium mb-3 flex items-center gap-2">
                                <FileText className="h-4 w-4 text-primary" />
                                Study Document:
                              </p>
                              <div className="rounded-xl border bg-muted/30 p-4 flex items-center justify-between group hover:bg-muted/50 transition-colors">
                                <div className="flex items-center gap-3">
                                  <div className="h-10 w-10 rounded-lg bg-destructive/10 flex items-center justify-center">
                                    <FileText className="h-6 w-6 text-destructive" />
                                  </div>
                                  <div>
                                    <p className="text-sm font-bold truncate max-w-[200px] md:max-w-md">
                                      {formula.title} Study Material
                                    </p>
                                    <p className="text-[10px] text-muted-foreground uppercase tracking-widest">PDF Document</p>
                                  </div>
                                </div>
                                <Button 
                                  variant="outline" 
                                  size="sm" 
                                  className="font-bold border-2"
                                  onClick={() => window.open(formula.pdf_url as string, '_blank')}
                                >
                                  <Eye className="mr-2 h-4 w-4" />
                                  View PDF
                                </Button>
                              </div>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="calculators" className="space-y-4">
                {displayCalculators.length === 0 ? (
                  <Card>
                    <CardContent className="flex h-40 items-center justify-center">
                      <p className="text-muted-foreground">
                        No calculators available
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid gap-4 xl:grid-cols-2">
                    {displayCalculators.map((calculator) => (
                      <Card key={calculator.id} className="cursor-pointer hover:border-primary transition-colors">
                        <CardHeader>
                          <CardTitle className="text-lg flex items-center gap-2">
                            <CalculatorIcon className="h-5 w-5" />
                            {calculator.name}
                          </CardTitle>
                          {calculator.description && (
                            <CardDescription>{calculator.description}</CardDescription>
                          )}
                        </CardHeader>
                        <CardContent>
                          <Button className="w-full" onClick={() => openCalculator(calculator)}>
                            Open Calculator
                          </Button>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="advanced" className="space-y-4">
                <Card className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 via-background to-background overflow-hidden">
                  <CardHeader className="border-b bg-muted/30">
                    <div className="flex items-center gap-3">
                      <div className="bg-primary p-2 rounded-xl shadow-lg">
                        <CalculatorIcon className="h-6 w-6 text-primary-foreground" />
                      </div>
                      <div>
                        <CardTitle className="text-xl">🧮 Professional Scientific Calculator</CardTitle>
                        <CardDescription>Support for trigonometry, logarithms, and advanced expressions</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-6">
                    <ScientificCalculator />
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          ) : (
            <Card>
              <CardContent className="flex h-96 items-center justify-center">
                <p className="text-muted-foreground">
                  Select a category to view formulas and calculators
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Calculator Dialog */}
      <Dialog open={!!selectedCalculator} onOpenChange={(open) => !open && closeCalculator()}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CalculatorIcon className="h-5 w-5" />
              {selectedCalculator && selectedCalculator.name}
            </DialogTitle>
            {selectedCalculator?.description && (
              <DialogDescription>{selectedCalculator.description}</DialogDescription>
            )}
          </DialogHeader>

          {selectedCalculator?.calculator_type === 'custom' && (
            <div className="space-y-4">
              {selectedCalculator.input_fields.map((field) => (
                <div key={field.name} className="space-y-2">
                  <Label htmlFor={field.name}>
                    {field.label}
                    {field.required && <span className="text-destructive"> *</span>}
                  </Label>
                  <Input
                    id={field.name}
                    type={field.type}
                    placeholder={field.placeholder}
                    value={calculatorInputs[field.name] || ''}
                    onChange={(e) =>
                      setCalculatorInputs({
                        ...calculatorInputs,
                        [field.name]: parseFloat(e.target.value) || 0,
                      })
                    }
                  />
                </div>
              ))}

              <Button className="w-full" onClick={handleCalculate}>
                Calculate
              </Button>

              {calculatorResult !== null && (
                <div className="rounded-lg border bg-primary/5 p-4">
                  <p className="text-sm font-medium mb-1">
                    Result:
                  </p>
                  <p className="text-2xl font-bold">{calculatorResult.toFixed(2)}</p>
                </div>
              )}
            </div>
          )}

          {selectedCalculator?.calculator_type === 'simple' && (
            <div className="py-4">
              <ScientificCalculator />
            </div>
          )}

          {selectedCalculator?.calculator_type === 'scientific' && (
            <div className="py-4">
              <ScientificCalculator />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
