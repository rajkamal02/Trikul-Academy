import { useEffect, useState } from 'react';
import { AdminLayout } from '@/components/layouts/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { getAllDoubts, getDoubtsByStatus, answerDoubt, updateDoubtStatus, deleteDoubt } from '@/db/api';
import { useAuth } from '@/contexts/AuthContext';
import type { Doubt } from '@/types/types';
import { MessageCircleQuestion, CheckCircle, Clock, XCircle, Trash2, Send } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function DoubtsManagement() {
  const { user } = useAuth();
  const [doubts, setDoubts] = useState<Doubt[]>([]);
  const [pendingDoubts, setPendingDoubts] = useState<Doubt[]>([]);
  const [answeredDoubts, setAnsweredDoubts] = useState<Doubt[]>([]);
  const [loading, setLoading] = useState(true);
  const [answerText, setAnswerText] = useState('');
  const [selectedDoubt, setSelectedDoubt] = useState<Doubt | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadDoubts();
  }, []);

  const loadDoubts = async () => {
    setLoading(true);
    const [allData, pendingData, answeredData] = await Promise.all([
      getAllDoubts(),
      getDoubtsByStatus('pending'),
      getDoubtsByStatus('answered'),
    ]);
    setDoubts(allData);
    setPendingDoubts(pendingData);
    setAnsweredDoubts(answeredData);
    setLoading(false);
  };

  const handleAnswerDoubt = async (doubtId: string) => {
    if (!user || !answerText.trim()) {
      toast({
        title: 'Error',
        description: 'Please enter an answer',
        variant: 'destructive',
      });
      return;
    }

    const success = await answerDoubt(doubtId, user.id, answerText);
    if (success) {
      toast({
        title: 'Success',
        description: 'Answer submitted successfully',
      });
      setAnswerText('');
      setSelectedDoubt(null);
      setDialogOpen(false);
      loadDoubts();
    } else {
      toast({
        title: 'Error',
        description: 'Failed to submit answer',
        variant: 'destructive',
      });
    }
  };

  const handleOpenDialog = (doubt: Doubt) => {
    setSelectedDoubt(doubt);
    setAnswerText('');
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setAnswerText('');
    setSelectedDoubt(null);
  };

  const handleStatusChange = async (doubtId: string, status: 'pending' | 'answered' | 'closed') => {
    const success = await updateDoubtStatus(doubtId, status);
    if (success) {
      toast({
        title: 'Success',
        description: 'Status updated',
      });
      loadDoubts();
    }
  };

  const handleDelete = async (doubtId: string) => {
    if (!confirm('Are you sure you want to delete this doubt?')) return;
    
    const success = await deleteDoubt(doubtId);
    if (success) {
      toast({
        title: 'Success',
        description: 'Doubt deleted',
      });
      loadDoubts();
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="bg-warning/10"><Clock className="h-3 w-3 mr-1" />Pending</Badge>;
      case 'answered':
        return <Badge variant="outline" className="bg-success/10"><CheckCircle className="h-3 w-3 mr-1" />Answered</Badge>;
      case 'closed':
        return <Badge variant="outline" className="bg-muted"><XCircle className="h-3 w-3 mr-1" />Closed</Badge>;
      default:
        return null;
    }
  };

  const DoubtCard = ({ doubt }: { doubt: Doubt }) => (
    <Card className="hover:shadow-hover transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <CardTitle className="text-lg">{doubt.student_name}</CardTitle>
              {getStatusBadge(doubt.status)}
            </div>
            {doubt.subject && (
              <Badge variant="secondary" className="mb-2">{doubt.subject}</Badge>
            )}
            <p className="text-xs text-muted-foreground">
              {formatDate(doubt.created_at)}
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => handleDelete(doubt.id)}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="font-semibold text-sm mb-1">Question:</p>
          <p className="text-sm bg-muted p-3 rounded-lg whitespace-pre-line">
            {doubt.doubt_text}
          </p>
        </div>

        {doubt.answer_text && (
          <div>
            <p className="font-semibold text-sm mb-1 text-success">Answer:</p>
            <p className="text-sm bg-success/10 p-3 rounded-lg whitespace-pre-line border border-success/20">
              {doubt.answer_text}
            </p>
            {doubt.answered_at && (
              <p className="text-xs text-muted-foreground mt-1">
                Answered on: {formatDate(doubt.answered_at)}
              </p>
            )}
          </div>
        )}

        {doubt.status === 'pending' && (
          <Dialog open={dialogOpen && selectedDoubt?.id === doubt.id} onOpenChange={(open) => {
            if (!open) handleCloseDialog();
          }}>
            <DialogTrigger asChild>
              <Button className="w-full" onClick={() => handleOpenDialog(doubt)}>
                <Send className="h-4 w-4 mr-2" />
                Answer Doubt
              </Button>
            </DialogTrigger>
            <DialogContent onPointerDownOutside={(e) => e.preventDefault()}>
              <DialogHeader>
                <DialogTitle>Answer Doubt</DialogTitle>
                <DialogDescription>
                  Student: {doubt.student_name}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-semibold mb-2">Question:</p>
                  <p className="text-sm bg-muted p-3 rounded-lg">{doubt.doubt_text}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold mb-2">Your Answer:</p>
                  <Textarea
                    placeholder="Write your answer..."
                    value={answerText}
                    onChange={(e) => setAnswerText(e.target.value)}
                    rows={6}
                  />
                </div>
                <Button
                  onClick={() => handleAnswerDoubt(doubt.id)}
                  className="w-full"
                  disabled={!answerText.trim()}
                >
                  <Send className="h-4 w-4 mr-2" />
                  Submit Answer
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}

        {doubt.status === 'answered' && (
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleStatusChange(doubt.id, 'closed')}
            >
              <XCircle className="h-4 w-4 mr-1" />
              Close
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleStatusChange(doubt.id, 'pending')}
            >
              <Clock className="h-4 w-4 mr-1" />
              Reopen
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <MessageCircleQuestion className="h-8 w-8 text-primary" />
            Doubts Management
          </h1>
          <p className="text-muted-foreground">View and answer student questions</p>
        </div>

        <Tabs defaultValue="pending" className="w-full">
          <TabsList>
            <TabsTrigger value="pending">
              Pending ({pendingDoubts.length})
            </TabsTrigger>
            <TabsTrigger value="answered">
              Answered ({answeredDoubts.length})
            </TabsTrigger>
            <TabsTrigger value="all">
              All ({doubts.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pending" className="space-y-4">
            {loading ? (
              <p>Loading...</p>
            ) : pendingDoubts.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <CheckCircle className="h-12 w-12 text-success mx-auto mb-4" />
                  <p className="text-muted-foreground">No pending doubts! 🎉</p>
                </CardContent>
              </Card>
            ) : (
              pendingDoubts.map((doubt) => <DoubtCard key={doubt.id} doubt={doubt} />)
            )}
          </TabsContent>

          <TabsContent value="answered" className="space-y-4">
            {loading ? (
              <p>Loading...</p>
            ) : answeredDoubts.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <p className="text-muted-foreground">No answered doubts yet</p>
                </CardContent>
              </Card>
            ) : (
              answeredDoubts.map((doubt) => <DoubtCard key={doubt.id} doubt={doubt} />)
            )}
          </TabsContent>

          <TabsContent value="all" className="space-y-4">
            {loading ? (
              <p>Loading...</p>
            ) : doubts.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <p className="text-muted-foreground">No doubts submitted yet</p>
                </CardContent>
              </Card>
            ) : (
              doubts.map((doubt) => <DoubtCard key={doubt.id} doubt={doubt} />)
            )}
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}
