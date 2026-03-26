import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { StudentLayout } from '@/components/layouts/StudentLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, FileQuestion, CheckCircle, XCircle } from 'lucide-react';
import { supabase } from '@/db/supabase';
import { useAuth } from '@/contexts/AuthContext';

interface Test {
  id: string;
  title: string;
  title_en: string;
  title_hi: string;
  description_en?: string;
  description_hi?: string;
  duration_minutes: number;
  passing_score: number;
  topics?: {
    title: string;
    chapters?: {
      title: string;
      subjects?: {
        title: string;
      };
    };
  };
  attempt?: {
    id: string;
    percentage: number;
    is_passed: boolean;
    submitted_at: string;
  };
}

export default function StudentTests() {
  const [tests, setTests] = useState<Test[]>([]);
  const [loading, setLoading] = useState(true);
  const { profile } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadTests();
  }, []);

  const loadTests = async () => {
    setLoading(true);
    
    if (!profile?.id) {
      setLoading(false);
      return;
    }

    // Load ALL enabled tests (not just assigned ones)
    const { data: testsData, error: testsError } = await supabase
      .from('tests')
      .select(`
        id,
        title,
        title_en,
        title_hi,
        description_en,
        description_hi,
        duration_minutes,
        passing_score,
        topics (
          title,
          chapters (
            title,
            subjects (
              title
            )
          )
        )
      `)
      .eq('is_enabled', true)
      .order('created_at', { ascending: false });

    if (testsError) {
      console.error('Error loading tests:', testsError);
      setLoading(false);
      return;
    }
    
    // Load user's attempts
    const { data: attemptsData } = await supabase
      .from('test_attempts')
      .select('test_id, id, percentage, is_passed, submitted_at')
      .eq('user_id', profile.id);

    // Merge attempts with tests
    const testsWithAttempts = (testsData || []).map((test: any) => {
      const attempt = (attemptsData as any)?.find((a: any) => a.test_id === test.id);
      return {
        ...test,
        attempt: attempt ? {
          id: (attempt as any).id,
          percentage: (attempt as any).percentage,
          is_passed: (attempt as any).is_passed,
          submitted_at: (attempt as any).submitted_at
        } : undefined
      };
    });

    setTests(testsWithAttempts);
    setLoading(false);
  };

  const handleStartTest = (testId: string, hasAttempt: boolean) => {
    if (hasAttempt) {
      alert('You have already attempted this test. Each test can only be attempted once.');
      return;
    }
    navigate(`/student/tests/${testId}/attempt`);
  };

  return (
    <StudentLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Available Tests</h1>
          <p className="text-muted-foreground">Attempt tests to evaluate your knowledge</p>
        </div>

        {loading ? (
          <p>Loading tests...</p>
        ) : tests.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <FileQuestion className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No tests available at the moment</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {tests.map((test) => (
              <Card key={test.id} className={test.attempt ? 'border-primary' : ''}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-xl">{test.title_en || test.title}</CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">{test.title_hi || test.title}</p>
                    </div>
                    {test.attempt && (
                      test.attempt.is_passed ? (
                        <CheckCircle className="h-6 w-6 text-green-600" />
                      ) : (
                        <XCircle className="h-6 w-6 text-red-600" />
                      )
                    )}
                  </div>
                  <CardDescription className="mt-2">
                    <div className="text-sm">
                      {test.topics?.chapters?.subjects?.title} → {test.topics?.chapters?.title} → {test.topics?.title}
                    </div>
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {test.description_en && (
                      <p className="text-sm text-muted-foreground">{test.description_en}</p>
                    )}
                    
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        <span>{test.duration_minutes} minutes</span>
                      </div>
                      <div>
                        <span>Passing: {test.passing_score}%</span>
                      </div>
                    </div>

                    {test.attempt ? (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between p-3 bg-muted rounded">
                          <span className="text-sm font-medium">Your Score:</span>
                          <Badge variant={test.attempt.is_passed ? 'default' : 'destructive'}>
                            {test.attempt.percentage.toFixed(2)}%
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Attempted on {new Date(test.attempt.submitted_at).toLocaleDateString()}
                        </p>
                      </div>
                    ) : (
                      <Button 
                        className="w-full" 
                        onClick={() => handleStartTest(test.id, !!test.attempt)}
                      >
                        Start Test
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </StudentLayout>
  );
}
