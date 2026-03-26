import { useEffect, useRef, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { Radio, Users, Send, Lock, Loader2 } from 'lucide-react';
import { 
  getLiveStreamSessionByLiveClass,
  joinLiveStream,
  leaveLiveStream,
  checkLiveClassAccess,
} from '@/db/api';
import { supabase } from '@/db/supabase';
import type { LiveStreamSession, LiveClassComment } from '@/types/types';

interface LiveStreamViewerProps {
  liveClassId: string;
  liveClassTitle: string;
  userId: string;
  isPaid: boolean;
  commentsEnabled: boolean;
}

export function LiveStreamViewer({
  liveClassId,
  liveClassTitle,
  userId,
  isPaid,
  commentsEnabled,
}: LiveStreamViewerProps) {
  const [streamSession, setStreamSession] = useState<LiveStreamSession | null>(null);
  const [hasAccess, setHasAccess] = useState(false);
  const [hasPaid, setHasPaid] = useState(false);
  const [loading, setLoading] = useState(true);
  const [viewerCount, setViewerCount] = useState(0);
  const [comments, setComments] = useState<LiveClassComment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [sendingComment, setSendingComment] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const { toast } = useToast();

  // Check access and load stream
  useEffect(() => {
    checkAccessAndLoadStream();
  }, [liveClassId, userId]);

  // Join stream when component mounts
  useEffect(() => {
    if (streamSession && hasAccess) {
      joinLiveStream(streamSession.id, userId);
      
      return () => {
        leaveLiveStream(streamSession.id, userId);
      };
    }
  }, [streamSession, hasAccess, userId]);

  // Subscribe to viewer count updates
  useEffect(() => {
    if (!streamSession) return;

    const channel = supabase
      .channel(`live_stream_${streamSession.id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'live_stream_sessions',
          filter: `id=eq.${streamSession.id}`,
        },
        (payload) => {
          const updated = payload.new as LiveStreamSession;
          setViewerCount(updated.viewer_count);
          
          if (updated.status === 'ended') {
            toast({
              title: 'Stream Ended',
              description: 'The live stream has ended',
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [streamSession]);

  // Subscribe to comments
  useEffect(() => {
    if (!streamSession || !commentsEnabled) return;

    const loadComments = async () => {
      const { data } = await supabase
        .from('live_class_comments')
        .select('*, user:profiles(*)')
        .eq('live_class_id', liveClassId)
        .eq('is_deleted', false)
        .order('created_at', { ascending: true });
      
      if (data) {
        setComments(data as LiveClassComment[]);
      }
    };

    loadComments();

    const channel = supabase
      .channel(`live_comments_${liveClassId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'live_class_comments',
          filter: `live_class_id=eq.${liveClassId}`,
        },
        (payload) => {
          const newComment = payload.new as LiveClassComment;
          setComments(prev => [...prev, newComment]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [streamSession, liveClassId, commentsEnabled]);

  const checkAccessAndLoadStream = async () => {
    try {
      setLoading(true);

      // Check access
      const accessResult = await checkLiveClassAccess(liveClassId, userId);
      setHasAccess(accessResult.hasAccess);
      setHasPaid(accessResult.hasPaid);

      // If no access and paid, show lock
      if (isPaid && !accessResult.hasPaid) {
        setLoading(false);
        return;
      }

      // Load stream session
      const session = await getLiveStreamSessionByLiveClass(liveClassId);
      if (session && session.status === 'live') {
        setStreamSession(session);
        setViewerCount(session.viewer_count);
      } else {
        toast({
          title: 'Not Live Yet',
          description: 'This class is not currently streaming',
        });
      }
    } catch (error: any) {
      console.error('Error loading stream:', error);
      toast({
        title: 'Error',
        description: 'Failed to load live stream',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const sendComment = async () => {
    if (!newComment.trim() || !streamSession) return;

    try {
      setSendingComment(true);

      const { error } = await supabase
        .from('live_class_comments')
        .insert({
          live_class_id: liveClassId,
          user_id: userId,
          comment_text: newComment.trim(),
        } as any);

      if (error) throw error;

      setNewComment('');
    } catch (error: any) {
      console.error('Error sending comment:', error);
      toast({
        title: 'Error',
        description: 'Failed to send comment',
        variant: 'destructive',
      });
    } finally {
      setSendingComment(false);
    }
  };

  // Show loading state
  if (loading) {
    return (
      <Card className="w-full">
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  // Show locked state for paid content
  if (isPaid && !hasPaid) {
    return (
      <Card className="w-full">
        <CardContent className="flex flex-col items-center justify-center py-12 space-y-4">
          <Lock className="h-16 w-16 text-muted-foreground" />
          <div className="text-center">
            <h3 className="text-lg font-semibold">Paid Content</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Purchase this live class to watch
            </p>
          </div>
          <Button>Purchase Access</Button>
        </CardContent>
      </Card>
    );
  }

  // Show not live state
  if (!streamSession || streamSession.status !== 'live') {
    return (
      <Card className="w-full">
        <CardContent className="flex flex-col items-center justify-center py-12 space-y-4">
          <Radio className="h-16 w-16 text-muted-foreground" />
          <div className="text-center">
            <h3 className="text-lg font-semibold">Not Live Yet</h3>
            <p className="text-sm text-muted-foreground mt-1">
              This class is not currently streaming
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Show live stream
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* Video Player */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Radio className="h-5 w-5" />
              {liveClassTitle}
            </CardTitle>
            <Badge variant="destructive" className="animate-pulse">
              🔴 LIVE
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="relative aspect-video bg-black rounded-lg overflow-hidden">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              controls
              className="w-full h-full object-cover"
            />
            <div className="absolute top-4 right-4 flex items-center gap-2 bg-black/70 px-3 py-1.5 rounded-full">
              <Users className="h-4 w-4 text-white" />
              <span className="text-white text-sm font-medium">{viewerCount}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Comments Section */}
      {commentsEnabled && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Live Chat</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <ScrollArea className="h-[400px] pr-4">
              <div className="space-y-3">
                {comments.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    No comments yet. Be the first to comment!
                  </p>
                ) : (
                  comments.map((comment) => (
                    <div key={comment.id} className="space-y-1">
                      <p className="text-sm font-medium">
                        {comment.user?.username || 'Student'}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {comment.comment_text}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>

            <div className="flex gap-2">
              <Input
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Type a comment..."
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    sendComment();
                  }
                }}
                disabled={sendingComment}
              />
              <Button
                onClick={sendComment}
                disabled={!newComment.trim() || sendingComment}
                size="icon"
              >
                {sendingComment ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
