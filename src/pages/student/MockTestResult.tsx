import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Trophy, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  Search, 
  ChevronRight,
  ArrowLeft,
  Share2,
  Download,
  BookOpen
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from '@/components/ui/tabs';
import { 
  getAttemptById, 
  getAttemptAnswers, 
  getMockTestById 
} from '@/db/api';
import type { TestAttempt, TestAnswer, MockTest, MockTestQuestion } from '@/types/types';
import { toast } from 'sonner';

export default function MockTestResult() {
  const { attemptId } = useParams<{ attemptId: string }>();
  const navigate = useNavigate();
  const [attempt, setAttempt] = useState<TestAttempt | null>(null);
  const [test, setTest] = useState<MockTest | null>(null);
  const [answers, setAnswers] = useState<TestAnswer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (attemptId) {
      loadResult();
    }
  }, [attemptId]);

  const loadResult = async () => {
    setLoading(true);
    try {
      const attemptData = await getAttemptById(attemptId!);
      if (!attemptData) {
        toast.error('Result not found');
        navigate('/student/mock-tests');
        return;
      }
      setAttempt(attemptData);

      const [testData, answersData] = await Promise.all([
        getMockTestById(attemptData.test_id),
        getAttemptAnswers(attemptId!)
      ]);
      setTest(testData);
      setAnswers(answersData);
    } catch (error) {
      toast.error('Failed to load results');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-8 text-center">Analysing your performance...</div>;
  if (!attempt || !test) return null;

  const scorePercentage = ((attempt.score || 0) / (attempt.total_marks || 1)) * 100;
  const isPassed = (attempt.score || 0) >= (test.passing_marks || 0);

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center gap-4 mb-2">
        <Button variant="ghost" size="icon" onClick={() => navigate('/student/mock-tests')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-2xl font-bold">Exam Analysis</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Score Overview */}
        <Card className="lg:col-span-1 border-none shadow-xl bg-gradient-to-br from-primary/10 to-indigo-500/10">
          <CardHeader className="text-center pb-2">
            <div className={`mx-auto h-20 w-20 rounded-full flex items-center justify-center mb-4 ${isPassed ? 'bg-emerald-500 text-white' : 'bg-destructive text-white'}`}>
              <Trophy className="h-10 w-10" />
            </div>
            <CardTitle className="text-3xl font-extrabold">{attempt.score || 0} / {attempt.total_marks || 0}</CardTitle>
            <CardDescription className="text-lg font-bold">
              {isPassed ? <span className="text-emerald-600">PASSED</span> : <span className="text-destructive">RETRY NEEDED</span>}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <div className="flex justify-between text-sm font-bold">
                <span>Accuracy</span>
                <span>{scorePercentage.toFixed(1)}%</span>
              </div>
              <Progress value={scorePercentage} className={`h-3 ${isPassed ? 'bg-emerald-100' : 'bg-red-100'}`} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/50 rounded-xl p-3 text-center shadow-sm">
                <p className="text-[10px] text-muted-foreground uppercase font-bold mb-1">Correct</p>
                <p className="text-xl font-bold text-emerald-600">{attempt.correct_answers}</p>
              </div>
              <div className="bg-white/50 rounded-xl p-3 text-center shadow-sm">
                <p className="text-[10px] text-muted-foreground uppercase font-bold mb-1">Incorrect</p>
                <p className="text-xl font-bold text-destructive">{attempt.incorrect_answers}</p>
              </div>
              <div className="bg-white/50 rounded-xl p-3 text-center shadow-sm">
                <p className="text-[10px] text-muted-foreground uppercase font-bold mb-1">Skipped</p>
                <p className="text-xl font-bold text-amber-600">{attempt.unanswered}</p>
              </div>
              <div className="bg-white/50 rounded-xl p-3 text-center shadow-sm">
                <p className="text-[10px] text-muted-foreground uppercase font-bold mb-1">Time Taken</p>
                <p className="text-xl font-bold text-indigo-600">{attempt.time_taken_minutes || 0}m</p>
              </div>
            </div>

            <Button className="w-full rounded-xl h-12 font-bold shadow-lg" variant="default" onClick={() => navigate(`/student/mock-tests/${test.id}/attempt`)}>
              Re-attempt Test
            </Button>
          </CardContent>
        </Card>

        {/* Question-wise Analysis */}
        <div className="lg:col-span-2 space-y-6">
          <Tabs defaultValue="all" className="w-full">
            <TabsList className="bg-muted/50 w-full h-auto p-1 flex overflow-x-auto">
              <TabsTrigger value="all" className="flex-1 py-3 font-bold">All Questions</TabsTrigger>
              <TabsTrigger value="correct" className="flex-1 py-3 font-bold text-emerald-600">Correct</TabsTrigger>
              <TabsTrigger value="incorrect" className="flex-1 py-3 font-bold text-destructive">Incorrect</TabsTrigger>
              <TabsTrigger value="skipped" className="flex-1 py-3 font-bold text-amber-600">Skipped</TabsTrigger>
            </TabsList>

            <TabsContent value="all" className="space-y-4 mt-6">
              {answers.map((ans, idx) => (
                <QuestionReviewCard key={ans.id} answer={ans} index={idx + 1} />
              ))}
            </TabsContent>
            
            <TabsContent value="correct" className="space-y-4 mt-6">
              {answers.filter(a => a.is_correct).map((ans, idx) => (
                <QuestionReviewCard key={ans.id} answer={ans} index={idx + 1} />
              ))}
            </TabsContent>

            <TabsContent value="incorrect" className="space-y-4 mt-6">
              {answers.filter(a => !a.is_correct && a.selected_answer).map((ans, idx) => (
                <QuestionReviewCard key={ans.id} answer={ans} index={idx + 1} />
              ))}
            </TabsContent>

            <TabsContent value="skipped" className="space-y-4 mt-6">
              {answers.filter(a => !a.selected_answer).map((ans, idx) => (
                <QuestionReviewCard key={ans.id} answer={ans} index={idx + 1} />
              ))}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}

function QuestionReviewCard({ answer, index }: { answer: TestAnswer, index: number }) {
  const q = answer.question;
  if (!q) return null;

  return (
    <Card className={`overflow-hidden rounded-2xl border-2 ${answer.is_correct ? 'border-emerald-100' : answer.selected_answer ? 'border-destructive/10' : 'border-amber-100'}`}>
      <div className={`h-2 ${answer.is_correct ? 'bg-emerald-500' : answer.selected_answer ? 'bg-destructive' : 'bg-amber-500'}`} />
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <Badge variant="outline" className="mb-2">Question {index}</Badge>
          <Badge className={answer.is_correct ? 'bg-emerald-500' : answer.selected_answer ? 'bg-destructive' : 'bg-amber-500'}>
            {answer.is_correct ? 'CORRECT' : answer.selected_answer ? 'INCORRECT' : 'SKIPPED'}
          </Badge>
        </div>
        <p className="font-bold whitespace-pre-wrap">{q.question_text}</p>
        {q.question_text_hi && <p className="text-muted-foreground italic text-sm">{q.question_text_hi}</p>}
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {['A', 'B', 'C', 'D'].map((opt) => {
            const optKey = `option_${opt.toLowerCase()}` as keyof MockTestQuestion;
            const isCorrect = q.correct_answer === opt;
            const isSelected = answer.selected_answer === opt;
            
            let bgClass = 'bg-muted/30';
            if (isCorrect) bgClass = 'bg-emerald-50 border-emerald-200 text-emerald-700';
            if (isSelected && !isCorrect) bgClass = 'bg-destructive/5 border-destructive/20 text-destructive';

            return (
              <div key={opt} className={`p-3 border rounded-xl flex items-center gap-3 ${bgClass}`}>
                <div className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold ${isCorrect ? 'bg-emerald-500 text-white' : isSelected ? 'bg-destructive text-white' : 'bg-muted'}`}>
                  {opt}
                </div>
                <span className="text-sm font-medium">{q[optKey] as string}</span>
                {isCorrect && <CheckCircle2 className="h-4 w-4 ml-auto" />}
                {isSelected && !isCorrect && <XCircle className="h-4 w-4 ml-auto" />}
              </div>
            );
          })}
        </div>

        {(q.explanation || q.explanation_hi) && (
          <div className="p-4 bg-primary/5 rounded-2xl space-y-2">
            <h5 className="font-bold flex items-center gap-2 text-primary">
              <BookOpen className="h-4 w-4" /> Explanation
            </h5>
            <div className="text-sm leading-relaxed whitespace-pre-wrap">
              {q.explanation}
              {q.explanation_hi && <p className="mt-2 text-muted-foreground italic">{q.explanation_hi}</p>}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
