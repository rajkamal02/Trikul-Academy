import { useEffect, useState } from 'react';
import { AdminLayout } from '@/components/layouts/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CheckCircle, Clock, User, FileText } from 'lucide-react';
import { getPendingTestAttempts, getApprovedTestAttempts, approveTestAttempt } from '@/db/api';
import { useToast } from '@/hooks/use-toast';

interface TestAttempt {
  id: string;
  score: number;
  total_marks: number;
  percentage: number;
  is_passed: boolean;
  submitted_at: string;
  approval_status: string;
  test: {
    title_en: string;
    title_hi: string;
  };
  student: {
    username: string;
    email: string;
  };
}

export default function TestApprovals() {
  const [pendingAttempts, setPendingAttempts] = useState<TestAttempt[]>([]);
  const [approvedAttempts, setApprovedAttempts] = useState<TestAttempt[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadAttempts();
  }, []);

  const loadAttempts = async () => {
    setLoading(true);
    const [pending, approved] = await Promise.all([
      getPendingTestAttempts(),
      getApprovedTestAttempts()
    ]);
    setPendingAttempts(pending);
    setApprovedAttempts(approved);
    setLoading(false);
  };

  const handleApprove = async (attemptId: string) => {
    const success = await approveTestAttempt(attemptId);
    if (success) {
      toast({
        title: 'Success',
        description: 'Test attempt approved successfully'
      });
      loadAttempts();
    } else {
      toast({
        title: 'Error',
        description: 'Failed to approve test attempt',
        variant: 'destructive'
      });
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const renderAttemptCard = (attempt: TestAttempt, showApproveButton: boolean) => (
    <Card key={attempt.id}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg">
              {attempt.test?.title_en || attempt.test?.title_hi || 'Test'}
            </CardTitle>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <User className="h-4 w-4" />
              <span>{attempt.student?.username || 'Unknown'}</span>
              <span>({attempt.student?.email || 'No email'})</span>
            </div>
          </div>
          {showApproveButton && (
            <Button onClick={() => handleApprove(attempt.id)} size="sm">
              <CheckCircle className="h-4 w-4 mr-2" />
              Approve
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Score</p>
            <p className="text-lg font-semibold">
              {attempt.score}/{attempt.total_marks}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Percentage</p>
            <p className="text-lg font-semibold">{attempt.percentage?.toFixed(2)}%</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Result</p>
            <Badge variant={attempt.is_passed ? 'default' : 'destructive'}>
              {attempt.is_passed ? 'Passed' : 'Failed'}
            </Badge>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Submitted</p>
            <p className="text-sm">{formatDate(attempt.submitted_at)}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Test Approvals</h1>
          <p className="text-muted-foreground">
            Review and approve student test attempts
          </p>
        </div>

        <Tabs defaultValue="pending" className="space-y-4">
          <TabsList>
            <TabsTrigger value="pending" className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Pending ({pendingAttempts.length})
            </TabsTrigger>
            <TabsTrigger value="approved" className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              Approved ({approvedAttempts.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pending" className="space-y-4">
            {loading ? (
              <p>Loading...</p>
            ) : pendingAttempts.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">
                  <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No pending test attempts</p>
                </CardContent>
              </Card>
            ) : (
              pendingAttempts.map(attempt => renderAttemptCard(attempt, true))
            )}
          </TabsContent>

          <TabsContent value="approved" className="space-y-4">
            {loading ? (
              <p>Loading...</p>
            ) : approvedAttempts.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">
                  <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No approved test attempts yet</p>
                </CardContent>
              </Card>
            ) : (
              approvedAttempts.map(attempt => renderAttemptCard(attempt, false))
            )}
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}
