import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Video, Radio, Lock, Calendar, MessageCircle, Send, Clock, Play } from 'lucide-react';
import { BackButton } from '@/components/common/BackButton';
import {
  getAllLiveClassCategories,
  getAllLiveClasses,
  checkLiveClassAccess,
  getLiveClassComments,
  createLiveClassComment,
  deleteLiveClassComment,
  purchaseLiveClass,
} from '@/db/api';
import type { LiveVideoClassCategory, LiveVideoClassWithCategory, LiveClassComment } from '@/types/types';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { format, formatDistanceToNow, isFuture, isPast } from 'date-fns';
import { convertYouTubeUrl } from '@/db/api';

export default function StudentLiveClasses() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<LiveVideoClassCategory[]>([]);
  const [liveClasses, setLiveClasses] = useState<LiveVideoClassWithCategory[]>([]);
  const [filteredClasses, setFilteredClasses] = useState<LiveVideoClassWithCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedClass, setSelectedClass] = useState<LiveVideoClassWithCategory | null>(null);
  const [comments, setComments] = useState<LiveClassComment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [countdown, setCountdown] = useState<string>('');
  const { profile } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterClasses();
  }, [selectedCategory, liveClasses]);

  // Countdown timer for scheduled classes
  useEffect(() => {
    if (!selectedClass?.scheduled_at || selectedClass.is_live) return;

    const updateCountdown = () => {
      const scheduledTime = new Date(selectedClass.scheduled_at!);
      const now = new Date();
      
      if (isPast(scheduledTime)) {
        setCountdown('');
        return;
      }

      const diff = scheduledTime.getTime() - now.getTime();
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      if (hours > 24) {
        setCountdown(`Starts in ${Math.floor(hours / 24)} days`);
      } else if (hours > 0) {
        setCountdown(`Starts in ${hours}h ${minutes}m`);
      } else if (minutes > 0) {
        setCountdown(`Starts in ${minutes}m ${seconds}s`);
      } else {
        setCountdown(`Starting in ${seconds}s`);
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);

    return () => clearInterval(interval);
  }, [selectedClass]);

  const loadData = async () => {
    setLoading(true);
    const [categoriesData, classesData] = await Promise.all([
      getAllLiveClassCategories(),
      getAllLiveClasses(),
    ]);

    // Check access for each class
    const classesWithAccess = await Promise.all(
      classesData.map(async (liveClass) => {
        if (!profile) return { ...liveClass, has_access: false, has_paid: false };
        const access = await checkLiveClassAccess(liveClass.id, profile.id);
        return { ...liveClass, ...access };
      })
    );

    setCategories(categoriesData.filter((c) => c.is_enabled));
    setLiveClasses(classesWithAccess.filter((c) => c.is_enabled));
    setLoading(false);
  };

  const filterClasses = () => {
    if (selectedCategory === 'all') {
      setFilteredClasses(liveClasses);
    } else {
      setFilteredClasses(liveClasses.filter((c) => c.category_id === selectedCategory));
    }
  };

  const handleSelectClass = async (liveClass: LiveVideoClassWithCategory) => {
    setSelectedClass(liveClass);
    if (liveClass.comments_enabled) {
      const commentsData = await getLiveClassComments(liveClass.id);
      setComments(commentsData);
    }
  };

  const handleSendComment = async () => {
    if (!newComment.trim() || !selectedClass || !profile) return;

    const comment = await createLiveClassComment(selectedClass.id, profile.id, newComment);
    if (comment) {
      setComments([...comments, comment]);
      setNewComment('');
      toast({ title: 'Success', description: 'Comment posted' });
    }
  };

  const handlePurchase = async (liveClass: LiveVideoClassWithCategory) => {
    if (!profile) return;
    
    setLoading(true);
    const success = await purchaseLiveClass(liveClass.id, profile.id);
    if (success) {
      toast({ title: 'Success', description: 'Access granted!' });
      await loadTopicAndClassData(); // Reload all to update has_paid status
    }
    setLoading(false);
  };

  const loadTopicAndClassData = async () => {
    await loadData();
    if (selectedClass) {
      const updatedClassData = await getAllLiveClasses();
      const updatedClass = updatedClassData.find(c => c.id === selectedClass.id);
      if (updatedClass) {
        const access = await checkLiveClassAccess(updatedClass.id, profile?.id || '');
        setSelectedClass({ ...updatedClass, ...access });
      }
    }
  };

  const canAccessVideo = (liveClass: LiveVideoClassWithCategory) => {
    if (!liveClass.has_access) return false;
    if (!liveClass.is_paid) return true;
    return liveClass.has_paid;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 xl:p-6 max-w-7xl">
      <BackButton to="/student" label="Back to Dashboard" />

      <div className="mb-6">
        <h1 className="text-2xl xl:text-3xl font-bold flex items-center gap-2">
          <Video className="h-6 w-6 xl:h-8 xl:w-8" />
          Live Video Classes
        </h1>
        <p className="text-sm xl:text-base text-muted-foreground mt-1">
          Join live classes or watch recorded sessions
        </p>
      </div>

      <div className="mb-4">
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-full xl:w-64">
            <SelectValue placeholder="Filter by category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat.id} value={cat.id}>
                {cat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {selectedClass ? (
        <div className="space-y-4">
          <Button variant="outline" onClick={() => setSelectedClass(null)}>
            ← Back to List
          </Button>

          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-xl xl:text-2xl">{selectedClass.title}</CardTitle>
                  <CardDescription className="mt-2">{selectedClass.description}</CardDescription>
                </div>
                <div className="flex flex-col gap-2">
                  {selectedClass.is_live && (
                    <Badge variant="destructive" className="gap-1 animate-pulse">
                      <Radio className="h-3 w-3" />
                      LIVE 🔴
                    </Badge>
                  )}
                  {!selectedClass.is_live && selectedClass.scheduled_at && isFuture(new Date(selectedClass.scheduled_at)) && (
                    <Badge variant="secondary" className="gap-1">
                      <Clock className="h-3 w-3" />
                      Scheduled
                    </Badge>
                  )}
                  {selectedClass.is_paid && <Badge variant="outline">Paid</Badge>}
                  {selectedClass.is_recorded && !selectedClass.is_live && (
                    <Badge variant="default">Recorded</Badge>
                  )}
                </div>
              </div>
              {selectedClass.scheduled_at && (
                <div className="text-sm text-muted-foreground mt-2">
                  <Calendar className="h-4 w-4 inline mr-1" />
                  {selectedClass.is_live 
                    ? `Started ${formatDistanceToNow(new Date(selectedClass.scheduled_at))} ago`
                    : isFuture(new Date(selectedClass.scheduled_at))
                    ? `Scheduled for ${format(new Date(selectedClass.scheduled_at), 'MMM d, yyyy h:mm a')}`
                    : `Recorded on ${format(new Date(selectedClass.scheduled_at), 'MMM d, yyyy h:mm a')}`
                  }
                </div>
              )}
              {countdown && (
                <div className="text-sm font-semibold text-primary mt-2 flex items-center gap-2">
                  <Clock className="h-4 w-4 animate-pulse" />
                  {countdown}
                </div>
              )}
            </CardHeader>
            <CardContent className="space-y-4">
              {canAccessVideo(selectedClass) ? (
                selectedClass.recorded_video_url ? (
                  <div className="aspect-video bg-black rounded-lg overflow-hidden">
                    <video
                      src={selectedClass.recorded_video_url}
                      className="w-full h-full"
                      controls
                      controlsList="nodownload"
                      onContextMenu={(e) => e.preventDefault()}
                      title={selectedClass.title}
                    >
                      Your browser does not support the video tag.
                    </video>
                  </div>
                ) : selectedClass.video_url && (selectedClass.is_live || selectedClass.is_recorded) ? (
                  <div className="aspect-video bg-black rounded-lg overflow-hidden">
                    <iframe
                      src={convertYouTubeUrl(selectedClass.video_url)}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      title={selectedClass.title}
                    />
                  </div>
                ) : selectedClass.scheduled_at && isFuture(new Date(selectedClass.scheduled_at)) ? (
                  <div className="aspect-video bg-muted rounded-lg flex flex-col items-center justify-center gap-4">
                    <Clock className="h-16 w-16 text-primary animate-pulse" />
                    <div className="text-center">
                      <p className="font-semibold text-lg">Class Scheduled</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        {format(new Date(selectedClass.scheduled_at), 'MMM d, yyyy h:mm a')}
                      </p>
                      {countdown && (
                        <p className="text-primary font-semibold mt-2">{countdown}</p>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
                    <p className="text-muted-foreground">Video will be available soon</p>
                  </div>
                )
              ) : (
                <div className="aspect-video bg-muted rounded-lg flex flex-col items-center justify-center gap-4">
                  <Lock className="h-12 w-12 text-muted-foreground" />
                  <div className="text-center">
                    <p className="font-semibold">This content is locked</p>
                    {selectedClass.is_paid && (
                      <p className="text-sm text-muted-foreground mt-1">
                        Price: ₹{selectedClass.price}
                      </p>
                    )}
                    <Button className="mt-4" onClick={() => handlePurchase(selectedClass)}>Purchase Access</Button>
                  </div>
                </div>
              )}

              {selectedClass.comments_enabled && canAccessVideo(selectedClass) && (
                <div className="border-t pt-4">
                  <h3 className="font-semibold mb-4 flex items-center gap-2">
                    <MessageCircle className="h-5 w-5" />
                    Comments ({comments.length})
                  </h3>

                  <div className="space-y-3 mb-4 max-h-96 overflow-y-auto">
                    {comments.map((comment) => (
                      <div key={comment.id} className="flex gap-3 p-3 bg-muted rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-semibold text-sm">
                              {comment.user?.username || 'User'}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {format(new Date(comment.created_at), 'MMM d, h:mm a')}
                            </span>
                          </div>
                          <p className="text-sm">{comment.comment_text}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <Input
                      placeholder="Write a comment..."
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSendComment()}
                    />
                    <Button onClick={handleSendComment} disabled={!newComment.trim()}>
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {filteredClasses.length === 0 ? (
            <Card className="col-span-full">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Video className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No live classes available</p>
              </CardContent>
            </Card>
          ) : (
            filteredClasses.map((liveClass) => (
              <Card
                key={liveClass.id}
                className="hover:shadow-lg transition-shadow"
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg">{liveClass.title}</CardTitle>
                    <div className="flex gap-1 flex-wrap">
                      {liveClass.is_live && (
                        <Badge variant="destructive" className="gap-1 animate-pulse">
                          <Radio className="h-3 w-3" />
                          LIVE
                        </Badge>
                      )}
                      {liveClass.is_paid && !liveClass.has_paid && (
                        <Badge variant="outline">
                          <Lock className="h-3 w-3 mr-1" />
                          ₹{liveClass.price}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <CardDescription className="line-clamp-2">
                    {liveClass.description || 'No description'}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    {liveClass.scheduled_at
                      ? format(new Date(liveClass.scheduled_at), 'MMM d, yyyy h:mm a')
                      : 'Not scheduled'}
                  </div>
                  <Badge variant="secondary">
                    {liveClass.category?.name}
                  </Badge>
                  
                  {/* Join Live Button */}
                  {liveClass.is_live && liveClass.has_access && (
                    <Button
                      className="w-full bg-red-600 hover:bg-red-700"
                      onClick={() => navigate(`/student/live-classes/${liveClass.id}`)}
                    >
                      <Play className="w-4 h-4 mr-2" />
                      Join Live Class
                    </Button>
                  )}
                  
                  {/* View Details Button */}
                  {!liveClass.is_live && (
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => handleSelectClass(liveClass)}
                    >
                      View Details
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  );
}
