import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Search, 
  Clock, 
  FileText, 
  ChevronRight, 
  BookOpen, 
  Trophy, 
  ArrowRight,
  Filter,
  Layers,
  GraduationCap
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  getExamCategories, 
  getExamsByCategory, 
  getMockTestsByExam 
} from '@/db/api';
import type { ExamCategory, Exam, MockTest } from '@/types/types';
import { toast } from 'sonner';

export default function MockTestList() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<ExamCategory[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [exams, setExams] = useState<Exam[]>([]);
  const [selectedExamId, setSelectedExamId] = useState<string | null>(null);
  const [mockTests, setMockTests] = useState<MockTest[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    setLoading(true);
    try {
      const data = await getExamCategories();
      setCategories(data.filter(c => c.is_enabled));
      if (data.length > 0) {
        handleCategorySelect(data[0].id);
      }
    } catch (error) {
      toast.error('Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  const handleCategorySelect = async (catId: string) => {
    setSelectedCategoryId(catId);
    setSelectedExamId(null);
    setMockTests([]);
    setLoading(true);
    try {
      const data = await getExamsByCategory(catId);
      setExams(data.filter(e => e.is_enabled));
      if (data.length > 0) {
        handleExamSelect(data[0].id);
      }
    } catch (error) {
      toast.error('Failed to load exams');
    } finally {
      setLoading(false);
    }
  };

  const handleExamSelect = async (examId: string) => {
    setSelectedExamId(examId);
    setLoading(true);
    try {
      const data = await getMockTestsByExam(examId);
      setMockTests(data.filter(t => t.is_enabled));
    } catch (error) {
      toast.error('Failed to load mock tests');
    } finally {
      setLoading(false);
    }
  };

  const filteredTests = mockTests.filter(test => 
    test.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (test.title_hi && test.title_hi.includes(searchQuery))
  );

  return (
    <div className="container mx-auto py-6 space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight">Practice Arena</h1>
          <p className="text-muted-foreground text-lg">Top-tier mock tests to sharpen your skills for success.</p>
        </div>
        <div className="relative w-full md:w-96 group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <Input 
            placeholder="Search Mock Tests..." 
            className="pl-10 h-12 rounded-xl border-2 focus-visible:ring-offset-0 focus-visible:ring-primary/20"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar Navigation */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="rounded-2xl border-none shadow-md bg-muted/30">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <Layers className="h-5 w-5 text-primary" /> Exam Categories
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {loading && categories.length === 0 ? (
                Array(5).fill(0).map((_, i) => <Skeleton key={i} className="h-10 w-full rounded-lg" />)
              ) : (
                categories.map((cat) => (
                  <Button
                    key={cat.id}
                    variant={selectedCategoryId === cat.id ? 'default' : 'ghost'}
                    className={`w-full justify-start text-sm font-semibold rounded-xl h-12 px-4 ${selectedCategoryId === cat.id ? 'shadow-lg shadow-primary/20' : 'hover:bg-primary/5 hover:text-primary'}`}
                    onClick={() => handleCategorySelect(cat.id)}
                  >
                    <LayoutGrid className="h-4 w-4 mr-3" />
                    {cat.name}
                  </Button>
                ))
              )}
            </CardContent>
          </Card>

          {selectedCategoryId && (
            <Card className="rounded-2xl border-none shadow-md bg-primary/5">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <GraduationCap className="h-5 w-5 text-primary" /> Target Exams
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {exams.length === 0 ? (
                  <p className="text-sm text-muted-foreground italic px-2">No exams listed yet.</p>
                ) : (
                  exams.map((exam) => (
                    <Button
                      key={exam.id}
                      variant={selectedExamId === exam.id ? 'secondary' : 'ghost'}
                      className={`w-full justify-between text-sm font-semibold rounded-xl h-12 px-4 border-2 border-transparent ${selectedExamId === exam.id ? 'border-primary/20 bg-white text-primary' : 'hover:bg-primary/5'}`}
                      onClick={() => handleExamSelect(exam.id)}
                    >
                      <span className="flex items-center gap-3">
                        <BookOpen className="h-4 w-4" />
                        {exam.name}
                      </span>
                      {selectedExamId === exam.id && <ChevronRight className="h-4 w-4" />}
                    </Button>
                  ))
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Content Area */}
        <div className="lg:col-span-3">
          <div className="mb-6 flex items-center justify-between">
            <h3 className="text-2xl font-bold flex items-center gap-3">
               <Trophy className="h-6 w-6 text-amber-500" />
               Available Mock Tests
               <Badge variant="secondary" className="ml-2 bg-primary/10 text-primary border-none">{filteredTests.length}</Badge>
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {loading ? (
              Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-48 w-full rounded-2xl" />)
            ) : filteredTests.length === 0 ? (
              <div className="col-span-full py-20 text-center space-y-4 bg-muted/20 rounded-3xl border-2 border-dashed border-muted">
                <FileText className="h-16 w-16 mx-auto text-muted-foreground opacity-20" />
                <div>
                  <h4 className="text-xl font-bold text-muted-foreground">No Practice Tests Found</h4>
                  <p className="text-muted-foreground max-w-sm mx-auto">We couldn't find any mock tests matching your current criteria. Please try another category or search term.</p>
                </div>
              </div>
            ) : (
              filteredTests.map((test) => (
                <Card key={test.id} className="group overflow-hidden rounded-2xl border-none shadow-lg hover:shadow-xl transition-all hover:-translate-y-1">
                  <div className="h-2 bg-primary group-hover:bg-primary-glow transition-colors" />
                  <CardHeader className="pb-4">
                    <div className="flex justify-between items-start mb-2">
                      <Badge className="bg-primary/10 text-primary border-none font-bold uppercase tracking-wider text-[10px]">{test.test_type.replace('_', ' ')}</Badge>
                      <div className="flex items-center text-xs font-bold text-muted-foreground gap-1 bg-muted/50 px-2 py-1 rounded-md">
                        <Clock className="h-3 w-3" /> {test.duration_minutes} MINS
                      </div>
                    </div>
                    <CardTitle className="text-xl group-hover:text-primary transition-colors">{test.title}</CardTitle>
                    {test.title_hi && <CardDescription className="text-sm font-medium italic">{test.title_hi}</CardDescription>}
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="flex items-center justify-between text-sm font-bold p-3 bg-muted/30 rounded-xl">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-primary" />
                        <span>{test.total_questions} Questions</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Trophy className="h-4 w-4 text-amber-500" />
                        <span>{test.total_marks} Marks</span>
                      </div>
                    </div>
                    
                    <Button 
                      className="w-full h-12 rounded-xl font-bold text-base shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all flex items-center justify-center gap-2"
                      onClick={() => navigate(`/student/mock-tests/${test.id}/attempt`)}
                    >
                      Start Challenge <ArrowRight className="h-5 w-5" />
                    </Button>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function LayoutGrid(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="7" height="7" x="3" y="3" rx="1" />
      <rect width="7" height="7" x="14" y="3" rx="1" />
      <rect width="7" height="7" x="14" y="14" rx="1" />
      <rect width="7" height="7" x="3" y="14" rx="1" />
    </svg>
  );
}
