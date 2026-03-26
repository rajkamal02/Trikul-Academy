import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { StudentLayout } from '@/components/layouts/StudentLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, Circle, ArrowLeft } from 'lucide-react';
import { supabase } from '@/db/supabase';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { TestRankingDisplay } from '@/components/test/TestRankingDisplay';

interface TestResult {
  id: string;
  total_questions: number;
  correct_answers: number;
  wrong_answers: number;
  skipped_questions: number;
  score: number;
  total_marks: number;
  percentage: number;
  is_passed: boolean;
  submitted_at: string;
  tests?: {
    title_en: string;
    title_hi: string;
    passing_score: number;
  };
}

interface DetailedAnswer {
  id: string;
  selected_answer: string | null;
  is_correct: boolean;
  test_questions: {
    question_text_en: string;
    question_text_hi: string;
    option_a_en: string;
    option_a_hi: string;
    option_b_en: string;
    option_b_hi: string;
    option_c_en: string;
    option_c_hi: string;
    option_d_en: string;
    option_d_hi: string;
    correct_answer: string;
    explanation_en: string | null;
    explanation_hi: string | null;
  };
}

export default function TestResult() {
  const { testId, attemptId } = useParams();
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { profile } = useAuth();
  const [result, setResult] = useState<TestResult | null>(null);
  const [detailedAnswers, setDetailedAnswers] = useState<DetailedAnswer[]>([]);
  const [loading, setLoading] = useState(true);
  const [showRankings, setShowRankings] = useState(false);

  useEffect(() => {
    if (attemptId) {
      loadResult();
      loadDetailedAnswers();
      loadTestSettings();
    }
  }, [attemptId]);

  const loadTestSettings = async () => {
    if (!testId) return;
    const { data } = await supabase
      .from('tests')
      .select('show_rankings')
      .eq('id', testId)
      .maybeSingle();
    
    if (data && 'show_rankings' in data) {
      setShowRankings((data as any).show_rankings ?? true);
    }
  };

  const loadResult = async () => {
    if (!attemptId) return;

    setLoading(true);
    const { data, error } = await supabase
      .from('test_attempts')
      .select(`
        *,
        tests (
          title_en,
          title_hi,
          passing_score
        )
      `)
      .eq('id', attemptId)
      .single();

    if (error) {
      console.error('Error loading result:', error);
    } else {
      setResult(data as any);
    }
    setLoading(false);
  };

  const loadDetailedAnswers = async () => {
    if (!attemptId) return;

    const { data, error } = await supabase
      .from('test_answers')
      .select(`
        id,
        selected_answer,
        is_correct,
        test_questions (
          question_text_en,
          question_text_hi,
          option_a_en,
          option_a_hi,
          option_b_en,
          option_b_hi,
          option_c_en,
          option_c_hi,
          option_d_en,
          option_d_hi,
          correct_answer,
          explanation_en,
          explanation_hi
        )
      `)
      .eq('attempt_id', attemptId)
      .order('created_at');

    if (error) {
      console.error('Error loading detailed answers:', error);
    } else {
      setDetailedAnswers(data as any);
    }
  };

  const getOptionText = (question: any, option: string) => {
    const optionKey = `option_${option.toLowerCase()}_${language}`;
    return question[optionKey] || '';
  };

  if (loading || !result) {
    return (
      <StudentLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <p>Loading results...</p>
        </div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout>
      <div className="space-y-6 max-w-4xl mx-auto">
        <Button variant="ghost" onClick={() => navigate('/student/tests')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Tests
        </Button>

        {/* Result Header */}
        <Card className={result.is_passed ? 'border-green-500' : 'border-red-500'}>
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              {result.is_passed ? (
                <CheckCircle className="h-20 w-20 text-green-600" />
              ) : (
                <XCircle className="h-20 w-20 text-red-600" />
              )}
            </div>
            <CardTitle className="text-3xl">
              {result.is_passed ? 'Congratulations! You Passed!' : 'Test Not Passed'}
            </CardTitle>
            <p className="text-muted-foreground mt-2">
              {result.tests?.title_en} / {result.tests?.title_hi}
            </p>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              <div className="text-6xl font-bold mb-2">
                {result.percentage.toFixed(2)}%
              </div>
              <p className="text-muted-foreground">
                Passing Score: {result.tests?.passing_score}%
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Performance Summary */}
        <Card>
          <CardHeader>
            <CardTitle>Performance Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="text-3xl font-bold">{result.total_questions}</div>
                <p className="text-sm text-muted-foreground mt-1">Total Questions</p>
              </div>
              <div className="text-center p-4 bg-green-100 dark:bg-green-900 rounded-lg">
                <div className="text-3xl font-bold text-green-600 dark:text-green-400">
                  {result.correct_answers}
                </div>
                <p className="text-sm text-muted-foreground mt-1">Correct Answers</p>
              </div>
              <div className="text-center p-4 bg-red-100 dark:bg-red-900 rounded-lg">
                <div className="text-3xl font-bold text-red-600 dark:text-red-400">
                  {result.wrong_answers}
                </div>
                <p className="text-sm text-muted-foreground mt-1">Wrong Answers</p>
              </div>
              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="text-3xl font-bold">{result.skipped_questions}</div>
                <p className="text-sm text-muted-foreground mt-1">Skipped</p>
              </div>
            </div>

            <div className="mt-6 p-4 bg-primary/10 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="font-semibold">Your Score:</span>
                <span className="text-2xl font-bold">
                  {result.score} / {result.total_marks}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Test Rankings */}
        {testId && profile && (
          <TestRankingDisplay
            testId={testId}
            userId={profile.id}
            showRankings={showRankings}
          />
        )}

        {/* Analysis */}
        <Card>
          <CardHeader>
            <CardTitle>Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Accuracy</span>
                  <span className="text-sm font-medium">
                    {result.total_questions > 0 
                      ? ((result.correct_answers / result.total_questions) * 100).toFixed(1)
                      : 0}%
                  </span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div
                    className="bg-green-600 h-2 rounded-full"
                    style={{
                      width: `${result.total_questions > 0 
                        ? (result.correct_answers / result.total_questions) * 100 
                        : 0}%`,
                    }}
                  />
                </div>
              </div>

              <div className="pt-4 border-t">
                <p className="text-sm text-muted-foreground">
                  {result.is_passed ? (
                    <>
                      Great job! You have successfully passed this test. Keep up the good work and continue learning.
                    </>
                  ) : (
                    <>
                      Don't worry! Review the topics and try to understand the concepts better. 
                      Remember, each test can only be attempted once, so make sure to prepare well for future tests.
                    </>
                  )}
                </p>
              </div>

              <div className="text-xs text-muted-foreground">
                Submitted on: {new Date(result.submitted_at).toLocaleString()}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Detailed Answer Review */}
        {detailedAnswers.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Answer Review</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {detailedAnswers.map((answer, index) => {
                  const question = answer.test_questions;
                  const questionText = language === 'hi' ? question.question_text_hi : question.question_text_en;
                  const explanation = language === 'hi' ? question.explanation_hi : question.explanation_en;

                  return (
                    <div key={answer.id} className="p-4 border rounded-lg space-y-4">
                      {/* Question Number and Status */}
                      <div className="flex items-start gap-3">
                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold">
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium">{questionText}</p>
                        </div>
                        {answer.is_correct ? (
                          <Badge className="bg-green-500">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Correct
                          </Badge>
                        ) : answer.selected_answer ? (
                          <Badge variant="destructive">
                            <XCircle className="h-3 w-3 mr-1" />
                            Wrong
                          </Badge>
                        ) : (
                          <Badge variant="secondary">
                            <Circle className="h-3 w-3 mr-1" />
                            Skipped
                          </Badge>
                        )}
                      </div>

                      {/* Options */}
                      <div className="space-y-2 ml-11">
                        {['A', 'B', 'C', 'D'].map((option) => {
                          const isCorrect = question.correct_answer === option;
                          const isSelected = answer.selected_answer === option;
                          
                          return (
                            <div
                              key={option}
                              className={`p-3 rounded-lg border-2 ${
                                isCorrect
                                  ? 'border-green-500 bg-green-50 dark:bg-green-950'
                                  : isSelected
                                  ? 'border-red-500 bg-red-50 dark:bg-red-950'
                                  : 'border-border'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                <span className="font-semibold">{option}.</span>
                                <span>{getOptionText(question, option)}</span>
                                {isCorrect && (
                                  <CheckCircle className="h-4 w-4 text-green-600 ml-auto" />
                                )}
                                {isSelected && !isCorrect && (
                                  <XCircle className="h-4 w-4 text-red-600 ml-auto" />
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Explanation - ONLY shown for correct answers */}
                      {answer.is_correct && explanation && (
                        <div className="ml-11 p-4 bg-green-50 dark:bg-green-950 border-l-4 border-green-500 rounded">
                          <p className="text-sm font-semibold text-green-700 dark:text-green-300 mb-2">
                            ✓ Explanation
                          </p>
                          <p className="text-sm text-green-900 dark:text-green-100">
                            {explanation}
                          </p>
                        </div>
                      )}

                      {/* Show correct answer for wrong/skipped questions */}
                      {!answer.is_correct && (
                        <div className="ml-11 p-3 bg-muted rounded text-sm">
                          <span className="font-semibold">Correct Answer: </span>
                          <span>{question.correct_answer}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        <div className="flex justify-center">
          <Button onClick={() => navigate('/student/tests')} size="lg">
            View All Tests
          </Button>
        </div>
      </div>
    </StudentLayout>
  );
}
