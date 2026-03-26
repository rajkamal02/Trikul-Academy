import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Video, VideoOff, Mic, MicOff, Users, X, Disc, Square, Download, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import Peer from 'simple-peer';
import { supabase } from '@/db/supabase';
import { useLanguage } from '@/contexts/LanguageContext';
import {
  startLiveStream,
  endLiveStream,
  getLiveStreamViewerCount,
  sendNotificationToAllStudents,
} from '@/db/api';

interface LiveBroadcasterProps {
  liveClassId: string;
  userId: string;
  onEnd?: () => void;
}

export function LiveBroadcaster({ liveClassId, userId, onEnd }: LiveBroadcasterProps) {
  const { t } = useLanguage();
  const [isLive, setIsLive] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [viewerCount, setViewerCount] = useState(0);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [isStarting, setIsStarting] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedChunks, setRecordedChunks] = useState<Blob[]>([]);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const peersRef = useRef<Record<string, Peer.Instance>>({});
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);

  // Start camera first
  const startCamera = async () => {
    try {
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

      streamRef.current = stream;
      
      // Auto-attach for preview
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      
      return stream;
    } catch (error) {
      console.error('Error accessing camera:', error);
      toast.error(t('live.cameraError') || 'Failed to access camera and microphone');
      throw error;
    }
  };

  // Auto-start camera on mount for preview
  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, []);

  // Stop camera
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    // Destroy all peers
    Object.values(peersRef.current).forEach(peer => peer.destroy());
    peersRef.current = {};
  };

  // Recording Logic
  const startRecording = () => {
    if (!streamRef.current) return;
    
    setRecordedChunks([]);
    const mediaRecorder = new MediaRecorder(streamRef.current, {
      mimeType: 'video/webm;codecs=vp8,opus'
    });
    
    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        setRecordedChunks(prev => [...prev, event.data]);
      }
    };
    
    mediaRecorder.onstop = () => {
      toast.success('Recording stopped');
    };
    
    mediaRecorder.start(1000); // chunk every 1s
    mediaRecorderRef.current = mediaRecorder;
    setIsRecording(true);
    toast.info('Recording started');
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const downloadRecording = async () => {
    if (recordedChunks.length === 0) return;
    
    const blob = new Blob(recordedChunks, { type: 'video/webm' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.style.display = 'none';
    a.href = url;
    a.download = `live-class-${liveClassId}-${new Date().getTime()}.webm`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    
    // Also upload to Supabase if possible
    try {
      const fileName = `recordings/${liveClassId}/${new Date().getTime()}.webm`;
      const { data, error } = await supabase.storage
        .from('live-classes')
        .upload(fileName, blob);
        
      if (error) throw error;
      
      // Update live class with recording URL
      await (supabase
        .from('live_video_classes') as any)
        .update({ recording_url: fileName })
        .eq('id', liveClassId);
        
      toast.success('Recording saved to cloud');
    } catch (err) {
      console.error('Failed to upload recording:', err);
      toast.error('Failed to upload recording to cloud');
    }
  };

  // WebRTC Signaling Logic
  useEffect(() => {
    if (!isLive || !sessionId) return;

    // Listen for new viewer peer requests
    const subscription = supabase
      .channel(`webrtc-signals-${sessionId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'webrtc_peer_connections',
        filter: `stream_session_id=eq.${sessionId}`
      }, async (payload) => {
        const newConn = payload.new;
        if (newConn.peer_type === 'receiver' && !peersRef.current[newConn.user_id]) {
          handleNewPeerRequest(newConn);
        }
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [isLive, sessionId]);

  const handleNewPeerRequest = (conn: any) => {
    if (!streamRef.current) return;

    const peer = new Peer({
      initiator: true,
      trickle: false,
      stream: streamRef.current,
    });

    peer.on('signal', async (signal) => {
      // Send offer to student
      await (supabase
        .from('webrtc_peer_connections') as any)
        .insert({
          stream_session_id: sessionId,
          user_id: conn.user_id,
          peer_id: userId, // teacher's id
          peer_type: 'initiator',
          signal_data: signal
        });
    });

    peer.on('connect', () => {
      console.log('Peer connected:', conn.user_id);
      peersRef.current[conn.user_id] = peer;
    });

    peer.on('error', (err) => {
      console.error('Peer error:', err);
      delete peersRef.current[conn.user_id];
    });

    peer.on('close', () => {
      delete peersRef.current[conn.user_id];
    });

    // We need to wait for student's answer
    // This is handled by a listener on initiator signals in the student side
    // and a listener on student signals here.
    const studentSignalSub = supabase
      .channel(`student-signal-${conn.user_id}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'webrtc_peer_connections',
        filter: `user_id=eq.${conn.user_id}`
      }, (payload) => {
        if (payload.new.peer_type === 'receiver' && payload.new.signal_data) {
          peer.signal(payload.new.signal_data);
        }
      })
      .subscribe();
  };

  // Toggle video
  const toggleVideo = () => {
    if (streamRef.current) {
      const videoTrack = streamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setVideoEnabled(videoTrack.enabled);
      }
    }
  };

  // Toggle audio
  const toggleAudio = () => {
    if (streamRef.current) {
      const audioTrack = streamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setAudioEnabled(audioTrack.enabled);
      }
    }
  };

  // Start live streaming
  const handleGoLive = async () => {
    setIsStarting(true);
    try {
      // Ensure camera is started
      if (!streamRef.current) {
        await startCamera();
      }

      // Start live stream session
      const newSessionId = await startLiveStream(liveClassId, userId);
      if (!newSessionId) {
        throw new Error('Failed to start live stream');
      }

      setSessionId(newSessionId);
      setIsLive(true);
      
      // Auto-start recording as requested
      startRecording();

      // Send notification to all students
      await sendNotificationToAllStudents(
        t('notification.liveNow') || 'Admin is Live Now! 🔴',
        t('notification.joinLive') || 'Join the live class now',
        'live_class',
        `/student/live-classes/${liveClassId}`
      );

      toast.success('You are now live!');
    } catch (error) {
      console.error('Error starting live stream:', error);
      toast.error('Failed to start live stream');
      stopCamera();
    } finally {
      setIsStarting(false);
    }
  };

  // End live streaming
  const handleEndLive = async () => {
    if (!sessionId) return;

    try {
      stopRecording();
      await endLiveStream(sessionId);
      setIsLive(false);
      setSessionId(null);
      stopCamera();
      toast.success('Live stream ended');
      
      // Offer download/save
      if (recordedChunks.length > 0) {
        await downloadRecording();
      }
      
      onEnd?.();
    } catch (error) {
      console.error('Error ending live stream:', error);
      toast.error('Failed to end live stream');
    }
  };

  // Update viewer count periodically
  useEffect(() => {
    if (!isLive || !sessionId) return;

    const interval = setInterval(async () => {
      const count = await getLiveStreamViewerCount(sessionId);
      setViewerCount(count);
    }, 5000);

    return () => clearInterval(interval);
  }, [isLive, sessionId]);

  // Ensure video stream is attached when becomes live
  useEffect(() => {
    if (isLive && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [isLive]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopCamera();
      if (mediaRecorderRef.current && isRecording) {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  if (!isLive) {
    return (
      <Card className="w-full max-w-4xl mx-auto shadow-2xl border-primary/20 bg-gradient-to-br from-background to-primary/5 overflow-hidden">
        <CardHeader className="bg-primary/5 py-4">
          <CardTitle className="text-xl font-black flex items-center gap-2">
            <Video className="h-5 w-5 text-primary" />
            {t('nav.liveClasses') || 'Live Class Preview'}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6 p-6">
          <div className="relative aspect-video bg-black rounded-3xl overflow-hidden shadow-2xl border-4 border-muted/20">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />
            <div className="absolute top-4 left-4">
              <Badge variant="secondary" className="bg-black/50 text-white backdrop-blur-sm">
                PREVIEW MODE
              </Badge>
            </div>
          </div>
          
          <div className="flex gap-4">
            <Button
              onClick={handleGoLive}
              disabled={isStarting}
              className="flex-1 h-14 text-lg font-black shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all rounded-2xl"
              size="lg"
            >
              {isStarting ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Starting...
                </span>
              ) : (
                '🔴 GO LIVE NOW'
              )}
            </Button>
          </div>
          
          <div className="bg-primary/10 p-4 rounded-xl border border-primary/10 flex items-center gap-3">
            <div className="bg-primary/20 p-2 rounded-full">
              <Users className="h-5 w-5 text-primary" />
            </div>
            <p className="text-sm text-primary font-bold">
              {t('notification.joinLive') || 'All students in the assigned batch will be notified to join.'}
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-4xl mx-auto shadow-2xl overflow-hidden border-none">
      <CardHeader className="flex flex-row items-center justify-between bg-gradient-to-r from-destructive/20 to-primary/20 backdrop-blur-md py-4">
        <div className="flex items-center gap-3">
          <Badge variant="destructive" className="animate-pulse px-3 py-1 font-black">
            🔴 {t('live.recording') || 'LIVE'}
          </Badge>
          <CardTitle className="text-xl font-black">{t('live.broadcasting') || 'Broadcasting'}</CardTitle>
          {isRecording && (
            <Badge variant="outline" className="text-destructive border-destructive animate-pulse flex gap-1 font-bold">
              <Disc className="w-3 h-3" /> {t('live.recording') || 'REC'}
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="flex items-center gap-1 font-bold">
            <Users className="w-4 h-4" />
            {viewerCount} {t('live.viewerCount') || 'viewers'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6 p-6">
        <div className="relative aspect-video bg-black rounded-3xl overflow-hidden shadow-2xl border-4 border-muted/20">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover"
          />
          {!videoEnabled && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/80 backdrop-blur-sm">
              <VideoOff className="w-24 h-24 text-white/50" />
            </div>
          )}
        </div>

        <div className="flex items-center justify-center gap-6 flex-wrap">
          <Button
            variant={videoEnabled ? 'secondary' : 'destructive'}
            size="lg"
            className="w-16 h-16 rounded-full shadow-xl hover:scale-110 transition-transform"
            onClick={toggleVideo}
            title={videoEnabled ? "Turn off video" : "Turn on video"}
          >
            {videoEnabled ? <Video className="w-6 h-6" /> : <VideoOff className="w-6 h-6" />}
          </Button>
          <Button
            variant={audioEnabled ? 'secondary' : 'destructive'}
            size="lg"
            className="w-16 h-16 rounded-full shadow-xl hover:scale-110 transition-transform"
            onClick={toggleAudio}
            title={audioEnabled ? "Turn off audio" : "Turn on audio"}
          >
            {audioEnabled ? <Mic className="w-6 h-6" /> : <MicOff className="w-6 h-6" />}
          </Button>
          
          <Button
            variant={isRecording ? 'destructive' : 'outline'}
            size="lg"
            className="w-16 h-16 rounded-full shadow-xl hover:scale-110 transition-transform"
            onClick={isRecording ? stopRecording : startRecording}
            title={isRecording ? "Stop recording" : "Start recording"}
          >
            {isRecording ? <Square className="w-6 h-6 animate-pulse" /> : <Disc className="w-6 h-6" />}
          </Button>

          <Button
            variant="destructive"
            size="lg"
            className="px-8 h-16 rounded-2xl shadow-xl hover:scale-105 active:scale-95 transition-all font-black text-lg gap-2"
            onClick={handleEndLive}
          >
            <X className="w-6 h-6" />
            {t('live.stopLive') || 'End Live'}
          </Button>
        </div>

        <p className="text-sm text-muted-foreground text-center">
          ⚠️ Screen recording and screenshots are strictly prohibited. Dynamic watermarking active.
        </p>
      </CardContent>
    </Card>
  );
}
