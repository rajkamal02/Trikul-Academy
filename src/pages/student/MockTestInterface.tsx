/**
 * Mock Test Interface - Premium Exam UI
 * 
 * Features:
 * - Real exam-like interface
 * - Timer countdown
 * - Question navigation panel
 * - Mark for review
 * - Auto-save answers
 * - Submit with confirmation
 */

import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Clock,
  ChevronLeft,
  ChevronRight,
  Flag,
  CheckCircle2,
  Circle,
  AlertCircle,
  Loader2,
  Calculator as CalcIcon,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { useCalculator } from '@/contexts/CalculatorContext';
import { DraggableCalculator } from '@/components/calculator/DraggableCalculator';
import {
  getMockTestById,
  getQuestionsByTest,
  startTestAttempt,
  getActiveAttempt,
  saveAnswer,
  submitTestAttempt,
  getAttemptAnswers,
} from '@/db/api';
import type { MockTest, MockTestQuestion, TestAttempt, TestAnswer, AnswerOption } from '@/types/types';

export default function MockTestInterface() {
  const { testId } = useParams<{ testId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toggle } = useCalculator();

  const [test, setTest] = useState<MockTest | null>(null);
  const [questions, setQuestions] = useState<MockTestQuestion[]>([]);
  const [attempt, setAttempt] = useState<TestAttempt | null>(null);
  const [answers, setAnswers] = useState<Map<string, TestAnswer>>(new Map());
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [isBlurred, setIsBlurred] = useState(false);

  // Security Measures: Right-click, Shortcuts, Visibility
  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      toast.error('Right-click is disabled during the test!');
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      // PrintScreen, Ctrl+P (Print), Ctrl+S (Save), Ctrl+Shift+I (Inspect)
      if (
        e.key === 'PrintScreen' ||
        (e.ctrlKey && (e.key === 'p' || e.key === 's' || e.key === 'i' || e.shiftKey && e.key === 'I'))
      ) {
        e.preventDefault();
        toast.error('This action is strictly prohibited during the exam!');
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        setIsBlurred(true);
        toast.warning('Tab switching detected! Please return to the exam tab.', { duration: 5000 });
      } else {
        setIsBlurred(false);
      }
    };

    window.addEventListener('contextmenu', handleContextMenu);
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('contextmenu', handleContextMenu);
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // Load test and start attempt
  useEffect(() => {
    if (!testId || !user) return;

    const initializeTest = async () => {
      try {
        // Load test details
        const testData = await getMockTestById(testId);
        if (!testData) {
          toast.error('Test not found');
          navigate('/student/mock-tests');
          return;
        }
        setTest(testData);

        // Load questions
        const questionsData = await getQuestionsByTest(testId);
        setQuestions(questionsData);

        // Check for existing attempt or create new one
        let attemptData = await getActiveAttempt(testId, user.id);
        if (!attemptData) {
          attemptData = await startTestAttempt(testId, user.id);
        }
        setAttempt(attemptData);

        // Load existing answers
        const answersData = await getAttemptAnswers(attemptData.id);
        const answersMap = new Map();
        answersData.forEach((answer) => {
          answersMap.set(answer.question_id, answer);
        });
        setAnswers(answersMap);

        // Calculate time remaining
        const startTime = new Date(attemptData.started_at).getTime();
        const now = Date.now();
        const elapsed = Math.floor((now - startTime) / 1000 / 60); // minutes
        const remaining = Math.max(0, testData.duration_minutes - elapsed);
        setTimeRemaining(remaining * 60); // convert to seconds

        setLoading(false);
      } catch (error) {
        console.error('Error initializing test:', error);
        toast.error('Failed to load test');
        navigate('/student/mock-tests');
      }
    };

    initializeTest();
  }, [testId, user, navigate]);

  // Timer countdown
  useEffect(() => {
    if (timeRemaining <= 0 || !attempt) return;

    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeRemaining, attempt]);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const currentQuestion = questions[currentQuestionIndex];
  const currentAnswer = currentQuestion ? answers.get(currentQuestion.id) : null;

  const handleSelectAnswer = async (option: AnswerOption) => {
    if (!currentQuestion || !attempt) return;

    try {
      const answerData = await saveAnswer({
        attempt_id: attempt.id,
        question_id: currentQuestion.id,
        selected_answer: option,
        marked_for_review: currentAnswer?.marked_for_review || false,
      });

      setAnswers((prev) => new Map(prev).set(currentQuestion.id, answerData));
    } catch (error) {
      console.error('Error saving answer:', error);
      toast.error('Failed to save answer');
    }
  };

  const handleMarkForReview = async () => {
    if (!currentQuestion || !attempt) return;

    try {
      const marked = !(currentAnswer?.marked_for_review || false);
      const answerData = await saveAnswer({
        attempt_id: attempt.id,
        question_id: currentQuestion.id,
        selected_answer: currentAnswer?.selected_answer || '',
        marked_for_review: marked,
      });

      setAnswers((prev) => new Map(prev).set(currentQuestion.id, answerData));
      toast.success(marked ? 'Marked for review' : 'Unmarked');
    } catch (error) {
      console.error('Error marking for review:', error);
      toast.error('Failed to mark for review');
    }
  };

  const handleNavigate = (index: number) => {
    if (index >= 0 && index < questions.length) {
      setCurrentQuestionIndex(index);
    }
  };

  const handleAutoSubmit = () => {
    toast.warning('Time is up! Submitting test automatically...');
    setTimeout(() => handleSubmit(), 2000);
  };

  const handleSubmit = async () => {
    if (!attempt || !test) return;

    setSubmitting(true);
    try {
      // Calculate results
      let correct = 0;
      let incorrect = 0;
      let unanswered = 0;
      let score = 0;

      questions.forEach((question) => {
        const answer = answers.get(question.id);
        if (!answer || !answer.selected_answer) {
          unanswered++;
        } else if (answer.selected_answer === question.correct_answer) {
          correct++;
          score += question.marks;
        } else {
          incorrect++;
          score -= question.negative_marks;
        }
      });

      // Calculate time taken
      const startTime = new Date(attempt.started_at).getTime();
      const now = Date.now();
      const timeTaken = Math.floor((now - startTime) / 1000 / 60); // minutes

      // Submit attempt
      await submitTestAttempt(attempt.id, {
        score,
        total_marks: test.total_marks,
        correct_answers: correct,
        incorrect_answers: incorrect,
        unanswered,
        time_taken_minutes: timeTaken,
      });

      toast.success('Test submitted successfully!');
      navigate(`/student/mock-tests/result/${attempt.id}`);
    } catch (error) {
      console.error('Error submitting test:', error);
      toast.error('Failed to submit test');
    } finally {
      setSubmitting(false);
    }
  };

  const getQuestionStatus = (question: MockTestQuestion) => {
    const answer = answers.get(question.id);
    if (answer?.marked_for_review) return 'review';
    if (answer?.selected_answer) return 'answered';
    return 'unanswered';
  };

  const getStatusCounts = () => {
    let answered = 0;
    let review = 0;
    let unanswered = 0;

    questions.forEach((q) => {
      const status = getQuestionStatus(q);
      if (status === 'answered') answered++;
      else if (status === 'review') review++;
      else unanswered++;
    });

    return { answered, review, unanswered };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!test || !currentQuestion) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-muted-foreground">Test not found</p>
      </div>
    );
  }

  const statusCounts = getStatusCounts();

  return (
    <div className={`min-h-screen bg-background transition-all duration-300 ${isBlurred ? 'blur-2xl' : ''}`}>
      <DraggableCalculator />
      {/* Header with Timer */}
      <div className="sticky top-0 z-50 border-b bg-card shadow-sm">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-lg font-bold">{test.title}</h1>
              <p className="text-sm text-muted-foreground">
                Question {currentQuestionIndex + 1} of {questions.length}
              </p>
            </div>

            <div className="flex items-center gap-4">
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-10 w-10 rounded-full bg-primary/10 hover:bg-primary/20"
                onClick={toggle}
                title="Calculator"
              >
                <CalcIcon className="h-5 w-5 text-primary" />
              </Button>

              <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary/10">
                <Clock className="h-5 w-5 text-primary" />
                <span className={`text-lg font-mono font-bold ${timeRemaining < 300 ? 'text-destructive' : 'text-primary'}`}>
                  {formatTime(timeRemaining)}
                </span>
              </div>

              <Button
                variant="destructive"
                onClick={() => setShowSubmitDialog(true)}
                disabled={submitting}
              >
                Submit Test
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Question Panel */}
          <div className="lg:col-span-3 space-y-4">
            {/* Question Card */}
            <Card>
              <CardContent className="p-6 space-y-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-4">
                      <Badge variant="outline">Question {currentQuestion.question_number}</Badge>
                      <Badge variant="secondary">{currentQuestion.marks} Mark(s)</Badge>
                      {currentQuestion.negative_marks > 0 && (
                        <Badge variant="destructive">-{currentQuestion.negative_marks} for wrong answer</Badge>
                      )}
                    </div>

                    <div className="prose prose-sm max-w-none">
                      <p className="text-lg">{currentQuestion.question_text}</p>
                    </div>
                  </div>

                  <Button
                    variant={currentAnswer?.marked_for_review ? 'default' : 'outline'}
                    size="sm"
                    onClick={handleMarkForReview}
                  >
                    <Flag className="h-4 w-4 mr-2" />
                    {currentAnswer?.marked_for_review ? 'Marked' : 'Mark for Review'}
                  </Button>
                </div>

                {/* Options */}
                <div className="space-y-3">
                  {(['A', 'B', 'C', 'D'] as AnswerOption[]).map((option) => {
                    const optionText = currentQuestion[`option_${option.toLowerCase()}` as keyof MockTestQuestion] as string;
                    const isSelected = currentAnswer?.selected_answer === option;

                    return (
                      <button
                        key={option}
                        onClick={() => handleSelectAnswer(option)}
                        className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                          isSelected
                            ? 'border-primary bg-primary/10'
                            : 'border-border hover:border-primary/50 hover:bg-accent'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className={`flex-shrink-0 w-8 h-8 rounded-full border-2 flex items-center justify-center font-bold ${
                              isSelected
                                ? 'border-primary bg-primary text-primary-foreground'
                                : 'border-border'
                            }`}
                          >
                            {option}
                          </div>
                          <span className="flex-1 pt-1">{optionText}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Navigation Buttons */}
            <div className="flex items-center justify-between">
              <Button
                variant="outline"
                onClick={() => handleNavigate(currentQuestionIndex - 1)}
                disabled={currentQuestionIndex === 0}
              >
                <ChevronLeft className="h-4 w-4 mr-2" />
                Previous
              </Button>

              <div className="flex gap-2">
                <Button variant="outline" onClick={handleMarkForReview}>
                  <Flag className="h-4 w-4 mr-2" />
                  Mark & Next
                </Button>
                <Button
                  onClick={() => handleNavigate(currentQuestionIndex + 1)}
                  disabled={currentQuestionIndex === questions.length - 1}
                >
                  Save & Next
                  <ChevronRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
            </div>
          </div>

          {/* Question Navigation Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardContent className="p-4 space-y-4">
                <div>
                  <h3 className="font-semibold mb-3">Question Palette</h3>
                  <div className="grid grid-cols-5 gap-2">
                    {questions.map((q, index) => {
                      const status = getQuestionStatus(q);
                      return (
                        <button
                          key={q.id}
                          onClick={() => handleNavigate(index)}
                          className={`aspect-square rounded flex items-center justify-center text-sm font-medium transition-all ${
                            index === currentQuestionIndex
                              ? 'ring-2 ring-primary ring-offset-2'
                              : ''
                          } ${
                            status === 'answered'
                              ? 'bg-green-500 text-white hover:bg-green-600'
                              : status === 'review'
                              ? 'bg-yellow-500 text-white hover:bg-yellow-600'
                              : 'bg-muted hover:bg-muted/80'
                          }`}
                        >
                          {q.question_number}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2 pt-4 border-t">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded bg-green-500" />
                      <span>Answered</span>
                    </div>
                    <span className="font-bold">{statusCounts.answered}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded bg-yellow-500" />
                      <span>Marked</span>
                    </div>
                    <span className="font-bold">{statusCounts.review}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded bg-muted" />
                      <span>Not Answered</span>
                    </div>
                    <span className="font-bold">{statusCounts.unanswered}</span>
                  </div>
                </div>

                <Progress
                  value={(statusCounts.answered / questions.length) * 100}
                  className="h-2"
                />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Submit Confirmation Dialog */}
      <AlertDialog open={showSubmitDialog} onOpenChange={setShowSubmitDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Submit Test?</AlertDialogTitle>
            <AlertDialogDescription>
              <div className="space-y-3 pt-2">
                <p>Are you sure you want to submit the test? You cannot change your answers after submission.</p>
                <div className="grid grid-cols-3 gap-2 text-sm">
                  <div className="p-2 rounded bg-green-500/10 text-center">
                    <div className="font-bold text-lg">{statusCounts.answered}</div>
                    <div className="text-xs">Answered</div>
                  </div>
                  <div className="p-2 rounded bg-yellow-500/10 text-center">
                    <div className="font-bold text-lg">{statusCounts.review}</div>
                    <div className="text-xs">Marked</div>
                  </div>
                  <div className="p-2 rounded bg-muted text-center">
                    <div className="font-bold text-lg">{statusCounts.unanswered}</div>
                    <div className="text-xs">Unanswered</div>
                  </div>
                </div>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={submitting}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleSubmit} disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                'Submit Test'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
