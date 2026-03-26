import { useEffect, useRef, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Video, VideoOff, Mic, MicOff, Radio, StopCircle, Users, Loader2 } from 'lucide-react';
import { 
  createLiveStreamSession, 
  updateLiveStreamStatus, 
  getLiveStreamSession 
} from '@/db/api';
import type { LiveStreamSession } from '@/types/types';

interface LiveStreamBroadcasterProps {
  liveClassId: string;
  liveClassTitle: string;
  broadcasterId: string;
  onStreamEnd?: () => void;
}

export function LiveStreamBroadcaster({
  liveClassId,
  liveClassTitle,
  broadcasterId,
  onStreamEnd,
}: LiveStreamBroadcasterProps) {
  const [streamSession, setStreamSession] = useState<LiveStreamSession | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [isPreparing, setIsPreparing] = useState(false);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [viewerCount, setViewerCount] = useState(0);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  
  const { toast } = useToast();

  // Request camera and microphone permissions
  const requestMediaPermissions = async () => {
    try {
      setIsPreparing(true);
      
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user',
        },
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      mediaStreamRef.current = stream;
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      toast({
        title: 'Camera Ready',
        description: 'Camera and microphone access granted',
      });
      
      return stream;
    } catch (error: any) {
      console.error('Error requesting media permissions:', error);
      toast({
        title: 'Permission Denied',
        description: 'Please allow camera and microphone access to go live',
        variant: 'destructive',
      });
      throw error;
    } finally {
      setIsPreparing(false);
    }
  };

  // Start live streaming
  const startLiveStream = async () => {
    try {
      setIsPreparing(true);

      // Get media stream if not already available
      let stream = mediaStreamRef.current;
      if (!stream) {
        stream = await requestMediaPermissions();
      }

      // Create stream session in database
      const session = await createLiveStreamSession(liveClassId, broadcasterId);
      if (!session) {
        throw new Error('Failed to create stream session');
      }
      
      setStreamSession(session);

      // Setup MediaRecorder for streaming
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'video/webm;codecs=vp8,opus',
        videoBitsPerSecond: 2500000, // 2.5 Mbps
      });

      mediaRecorderRef.current = mediaRecorder;

      // Handle recorded data chunks
      const chunks: Blob[] = [];
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
          // Here you would send chunks to server for live streaming
          // For now, we're just collecting them
        }
      };

      mediaRecorder.onstop = () => {
        // Create final recording blob
        const recordingBlob = new Blob(chunks, { type: 'video/webm' });
        console.log('Recording stopped, blob size:', recordingBlob.size);
        // Here you would upload the recording if save_recording is enabled
      };

      // Start recording
      mediaRecorder.start(1000); // Capture data every second

      // Update status to live
      await updateLiveStreamStatus(session.id, 'live');
      
      setIsStreaming(true);
      
      toast({
        title: '🔴 You are LIVE!',
        description: 'Students are being notified',
      });

      // Poll for viewer count updates
      startViewerCountPolling(session.id);
      
    } catch (error: any) {
      console.error('Error starting live stream:', error);
      toast({
        title: 'Failed to Start Stream',
        description: error.message || 'Could not start live stream',
        variant: 'destructive',
      });
    } finally {
      setIsPreparing(false);
    }
  };

  // Stop live streaming
  const stopLiveStream = async () => {
    try {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }

      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach(track => track.stop());
        mediaStreamRef.current = null;
      }

      if (streamSession) {
        await updateLiveStreamStatus(streamSession.id, 'ended');
      }

      setIsStreaming(false);
      
      toast({
        title: 'Stream Ended',
        description: 'Your live stream has ended',
      });

      onStreamEnd?.();
    } catch (error: any) {
      console.error('Error stopping live stream:', error);
      toast({
        title: 'Error',
        description: 'Failed to stop stream properly',
        variant: 'destructive',
      });
    }
  };

  // Toggle video
  const toggleVideo = () => {
    if (mediaStreamRef.current) {
      const videoTrack = mediaStreamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setVideoEnabled(videoTrack.enabled);
      }
    }
  };

  // Toggle audio
  const toggleAudio = () => {
    if (mediaStreamRef.current) {
      const audioTrack = mediaStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setAudioEnabled(audioTrack.enabled);
      }
    }
  };

  // Poll for viewer count
  const startViewerCountPolling = (sessionId: string) => {
    const interval = setInterval(async () => {
      const session = await getLiveStreamSession(sessionId);
      if (session) {
        setViewerCount(session.viewer_count);
      }
    }, 5000); // Update every 5 seconds

    return () => clearInterval(interval);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach(track => track.stop());
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Radio className="h-5 w-5" />
            {liveClassTitle}
          </CardTitle>
          {isStreaming && (
            <Badge variant="destructive" className="animate-pulse">
              🔴 LIVE
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Video Preview */}
        <div className="relative aspect-video bg-black rounded-lg overflow-hidden">
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            className="w-full h-full object-cover"
          />
          {!videoEnabled && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
              <VideoOff className="h-12 w-12 text-gray-400" />
            </div>
          )}
          {isStreaming && (
            <div className="absolute top-4 right-4 flex items-center gap-2 bg-black/70 px-3 py-1.5 rounded-full">
              <Users className="h-4 w-4 text-white" />
              <span className="text-white text-sm font-medium">{viewerCount}</span>
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-3">
          {!isStreaming ? (
            <Button
              onClick={startLiveStream}
              disabled={isPreparing}
              size="lg"
              className="gap-2"
            >
              {isPreparing ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Preparing...
                </>
              ) : (
                <>
                  <Radio className="h-5 w-5" />
                  Go Live
                </>
              )}
            </Button>
          ) : (
            <>
              <Button
                onClick={toggleVideo}
                variant={videoEnabled ? 'default' : 'destructive'}
                size="lg"
              >
                {videoEnabled ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
              </Button>
              <Button
                onClick={toggleAudio}
                variant={audioEnabled ? 'default' : 'destructive'}
                size="lg"
              >
                {audioEnabled ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
              </Button>
              <Button
                onClick={stopLiveStream}
                variant="destructive"
                size="lg"
                className="gap-2"
              >
                <StopCircle className="h-5 w-5" />
                End Stream
              </Button>
            </>
          )}
        </div>

        {/* Info */}
        {!isStreaming && (
          <div className="text-center text-sm text-muted-foreground">
            <p>Click "Go Live" to start broadcasting</p>
            <p className="text-xs mt-1">Students will be notified automatically</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
