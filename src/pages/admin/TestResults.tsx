import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AdminLayout } from '@/components/layouts/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft } from 'lucide-react';
import { supabase } from '@/db/supabase';

interface TestAttempt {
  id: string;
  student_id: string;
  language: string;
  started_at: string;
  submitted_at: string;
  total_questions: number;
  correct_answers: number;
  wrong_answers: number;
  skipped_questions: number;
  score: number;
  percentage: number;
  is_passed: boolean;
  profiles?: {
    username: string;
    email: string;
  };
}

export default function TestResults() {
  const { testId } = useParams();
  const navigate = useNavigate();
  const [attempts, setAttempts] = useState<TestAttempt[]>([]);
  const [testTitle, setTestTitle] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (testId) {
      loadTest();
      loadAttempts();
    }
  }, [testId]);

  const loadTest = async () => {
    if (!testId) return;
    
    const { data, error } = await supabase
      .from('tests')
      .select('title_en, title_hi')
      .eq('id', testId)
      .single();

    if (!error && data) {
      const testData = data as any;
      setTestTitle(`${testData.title_en} / ${testData.title_hi}`);
    }
  };

  const loadAttempts = async () => {
    if (!testId) return;
    
    setLoading(true);
    const { data, error } = await supabase
      .from('test_attempts')
      .select(`
        *,
        profiles (
          username,
          email
        )
      `)
      .eq('test_id', testId)
      .order('submitted_at', { ascending: false });

    if (error) {
      console.error('Error loading attempts:', error);
    } else {
      setAttempts(data || []);
    }
    setLoading(false);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <Button variant="ghost" onClick={() => navigate('/admin/tests')} className="mb-2">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Tests
          </Button>
          <h1 className="text-3xl font-bold">Test Results</h1>
          <p className="text-muted-foreground">{testTitle}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Student Attempts ({attempts.length})</CardTitle>
            <CardDescription>View student performance and scores</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p>Loading...</p>
            ) : attempts.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No attempts yet</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Language</TableHead>
                    <TableHead>Submitted</TableHead>
                    <TableHead>Questions</TableHead>
                    <TableHead>Correct</TableHead>
                    <TableHead>Wrong</TableHead>
                    <TableHead>Skipped</TableHead>
                    <TableHead>Score</TableHead>
                    <TableHead>Percentage</TableHead>
                    <TableHead>Result</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {attempts.map((attempt) => (
                    <TableRow key={attempt.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{attempt.profiles?.username}</div>
                          <div className="text-sm text-muted-foreground">{attempt.profiles?.email}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {attempt.language === 'hi' ? 'Hindi' : 'English'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {new Date(attempt.submitted_at).toLocaleString()}
                      </TableCell>
                      <TableCell>{attempt.total_questions}</TableCell>
                      <TableCell className="text-green-600 font-medium">{attempt.correct_answers}</TableCell>
                      <TableCell className="text-red-600 font-medium">{attempt.wrong_answers}</TableCell>
                      <TableCell className="text-muted-foreground">{attempt.skipped_questions}</TableCell>
                      <TableCell className="font-medium">{attempt.score}</TableCell>
                      <TableCell className="font-medium">{attempt.percentage.toFixed(2)}%</TableCell>
                      <TableCell>
                        <Badge variant={attempt.is_passed ? 'default' : 'destructive'}>
                          {attempt.is_passed ? 'Passed' : 'Failed'}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
