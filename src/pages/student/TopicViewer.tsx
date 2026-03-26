import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { StudentLayout } from '@/components/layouts/StudentLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ProtectedVideoPlayer } from '@/components/security/ProtectedVideoPlayer';
import { SecurePDFViewer } from '@/components/security/SecurePDFViewer';
import { SecurityMonitor } from '@/components/security/SecurityMonitor';
import { getTopicWithContent, toggleBookmark, updateProgress, createActivityLog } from '@/db/api';
import { useAuth } from '@/contexts/AuthContext';
import type { TopicWithContent } from '@/types/types';
import { Bookmark, BookmarkCheck, CheckCircle, ArrowLeft, Clock, FileQuestion, XCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/db/supabase';

interface Test {
  id: string;
  title_en: string;
  title_hi: string;
  duration_minutes: number;
  passing_score: number;
  is_enabled: boolean;
  attempt?: {
    id: string;
    percentage: number;
    is_passed: boolean;
    submitted_at: string;
  };
}

export default function TopicViewer() {
  const { topicId } = useParams<{ topicId: string }>();
  const { user, profile } = useAuth();
  const [topic, setTopic] = useState<TopicWithContent | null>(null);
  const [tests, setTests] = useState<Test[]>([]);
  const [loading, setLoading] = useState(true);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (topicId && user) {
      loadTopic();
      loadTests();
      logAccess();
    }
  }, [topicId, user]);

  const loadTopic = async () => {
    if (!topicId || !user) return;
    setLoading(true);
    const data = await getTopicWithContent(topicId, user.id);
    if (data) {
      setTopic(data);
      setIsBookmarked(data.is_bookmarked || false);
      await updateProgress(user.id, topicId);
    }
    setLoading(false);
  };

  const loadTests = async () => {
    if (!topicId) return;

    // Load tests for this specific topic
    const { data: testsData, error: testsError } = await supabase
      .from('tests')
      .select('*')
      .eq('topic_id', topicId)
      .eq('is_enabled', true)
      .order('created_at', { ascending: false });

    if (testsError) {
      console.error('Error loading tests:', testsError);
      return;
    }

    // Load user's attempts for these tests
    if (profile?.id && testsData) {
      const testIds = testsData.map((t: any) => t.id);
      const { data: attemptsData } = await supabase
        .from('test_attempts')
        .select('test_id, id, percentage, is_passed, submitted_at')
        .eq('user_id', profile.id)
        .in('test_id', testIds);

      // Merge attempts with tests
      const testsWithAttempts = testsData.map((test: any) => {
        const attempt = attemptsData?.find((a: any) => a.test_id === test.id);
        return {
          ...test,
          attempt: attempt || undefined,
        };
      });

      setTests(testsWithAttempts);
    } else {
      setTests(testsData || []);
    }
  };

  const logAccess = async () => {
    if (!user || !topicId) return;
    await createActivityLog({
      user_id: user.id,
      action: 'view_topic',
      resource_type: 'topic',
      resource_id: topicId,
      ip_address: null,
      user_agent: navigator.userAgent,
      metadata: null,
    });
  };

  const handleToggleBookmark = async () => {
    if (!user || !topicId) return;
    const success = await toggleBookmark(user.id, topicId);
    if (success) {
      setIsBookmarked(!isBookmarked);
      toast({
        title: isBookmarked ? 'Bookmark removed' : 'Bookmark added',
      });
    }
  };

  const handleMarkComplete = async () => {
    if (!user || !topicId) return;
    const success = await updateProgress(user.id, topicId, undefined, undefined, true);
    if (success) {
      toast({
        title: 'Topic marked as completed',
      });
    }
  };

  const handleStartTest = (testId: string, hasAttempt: boolean) => {
    if (hasAttempt) {
      toast({
        title: 'Already Attempted',
        description: 'You have already attempted this test. Each test can only be attempted once.',
        variant: 'destructive',
      });
      return;
    }
    navigate(`/student/tests/${testId}/attempt`);
  };

  const handleSecurityViolation = (type: string) => {
    console.warn('Security violation:', type);
  };

  if (loading) {
    return (
      <StudentLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <p>Loading...</p>
        </div>
      </StudentLayout>
    );
  }

  if (!topic) {
    return (
      <StudentLayout>
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">Topic not found</p>
            <Button className="mt-4" onClick={() => navigate('/student/browse')}>
              Back to Browse
            </Button>
          </CardContent>
        </Card>
      </StudentLayout>
    );
  }

  const hasVideos = topic.videos && topic.videos.length > 0;
  const hasPdfs = topic.pdfs && topic.pdfs.length > 0;
  const hasTests = tests && tests.length > 0;

  return (
    <StudentLayout>
      <SecurityMonitor onViolation={handleSecurityViolation} />
      
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => navigate('/student/browse')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold">{topic.title}</h1>
            {topic.description && (
              <p className="text-muted-foreground">{topic.description}</p>
            )}
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handleToggleBookmark}
            >
              {isBookmarked ? (
                <>
                  <BookmarkCheck className="h-4 w-4 mr-2" />
                  Bookmarked
                </>
              ) : (
                <>
                  <Bookmark className="h-4 w-4 mr-2" />
                  Bookmark
                </>
              )}
            </Button>
            <Button onClick={handleMarkComplete}>
              <CheckCircle className="h-4 w-4 mr-2" />
              Mark Complete
            </Button>
          </div>
        </div>

        {!hasVideos && !hasPdfs && !hasTests ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">No content available for this topic yet</p>
            </CardContent>
          </Card>
        ) : (
          <Tabs defaultValue={hasVideos ? 'videos' : hasPdfs ? 'pdfs' : 'tests'}>
            <TabsList>
              {hasVideos && <TabsTrigger value="videos">Videos ({topic.videos?.length})</TabsTrigger>}
              {hasPdfs && <TabsTrigger value="pdfs">PDFs ({topic.pdfs?.length})</TabsTrigger>}
              {hasTests && <TabsTrigger value="tests">Tests ({tests.length})</TabsTrigger>}
            </TabsList>

            {hasVideos && (
              <TabsContent value="videos" className="space-y-6">
                {topic.videos?.filter(v => v.is_enabled).map((video) => (
                  <div key={video.id}>
                    <h3 className="text-xl font-semibold mb-2">{video.title}</h3>
                    {video.description && (
                      <p className="text-muted-foreground mb-4">{video.description}</p>
                    )}
                    <ProtectedVideoPlayer
                      youtubeUrl={video.youtube_url}
                      title={video.title}
                      onPlay={() => {
                        if (user) {
                          updateProgress(user.id, topicId!, video.id);
                        }
                      }}
                    />
                  </div>
                ))}
              </TabsContent>
            )}

            {hasPdfs && (
              <TabsContent value="pdfs" className="space-y-6">
                {topic.pdfs?.filter(p => p.is_enabled).map((pdf) => (
                  <div key={pdf.id}>
                    <h3 className="text-xl font-semibold mb-2">{pdf.title}</h3>
                    {pdf.description && (
                      <p className="text-muted-foreground mb-4">{pdf.description}</p>
                    )}
                    <SecurePDFViewer
                      pdfUrl={pdf.file_url}
                      title={pdf.title}
                    />
                  </div>
                ))}
              </TabsContent>
            )}

            {hasTests && (
              <TabsContent value="tests" className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {tests.map((test) => (
                    <Card key={test.id} className={test.attempt ? 'border-primary' : ''}>
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <CardTitle className="text-xl">{test.title_en}</CardTitle>
                            <p className="text-sm text-muted-foreground mt-1">{test.title_hi}</p>
                          </div>
                          {test.attempt && (
                            test.attempt.is_passed ? (
                              <CheckCircle className="h-6 w-6 text-green-600" />
                            ) : (
                              <XCircle className="h-6 w-6 text-red-600" />
                            )
                          )}
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              <span>{test.duration_minutes} minutes</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <FileQuestion className="h-4 w-4" />
                              <span>Pass: {test.passing_score}%</span>
                            </div>
                          </div>

                          {test.attempt && (
                            <div className="p-3 bg-muted rounded-lg">
                              <p className="text-sm font-medium">Your Score: {test.attempt.percentage}%</p>
                              <p className="text-xs text-muted-foreground mt-1">
                                Attempted on {new Date(test.attempt.submitted_at).toLocaleDateString()}
                              </p>
                            </div>
                          )}

                          <div className="flex gap-2">
                            {test.attempt ? (
                              <>
                                <Button
                                  variant="outline"
                                  className="flex-1"
                                  onClick={() => navigate(`/student/tests/${test.id}/result/${test.attempt?.id}`)}
                                >
                                  View Results
                                </Button>
                                <Badge variant={test.attempt.is_passed ? 'default' : 'destructive'}>
                                  {test.attempt.is_passed ? 'Passed' : 'Failed'}
                                </Badge>
                              </>
                            ) : (
                              <Button
                                className="w-full"
                                onClick={() => handleStartTest(test.id, false)}
                              >
                                Start Test
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
            )}
          </Tabs>
        )}
      </div>
    </StudentLayout>
  );
}
