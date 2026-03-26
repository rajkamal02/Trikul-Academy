import { useEffect, useRef, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Users, Wifi, WifiOff, Maximize, Settings, Camera, CameraOff, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import Peer from 'simple-peer';
import { supabase } from '@/db/supabase';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  getLiveStreamSession,
  addLiveStreamViewer,
  removeLiveStreamViewer,
  getLiveStreamViewerCount,
} from '@/db/api';

interface LiveViewerProps {
  liveClassId: string;
  sessionId: string;
  userId: string;
  userName: string;
  userEmail: string;
}

export function LiveViewer({ liveClassId, sessionId, userId, userName, userEmail }: LiveViewerProps) {
  const [isConnected, setIsConnected] = useState(false);
  const [viewerCount, setViewerCount] = useState(0);
  const [session, setSession] = useState<any>(null);
  const [quality, setQuality] = useState<'low' | 'medium' | 'high'>('high');
  const [showSelfPreview, setShowSelfPreview] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isWebRTCConnected, setIsWebRTCConnected] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const selfVideoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const watermarkRef = useRef<HTMLDivElement>(null);
  const peerRef = useRef<Peer.Instance | null>(null);

  // Load session data
  useEffect(() => {
    const loadSession = async () => {
      const sessionData = await getLiveStreamSession(sessionId);
      if (sessionData) {
        setSession(sessionData);
        if (sessionData.status === 'live') {
          setIsConnected(true);
          await addLiveStreamViewer(sessionId, userId);
          setupWebRTC();
        }
      }
    };
    loadSession();
  }, [sessionId, userId]);

  // WebRTC Setup
  const setupWebRTC = () => {
    const peer = new Peer({
      initiator: false,
      trickle: false,
    });

    peer.on('signal', async (signal) => {
      // Send signal back to teacher
      await (supabase
        .from('webrtc_peer_connections') as any)
        .insert({
          stream_session_id: sessionId,
          user_id: userId,
          peer_type: 'receiver',
          signal_data: signal
        });
    });

    peer.on('stream', (stream) => {
      console.log('Received stream');
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsWebRTCConnected(true);
      }
    });

    peer.on('error', (err) => {
      console.error('Peer connection error:', err);
      setIsWebRTCConnected(false);
    });

    peer.on('close', () => {
      setIsWebRTCConnected(false);
    });

    peerRef.current = peer;

    // Listen for teacher's signals
    const channel = supabase
      .channel(`teacher-signal-${userId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'webrtc_peer_connections',
        filter: `user_id=eq.${userId}`
      }, (payload) => {
        if (payload.new.peer_type === 'initiator' && payload.new.signal_data) {
          peer.signal(payload.new.signal_data);
        }
      })
      .subscribe();

    // Also request the teacher to start a connection
    (supabase
      .from('webrtc_peer_connections') as any)
      .insert({
        stream_session_id: sessionId,
        user_id: userId,
        peer_type: 'receiver',
      });

    return () => {
      channel.unsubscribe();
      peer.destroy();
    };
  };

  // Update viewer count
  useEffect(() => {
    if (!isConnected) return;

    const interval = setInterval(async () => {
      const count = await getLiveStreamViewerCount(sessionId);
      setViewerCount(count);
    }, 5000);

    return () => clearInterval(interval);
  }, [isConnected, sessionId]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (isConnected) {
        removeLiveStreamViewer(sessionId, userId);
      }
      if (peerRef.current) {
        peerRef.current.destroy();
      }
    };
  }, [isConnected, sessionId, userId]);

  // Self preview logic
  useEffect(() => {
    let stream: MediaStream | null = null;
    if (showSelfPreview) {
      navigator.mediaDevices.getUserMedia({ video: true, audio: false })
        .then(s => {
          stream = s;
          if (selfVideoRef.current) selfVideoRef.current.srcObject = s;
        })
        .catch(err => {
          console.error("Camera access denied:", err);
          toast.error("Could not access camera for self-preview");
          setShowSelfPreview(false);
        });
    }
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [showSelfPreview]);

  // Dynamic watermark
  useEffect(() => {
    if (!watermarkRef.current) return;

    const updateWatermark = () => {
      if (watermarkRef.current) {
        const now = new Date();
        watermarkRef.current.textContent = `${userName} | ${userEmail} | ${now.toLocaleString()}`;
      }
    };

    updateWatermark();
    const interval = setInterval(updateWatermark, 1000);

    return () => clearInterval(interval);
  }, [userName, userEmail]);

  // Content protection
  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      toast.error('Right-click is disabled');
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === 'PrintScreen' ||
        (e.ctrlKey && e.key === 's') ||
        (e.ctrlKey && e.key === 'p') ||
        (e.ctrlKey && e.shiftKey && e.key === 'I') ||
        e.key === 'F12'
      ) {
        e.preventDefault();
        toast.error('This action is disabled');
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden && videoRef.current) {
        videoRef.current.style.filter = 'blur(20px)';
      } else if (videoRef.current) {
        videoRef.current.style.filter = 'none';
      }
    };

    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen();
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
        setIsFullscreen(false);
      }
    }
  };

  if (!session) {
    return (
      <Card className="w-full h-full border-none shadow-none flex items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </Card>
    );
  }

  if (session.status !== 'live') {
    return (
      <Card className="w-full h-full flex flex-col items-center justify-center text-center p-12">
        <WifiOff className="w-24 h-24 mb-6 text-muted-foreground opacity-20" />
        <h3 className="text-2xl font-bold mb-2">Stream Offline</h3>
        <p className="text-muted-foreground">
          {session.status === 'ended' ? 'This live stream has ended' : 'The teacher hasn\'t started the stream yet.'}
        </p>
      </Card>
    );
  }

  return (
    <div ref={containerRef} className="flex flex-col h-full bg-black rounded-xl overflow-hidden shadow-2xl relative">
      {/* Video Content */}
      <div className="relative flex-grow bg-black group">
        {!isWebRTCConnected && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-white z-10 bg-black/50 backdrop-blur-sm">
            <Loader2 className="h-10 w-10 animate-spin mb-4" />
            <p>Connecting to secure stream...</p>
          </div>
        )}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          className={`w-full h-full object-contain ${quality === 'low' ? 'blur-[1px]' : ''}`}
        />
        
        {/* Self Preview Overlay */}
        {showSelfPreview && (
          <div className="absolute top-4 right-4 w-32 md:w-48 aspect-video bg-black rounded-lg border-2 border-primary shadow-xl overflow-hidden z-20">
            <video
              ref={selfVideoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover mirror"
            />
            <div className="absolute bottom-1 right-1">
              <Badge variant="default" className="text-[8px] px-1 h-3">YOU</Badge>
            </div>
          </div>
        )}

        {/* Dynamic Watermark */}
        <div
          ref={watermarkRef}
          className="absolute top-4 left-4 text-white/40 text-[10px] md:text-xs font-mono bg-black/20 px-2 py-1 rounded pointer-events-none select-none z-10"
        />

        {/* Custom Controls Overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-30">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Badge variant="destructive" className="animate-pulse gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
                LIVE
              </Badge>
              <div className="text-white text-sm font-medium flex items-center gap-2">
                <Users className="w-4 h-4 text-white/70" />
                {viewerCount}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button 
                variant="ghost" 
                size="icon" 
                className="text-white hover:bg-white/20 h-8 w-8"
                onClick={() => setShowSelfPreview(!showSelfPreview)}
                title={showSelfPreview ? "Hide Self Preview" : "Show Self Preview"}
              >
                {showSelfPreview ? <Camera className="h-4 w-4" /> : <CameraOff className="h-4 w-4 text-white/50" />}
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="text-white hover:bg-white/20 h-8 w-8">
                    <Settings className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-40">
                  <DropdownMenuLabel>Quality</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => setQuality('low')} className={quality === 'low' ? 'bg-primary/10 font-bold' : ''}>
                    Low (360p)
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setQuality('medium')} className={quality === 'medium' ? 'bg-primary/10 font-bold' : ''}>
                    Medium (720p)
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setQuality('high')} className={quality === 'high' ? 'bg-primary/10 font-bold' : ''}>
                    High (1080p)
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <Button 
                variant="ghost" 
                size="icon" 
                className="text-white hover:bg-white/20 h-8 w-8"
                onClick={toggleFullscreen}
              >
                <Maximize className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Safety Banner */}
      <div className="bg-destructive/10 border-t border-destructive/20 py-2 px-4">
        <p className="text-[10px] md:text-xs text-destructive font-bold text-center tracking-wide">
          SECURITY PROTOCOL ACTIVE: SCREEN RECORDING PROHIBITED. USER ACTIVITY IS MONITORED.
        </p>
      </div>

      <style>{`
        .mirror {
          transform: rotateY(180deg);
        }
      `}</style>
    </div>
  );
}

