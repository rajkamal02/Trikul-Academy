import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { StudentLayout } from '@/components/layouts/StudentLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Clock, CheckCircle, XCircle, Circle } from 'lucide-react';
import { supabase } from '@/db/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

interface Question {
  id: string;
  question_text: string;
  question_text_en: string;
  question_text_hi: string;
  question_image_url?: string;
  option_a: string;
  option_a_en: string;
  option_a_hi: string;
  option_b: string;
  option_b_en: string;
  option_b_hi: string;
  option_c: string;
  option_c_en: string;
  option_c_hi: string;
  option_d: string;
  option_d_en: string;
  option_d_hi: string;
  correct_answer: string;
  marks: number;
}

interface Test {
  id: string;
  title_en: string;
  title_hi: string;
  duration_minutes: number;
  passing_score: number;
}

export default function TestAttempt() {
  const { testId } = useParams();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const { toast } = useToast();

  const [test, setTest] = useState<Test | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [language, setLanguage] = useState<'en' | 'hi'>('en');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [attemptId, setAttemptId] = useState<string>('');
  const [timeLeft, setTimeLeft] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showLanguageDialog, setShowLanguageDialog] = useState(true);

  useEffect(() => {
    if (testId && !showLanguageDialog) {
      loadTest();
      loadQuestions();
      createAttempt();
    }
  }, [testId, showLanguageDialog]);

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && attemptId) {
      handleSubmit();
    }
  }, [timeLeft, attemptId]);

  const loadTest = async () => {
    if (!testId) return;

    const { data, error } = await supabase
      .from('tests')
      .select('*')
      .eq('id', testId)
      .single();

    if (error) {
      console.error('Error loading test:', error);
      toast({
        title: 'Error',
        description: 'Failed to load test',
        variant: 'destructive',
      });
      navigate('/student/tests');
      return;
    }

    const testData = data as any;
    setTest(testData);
    setTimeLeft(testData.duration_minutes * 60);
  };

  const loadQuestions = async () => {
    if (!testId) return;

    setLoading(true);
    const { data, error } = await supabase
      .from('test_questions')
      .select('*')
      .eq('test_id', testId)
      .order('display_order');

    if (error) {
      console.error('Error loading questions:', error);
    } else {
      setQuestions(data || []);
    }
    setLoading(false);
  };

  const createAttempt = async () => {
    if (!testId || !profile?.id) return;

    // Check if already attempted
    const { data: existingAttempt } = await supabase
      .from('test_attempts')
      .select('id')
      .eq('test_id', testId)
      .eq('user_id', profile.id)
      .single();

    if (existingAttempt) {
      toast({
        title: 'Already Attempted',
        description: 'You have already attempted this test',
        variant: 'destructive',
      });
      navigate('/student/tests');
      return;
    }

    const { data, error } = await supabase
      .from('test_attempts')
      .insert([{
        test_id: testId,
        user_id: profile.id,
        language: language,
        total_questions: 0,
      }] as any)
      .select()
      .single();

    if (error) {
      console.error('Error creating attempt:', error);
      toast({
        title: 'Error',
        description: 'Failed to start test',
        variant: 'destructive',
      });
      navigate('/student/tests');
    } else {
      setAttemptId((data as any).id);
    }
  };

  const handleAnswerChange = (questionId: string, answer: string) => {
    setAnswers({ ...answers, [questionId]: answer });
  };

  const handleSubmit = async () => {
    if (submitting) return;
    
    if (!attemptId || !testId) return;

    setSubmitting(true);

    // Calculate results
    let correctAnswers = 0;
    let wrongAnswers = 0;
    let skippedQuestions = 0;
    let totalScore = 0;
    let maxScore = 0;

    const answerInserts: any[] = [];

    for (const question of questions) {
      maxScore += question.marks;
      const selectedAnswer = answers[question.id];

      if (!selectedAnswer) {
        skippedQuestions++;
        answerInserts.push({
          attempt_id: attemptId,
          question_id: question.id,
          selected_answer: null,
          is_correct: false,
        });
      } else {
        const isCorrect = selectedAnswer === question.correct_answer;
        if (isCorrect) {
          correctAnswers++;
          totalScore += question.marks;
        } else {
          wrongAnswers++;
        }
        answerInserts.push({
          attempt_id: attemptId,
          question_id: question.id,
          selected_answer: selectedAnswer,
          is_correct: isCorrect,
        });
      }
    }

    const percentage = maxScore > 0 ? (totalScore / maxScore) * 100 : 0;
    const isPassed = percentage >= (test?.passing_score || 0);

    // Insert answers
    if (answerInserts.length > 0) {
      // @ts-expect-error - Supabase type mismatch
      await supabase.from('test_answers').insert(answerInserts);
    }

    // Update attempt
    await supabase
      .from('test_attempts')
      // @ts-expect-error - Supabase type mismatch
      .update({
        submitted_at: new Date().toISOString(),
        total_questions: questions.length,
        correct_answers: correctAnswers,
        wrong_answers: wrongAnswers,
        skipped_questions: skippedQuestions,
        score: totalScore,
        total_marks: maxScore,
        percentage: percentage,
        is_passed: isPassed,
      })
      .eq('id', attemptId);

    toast({
      title: 'Test Submitted',
      description: 'Your test has been submitted successfully',
    });

    navigate(`/student/tests/${testId}/result/${attemptId}`);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleLanguageSelect = (lang: 'en' | 'hi') => {
    setLanguage(lang);
    setShowLanguageDialog(false);
  };

  if (showLanguageDialog) {
    return (
      <StudentLayout>
        <Dialog open={showLanguageDialog} onOpenChange={() => {}}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Select Test Language</DialogTitle>
              <DialogDescription>
                Choose the language in which you want to attempt the test
              </DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-4 py-4">
              <Button
                variant="outline"
                className="h-24"
                onClick={() => handleLanguageSelect('en')}
              >
                <div className="text-center">
                  <div className="text-2xl mb-2">🇬🇧</div>
                  <div className="font-semibold">English</div>
                </div>
              </Button>
              <Button
                variant="outline"
                className="h-24"
                onClick={() => handleLanguageSelect('hi')}
              >
                <div className="text-center">
                  <div className="text-2xl mb-2">🇮🇳</div>
                  <div className="font-semibold">Hindi</div>
                </div>
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </StudentLayout>
    );
  }

  if (loading || !test) {
    return (
      <StudentLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <p>Loading test...</p>
        </div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout>
      <div className="space-y-6">
        {/* Header */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>{language === 'en' ? test.title_en : test.title_hi}</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  {questions.length} Questions
                </p>
              </div>
              <div className="flex items-center gap-4">
                <Badge variant="outline" className="text-lg px-4 py-2">
                  <Clock className="h-4 w-4 mr-2" />
                  {formatTime(timeLeft)}
                </Badge>
                <Button onClick={handleSubmit} disabled={submitting}>
                  {submitting ? 'Submitting...' : 'Submit Test'}
                </Button>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Questions */}
        <div className="space-y-6">
          {questions.map((question, index) => (
            <Card key={question.id}>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <Badge variant="outline" className="mt-1">Q{index + 1}</Badge>
                    <div className="flex-1">
                      <p className="font-medium text-lg">
                        {language === 'en' 
                          ? (question.question_text_en || question.question_text)
                          : (question.question_text_hi || question.question_text)
                        }
                      </p>
                      {question.question_image_url && (
                        <img 
                          src={question.question_image_url} 
                          alt="Question" 
                          className="mt-3 max-w-md rounded border"
                        />
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {answers[question.id] ? (
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      ) : (
                        <Circle className="h-5 w-5 text-muted-foreground" />
                      )}
                      <span className="text-sm text-muted-foreground">{question.marks} mark{question.marks > 1 ? 's' : ''}</span>
                    </div>
                  </div>

                  <RadioGroup
                    value={answers[question.id] || ''}
                    onValueChange={(value) => handleAnswerChange(question.id, value)}
                    className="space-y-3 ml-12"
                  >
                    {['A', 'B', 'C', 'D'].map((option) => {
                      const optionKey = `option_${option.toLowerCase()}`;
                      const optionKeyEn = `${optionKey}_en` as keyof Question;
                      const optionKeyHi = `${optionKey}_hi` as keyof Question;
                      const optionKeyBase = optionKey as keyof Question;
                      
                      const optionText = language === 'en' 
                        ? (question[optionKeyEn] || question[optionKeyBase])
                        : (question[optionKeyHi] || question[optionKeyBase]);
                      
                      return (
                        <div key={option} className="flex items-center space-x-3 p-3 rounded border hover:bg-muted">
                          <RadioGroupItem value={option} id={`${question.id}-${option}`} />
                          <Label htmlFor={`${question.id}-${option}`} className="flex-1 cursor-pointer">
                            <span className="font-semibold mr-2">{option})</span>
                            {optionText}
                          </Label>
                        </div>
                      );
                    })}
                  </RadioGroup>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Submit Button */}
        <Card>
          <CardContent className="py-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">
                  Answered: {Object.keys(answers).length} / {questions.length}
                </p>
              </div>
              <Button onClick={handleSubmit} disabled={submitting} size="lg">
                {submitting ? 'Submitting...' : 'Submit Test'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </StudentLayout>
  );
}
