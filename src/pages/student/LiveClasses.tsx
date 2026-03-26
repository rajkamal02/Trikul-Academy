import { useEffect, useState } from 'react';
import { StudentLayout } from '@/components/layouts/StudentLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { Radio, Lock, Calendar, Users, Loader2 } from 'lucide-react';
import {
  getAllLiveClassCategories,
  getLiveClassesByCategory,
  getActiveLiveStreams,
  checkLiveClassAccess,
} from '@/db/api';
import { useAuth } from '@/contexts/AuthContext';
import type { LiveVideoClassCategory, LiveVideoClassWithCategory, LiveStreamSession } from '@/types/types';
import { format } from 'date-fns';
import { LiveStreamViewer } from '@/components/live/LiveStreamViewer';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export default function StudentLiveClasses() {
  const [categories, setCategories] = useState<LiveVideoClassCategory[]>([]);
  const [liveClasses, setLiveClasses] = useState<LiveVideoClassWithCategory[]>([]);
  const [activeStreams, setActiveStreams] = useState<LiveStreamSession[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [viewerDialogOpen, setViewerDialogOpen] = useState(false);
  const [selectedLiveClass, setSelectedLiveClass] = useState<LiveVideoClassWithCategory | null>(null);
  
  const { toast } = useToast();
  const { user } = useAuth();

  useEffect(() => {
    loadData();
    
    // Poll for active streams every 10 seconds
    const interval = setInterval(loadActiveStreams, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (selectedCategory === 'all') {
      loadAllLiveClasses();
    } else {
      loadLiveClassesByCategory(selectedCategory);
    }
  }, [selectedCategory]);

  const loadData = async () => {
    setLoading(true);
    await Promise.all([
      loadCategories(),
      loadAllLiveClasses(),
      loadActiveStreams(),
    ]);
    setLoading(false);
  };

  const loadCategories = async () => {
    const data = await getAllLiveClassCategories();
    setCategories(data.filter(c => c.is_enabled));
  };

  const loadAllLiveClasses = async () => {
    // For now, we'll load from all categories
    // In a real implementation, you'd have a getAllLiveClasses function
    const allClasses: LiveVideoClassWithCategory[] = [];
    for (const category of categories) {
      const classes = await getLiveClassesByCategory(category.id);
      allClasses.push(...classes);
    }
    setLiveClasses(allClasses);
  };

  const loadLiveClassesByCategory = async (categoryId: string) => {
    const data = await getLiveClassesByCategory(categoryId);
    setLiveClasses(data);
  };

  const loadActiveStreams = async () => {
    const streams = await getActiveLiveStreams();
    setActiveStreams(streams);
  };

  const handleJoinLiveClass = async (liveClass: LiveVideoClassWithCategory) => {
    if (!user) {
      toast({
        title: 'Not Logged In',
        description: 'Please log in to join live classes',
        variant: 'destructive',
      });
      return;
    }

    // Check if user has access
    const { hasAccess, hasPaid } = await checkLiveClassAccess(liveClass.id, user.id);
    
    if (liveClass.is_paid && !hasPaid) {
      toast({
        title: 'Payment Required',
        description: 'Please purchase this live class to watch',
        variant: 'destructive',
      });
      return;
    }

    setSelectedLiveClass(liveClass);
    setViewerDialogOpen(true);
  };

  if (loading) {
    return (
      <StudentLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Radio className="h-8 w-8" />
            Live Classes
          </h1>
          <p className="text-muted-foreground mt-1">
            Join live classes and interact with instructors
          </p>
        </div>

        {/* Active Live Streams Banner */}
        {activeStreams.length > 0 && (
          <Card className="border-red-500 bg-red-50 dark:bg-red-950">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-600 dark:text-red-400">
                <Radio className="h-5 w-5 animate-pulse" />
                {activeStreams.length} Live {activeStreams.length === 1 ? 'Class' : 'Classes'} Now!
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Join now to watch live classes and interact with instructors
              </p>
            </CardContent>
          </Card>
        )}

        {/* Category Tabs */}
        <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
          <TabsList>
            <TabsTrigger value="all">All Classes</TabsTrigger>
            {categories.map((category) => (
              <TabsTrigger key={category.id} value={category.id}>
                {category.name}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value={selectedCategory} className="space-y-4 mt-6">
            {liveClasses.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Radio className="h-16 w-16 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No live classes available</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {liveClasses.map((liveClass) => {
                  const isLive = activeStreams.some(s => s.live_class_id === liveClass.id);
                  
                  return (
                    <Card key={liveClass.id} className={isLive ? 'border-red-500' : ''}>
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <CardTitle className="text-lg">{liveClass.title}</CardTitle>
                          {isLive && (
                            <Badge variant="destructive" className="animate-pulse">
                              🔴 LIVE
                            </Badge>
                          )}
                        </div>
                        {liveClass.category && (
                          <Badge variant="outline" className="w-fit">
                            {liveClass.category.name}
                          </Badge>
                        )}
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {liveClass.description && (
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {liveClass.description}
                          </p>
                        )}

                        <div className="flex flex-col gap-2 text-sm">
                          {liveClass.scheduled_at && (
                            <div className="flex items-center gap-2 text-muted-foreground">
                              <Calendar className="h-4 w-4" />
                              {format(new Date(liveClass.scheduled_at), 'MMM d, yyyy h:mm a')}
                            </div>
                          )}
                          
                          <div className="flex gap-2 flex-wrap">
                            {liveClass.is_paid && (
                              <Badge variant="outline" className="gap-1">
                                <Lock className="h-3 w-3" />
                                ₹{liveClass.price}
                              </Badge>
                            )}
                            {!liveClass.is_paid && (
                              <Badge variant="secondary">Free</Badge>
                            )}
                          </div>
                        </div>

                        <Button
                          className="w-full"
                          variant={isLive ? 'default' : 'outline'}
                          onClick={() => handleJoinLiveClass(liveClass)}
                          disabled={!isLive && !liveClass.is_recorded}
                        >
                          {isLive ? (
                            <>
                              <Radio className="mr-2 h-4 w-4" />
                              Join Live
                            </>
                          ) : liveClass.is_recorded ? (
                            'Watch Recording'
                          ) : (
                            'Not Live Yet'
                          )}
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Live Stream Viewer Dialog */}
        <Dialog open={viewerDialogOpen} onOpenChange={setViewerDialogOpen}>
          <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Radio className="h-5 w-5 text-red-600" />
                {selectedLiveClass?.title}
              </DialogTitle>
            </DialogHeader>
            {selectedLiveClass && user && (
              <LiveStreamViewer
                liveClassId={selectedLiveClass.id}
                liveClassTitle={selectedLiveClass.title}
                userId={user.id}
                isPaid={selectedLiveClass.is_paid}
                commentsEnabled={selectedLiveClass.comments_enabled}
              />
            )}
          </DialogContent>
        </Dialog>
      </div>
    </StudentLayout>
  );
}
