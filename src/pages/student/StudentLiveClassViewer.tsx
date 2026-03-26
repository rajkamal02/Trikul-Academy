import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Lock, MessageSquare, FileText, Share2, Info } from 'lucide-react';
import { LiveViewer } from '@/components/live/LiveViewer';
import { LiveChat } from '@/components/live/LiveChat';
import { ClassNotes } from '@/components/live/ClassNotes';
import { getLiveClass, checkLiveClassAccess } from '@/db/api';
import { useAuth } from '@/contexts/AuthContext';
import { Skeleton } from '@/components/ui/skeleton';

export default function StudentLiveClassViewer() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const [liveClass, setLiveClass] = useState<any>(null);
  const [hasAccess, setHasAccess] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadLiveClass = async () => {
      if (!id || !profile) return;
      
      setLoading(true);
      const [classData, accessData] = await Promise.all([
        getLiveClass(id),
        checkLiveClassAccess(id, profile.id),
      ]);
      
      setLiveClass(classData);
      setHasAccess(accessData.hasAccess && (!classData?.is_paid || accessData.hasPaid));
      setLoading(false);
    };
    loadLiveClass();
  }, [id, profile]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background p-4 md:p-8 space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-10 rounded-full bg-muted" />
          <Skeleton className="h-8 w-64 bg-muted" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="lg:col-span-2 aspect-video bg-muted rounded-xl" />
          <Skeleton className="h-[500px] bg-muted rounded-xl" />
        </div>
      </div>
    );
  }

  if (!liveClass) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="py-12 text-center space-y-4">
            <Info className="h-16 w-16 text-muted-foreground mx-auto opacity-20" />
            <h2 className="text-xl font-bold">Class Not Found</h2>
            <p className="text-muted-foreground">The live class you are looking for does not exist or has been removed.</p>
            <Button onClick={() => navigate('/student/live-classes')} variant="outline">
              Back to Classes
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!hasAccess) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-muted/30">
        <Card className="max-w-md w-full border-destructive/20 shadow-xl">
          <CardHeader className="text-center">
            <div className="bg-destructive/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Lock className="h-8 w-8 text-destructive" />
            </div>
            <CardTitle className="text-2xl font-bold">Access Restricted</CardTitle>
            <CardDescription>You do not have permission to view this live class.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-center text-sm text-muted-foreground">
              {liveClass.is_paid 
                ? 'This is a premium class. Please enroll in the course to gain access.' 
                : 'This class is restricted to specific batches. Contact admin for details.'}
            </p>
            <div className="flex flex-col gap-2">
              <Button onClick={() => navigate('/student/courses')} className="w-full">
                Browse Courses
              </Button>
              <Button onClick={() => navigate(-1)} variant="ghost" className="w-full">
                Go Back
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top Header */}
      <header className="border-b bg-card py-3 px-4 md:px-8 flex items-center justify-between sticky top-0 z-40 shadow-sm">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="rounded-full">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-lg md:text-xl font-bold line-clamp-1">{liveClass.title}</h1>
            <div className="flex items-center gap-2 mt-0.5">
              <Badge variant="outline" className="text-[10px] h-4">
                {liveClass.category?.name || 'Live Class'}
              </Badge>
              <span className="text-[10px] text-muted-foreground">
                Started at {new Date(liveClass.start_time).toLocaleTimeString()}
              </span>
            </div>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-3">
          <Button variant="outline" size="sm" className="gap-2">
            <Share2 className="h-4 w-4" />
            Share
          </Button>
        </div>
      </header>

      {/* Main Content Grid */}
      <main className="flex-grow p-4 md:p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-4 gap-6 h-full max-w-[1800px] mx-auto">
          
          {/* Left Column: Video Player & Info */}
          <div className="lg:col-span-2 xl:col-span-3 space-y-6">
            <div className="aspect-video w-full">
              {user && profile && (
                <LiveViewer 
                  liveClassId={liveClass.id}
                  sessionId={liveClass.stream_session_id!}
                  userId={profile.id}
                  userName={profile.username}
                  userEmail={profile.email || ''}
                />
              )}
            </div>

            <Card className="border-none shadow-sm bg-card/50">
              <CardHeader className="pb-3">
                <CardTitle className="text-xl">About this Session</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">
                  {liveClass.description || 'Join this live session to learn strategy and success tips directly from our experts. Interactive Q&A will be enabled during the session.'}
                </p>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                  <div className="bg-muted/50 p-3 rounded-xl">
                    <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Teacher</p>
                    <p className="text-sm font-semibold">{liveClass.teacher_name || 'Expert Faculty'}</p>
                  </div>
                  <div className="bg-muted/50 p-3 rounded-xl">
                    <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Language</p>
                    <p className="text-sm font-semibold">Hindi & English</p>
                  </div>
                  <div className="bg-muted/50 p-3 rounded-xl">
                    <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Status</p>
                    <Badge variant="destructive" className="mt-1 h-5 text-[10px]">LIVE NOW</Badge>
                  </div>
                  <div className="bg-muted/50 p-3 rounded-xl">
                    <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Participants</p>
                    <p className="text-sm font-semibold">Interactive</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Chat & Notes */}
          <div className="lg:col-span-1 h-[600px] lg:h-auto lg:sticky lg:top-[88px] flex flex-col gap-4">
            <Tabs defaultValue="chat" className="flex-grow flex flex-col h-full">
              <TabsList className="grid w-full grid-cols-2 mb-4">
                <TabsTrigger value="chat" className="gap-2">
                  <MessageSquare className="h-4 w-4" />
                  Live Chat
                </TabsTrigger>
                <TabsTrigger value="notes" className="gap-2">
                  <FileText className="h-4 w-4" />
                  My Notes
                </TabsTrigger>
              </TabsList>
              
              <div className="flex-grow relative">
                <TabsContent value="chat" className="m-0 absolute inset-0 h-full">
                  <LiveChat classId={liveClass.id} />
                </TabsContent>
                <TabsContent value="notes" className="m-0 absolute inset-0 h-full">
                  <ClassNotes classId={liveClass.id} />
                </TabsContent>
              </div>
            </Tabs>
          </div>

        </div>
      </main>
    </div>
  );
}
