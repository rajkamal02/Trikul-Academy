import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Plus, 
  Trash2, 
  Edit, 
  ChevronLeft, 
  CheckCircle2, 
  AlertCircle,
  Save,
  Trash
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter,
  DialogDescription
} from '@/components/ui/dialog';
import { 
  getMockTestById, 
  getQuestionsByTest, 
  createMockTestQuestion, 
  updateMockTestQuestion, 
  deleteMockTestQuestion 
} from '@/db/api';
import type { MockTest, MockTestQuestion, AnswerOption } from '@/types/types';
import { toast } from 'sonner';

export default function MockTestQuestions() {
  const { testId } = useParams<{ testId: string }>();
  const navigate = useNavigate();
  const [test, setTest] = useState<MockTest | null>(null);
  const [questions, setQuestions] = useState<MockTestQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Partial<MockTestQuestion> | null>(null);

  useEffect(() => {
    if (testId) {
      loadData();
    }
  }, [testId]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [testData, questionsData] = await Promise.all([
        getMockTestById(testId!),
        getQuestionsByTest(testId!)
      ]);
      setTest(testData);
      setQuestions(questionsData.sort((a, b) => a.question_number - b.question_number));
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveQuestion = async () => {
    if (!editingQuestion?.question_text || !editingQuestion?.option_a || !editingQuestion?.option_b || !editingQuestion?.option_c || !editingQuestion?.option_d || !editingQuestion?.correct_answer) {
      toast.error('Please fill all required fields');
      return;
    }

    try {
      const { id, created_at, updated_at, ...questionData } = editingQuestion as any;
      
      if (id) {
        await updateMockTestQuestion(id, questionData);
        toast.success('Question updated');
      } else {
        const nextNum = questions.length > 0 ? Math.max(...questions.map(q => q.question_number)) + 1 : 1;
        await createMockTestQuestion({
          ...questionData,
          test_id: testId!,
          question_number: nextNum,
          marks: editingQuestion.marks || 1,
          negative_marks: editingQuestion.negative_marks || 0
        });
        toast.success('Question added');
      }
      setDialogOpen(false);
      loadData();
    } catch (error) {
      console.error('Save error:', error);
      toast.error('Failed to save question');
    }
  };

  const handleDeleteQuestion = async (id: string) => {
    if (!confirm('Are you sure you want to delete this question?')) return;
    try {
      await deleteMockTestQuestion(id);
      toast.success('Question deleted');
      loadData();
    } catch (error) {
      toast.error('Failed to delete question');
    }
  };

  const resetForm = () => {
    setEditingQuestion({
      question_text: '',
      question_text_hi: '',
      option_a: '',
      option_b: '',
      option_c: '',
      option_d: '',
      correct_answer: 'A',
      explanation: '',
      explanation_hi: '',
      marks: 1,
      negative_marks: 0.25
    });
    setDialogOpen(true);
  };

  if (loading) return <div className="p-8 text-center">Loading questions...</div>;

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('/admin/mock-tests')}>
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">{test?.title} - Questions</h1>
          <p className="text-muted-foreground">{questions.length} Questions total</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="outline" onClick={() => navigate('/admin/mock-tests')} className="hidden sm:flex">
            <ChevronLeft className="h-4 w-4 mr-2" /> Back
          </Button>
          <Button onClick={resetForm}>
            <Plus className="h-4 w-4 mr-2" /> Add Question
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        {questions.length === 0 ? (
          <Card className="bg-muted/30 border-dashed border-2 p-12 text-center">
            <CardContent>
              <AlertCircle className="mx-auto h-12 w-12 text-muted-foreground opacity-30 mb-4" />
              <h3 className="text-lg font-medium">No questions yet</h3>
              <p className="text-muted-foreground mb-4">Start by adding your first MCQ question to this test.</p>
              <Button onClick={resetForm}>Add First Question</Button>
            </CardContent>
          </Card>
        ) : (
          questions.map((q, idx) => (
            <Card key={q.id} className="relative group">
              <CardHeader className="flex flex-row items-start justify-between pb-2">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="h-6 w-6 rounded-full flex items-center justify-center p-0">
                    {q.question_number}
                  </Badge>
                  <span className="font-semibold text-sm text-muted-foreground">Marks: {q.marks} | Negative: {q.negative_marks}</span>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setEditingQuestion(q); setDialogOpen(true); }}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDeleteQuestion(q.id)}>
                    <Trash className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <p className="font-medium whitespace-pre-wrap">{q.question_text}</p>
                  {q.question_text_hi && <p className="text-muted-foreground italic whitespace-pre-wrap">{q.question_text_hi}</p>}
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {['A', 'B', 'C', 'D'].map((opt) => {
                    const optionText = q[`option_${opt.toLowerCase()}` as keyof MockTestQuestion];
                    const isCorrect = q.correct_answer === opt;
                    return (
                      <div key={opt} className={`p-3 border rounded-lg flex items-center gap-3 ${isCorrect ? 'bg-emerald-50 border-emerald-200' : ''}`}>
                        <div className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold ${isCorrect ? 'bg-emerald-500 text-white' : 'bg-muted'}`}>
                          {opt}
                        </div>
                        <span className="text-sm">{optionText}</span>
                        {isCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-500 ml-auto" />}
                      </div>
                    );
                  })}
                </div>

                {q.explanation && (
                  <div className="p-3 bg-blue-50 border border-blue-100 rounded-lg text-sm text-blue-700">
                    <p className="font-bold flex items-center gap-2 mb-1"><AlertCircle className="h-4 w-4" /> Explanation:</p>
                    <p>{q.explanation}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <div className="flex justify-center py-8">
        <Button variant="outline" size="lg" onClick={() => navigate('/admin/mock-tests')} className="gap-2">
          <ChevronLeft className="h-5 w-5" /> Back to Mock Test List
        </Button>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingQuestion?.id ? 'Edit Question' : 'Add New Question'}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Question Text (English)*</Label>
                <Textarea 
                  className="h-24"
                  value={editingQuestion?.question_text || ''} 
                  onChange={(e) => setEditingQuestion(prev => ({ ...prev!, question_text: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>Question Text (Hindi)</Label>
                <Textarea 
                  className="h-24"
                  value={editingQuestion?.question_text_hi || ''} 
                  onChange={(e) => setEditingQuestion(prev => ({ ...prev!, question_text_hi: e.target.value }))}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Correct Answer*</Label>
                  <Select 
                    value={editingQuestion?.correct_answer || 'A'} 
                    onValueChange={(val: AnswerOption) => setEditingQuestion(prev => ({ ...prev!, correct_answer: val }))}
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="A">Option A</SelectItem>
                      <SelectItem value="B">Option B</SelectItem>
                      <SelectItem value="C">Option C</SelectItem>
                      <SelectItem value="D">Option D</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Marks</Label>
                  <Input 
                    type="number" 
                    step="0.1"
                    value={editingQuestion?.marks || 1} 
                    onChange={(e) => setEditingQuestion(prev => ({ ...prev!, marks: parseFloat(e.target.value) }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Negative Marks</Label>
                  <Input 
                    type="number" 
                    step="0.01"
                    value={editingQuestion?.negative_marks || 0} 
                    onChange={(e) => setEditingQuestion(prev => ({ ...prev!, negative_marks: parseFloat(e.target.value) }))}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3">
                <div className="space-y-2">
                  <Label>Option A*</Label>
                  <Input value={editingQuestion?.option_a || ''} onChange={(e) => setEditingQuestion(prev => ({ ...prev!, option_a: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label>Option B*</Label>
                  <Input value={editingQuestion?.option_b || ''} onChange={(e) => setEditingQuestion(prev => ({ ...prev!, option_b: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label>Option C*</Label>
                  <Input value={editingQuestion?.option_c || ''} onChange={(e) => setEditingQuestion(prev => ({ ...prev!, option_c: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label>Option D*</Label>
                  <Input value={editingQuestion?.option_d || ''} onChange={(e) => setEditingQuestion(prev => ({ ...prev!, option_d: e.target.value }))} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Explanation (English)</Label>
                <Textarea value={editingQuestion?.explanation || ''} onChange={(e) => setEditingQuestion(prev => ({ ...prev!, explanation: e.target.value }))} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSaveQuestion}>Save Question</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
