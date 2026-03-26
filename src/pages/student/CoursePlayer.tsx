import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Play, Pause, Volume2, VolumeX, Maximize, Minimize, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { supabase } from '@/db/supabase';
import type { Course, CourseVideo } from '@/types/types';
import { useAuth } from '@/contexts/AuthContext';

export default function CoursePlayer() {
  const navigate = useNavigate();
  const { courseId, videoId } = useParams();
  const { user } = useAuth();
  const videoRef = useRef<HTMLVideoElement>(null);

  const [loading, setLoading] = useState(true);
  const [course, setCourse] = useState<Course | null>(null);
  const [videos, setVideos] = useState<CourseVideo[]>([]);
  const [currentVideo, setCurrentVideo] = useState<CourseVideo | null>(null);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showControls, setShowControls] = useState(true);
  const [watermarkText, setWatermarkText] = useState('');

  useEffect(() => {
    loadData();
    setupProtection();
    return () => {
      cleanupProtection();
    };
  }, [courseId, videoId]);

  useEffect(() => {
    if (currentVideo && videoRef.current) {
      videoRef.current.src = currentVideo.video_url;
      videoRef.current.load();
    }
  }, [currentVideo]);

  const loadData = async () => {
    if (!courseId || !user) return;

    setLoading(true);
    try {
      // Check enrollment
      const { data: enrollment } = await supabase
        .from('course_enrollments')
        .select('*')
        .eq('user_id', user.id)
        .eq('course_id', courseId)
        .eq('is_active', true)
        .single();

      if (!enrollment) {
        toast.error('You are not enrolled in this course');
        navigate(`/student/courses/${courseId}`);
        return;
      }

      setIsEnrolled(true);

      // Load course
      const { data: courseData } = await supabase
        .from('courses')
        .select('*')
        .eq('id', courseId)
        .single();

      if (courseData) setCourse(courseData);

      // Load videos
      const { data: videosData } = await supabase
        .from('course_videos')
        .select('*')
        .eq('course_id', courseId)
        .eq('is_enabled', true)
        .order('display_order');

      if (videosData) {
        const videos = videosData as CourseVideo[];
        setVideos(videos);
        const video = videoId ? videos.find((v: CourseVideo) => v.id === videoId) : videos[0];
        if (video) setCurrentVideo(video);
      }

      // Set watermark
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (authUser) {
        setWatermarkText(`${authUser.email} | ${new Date().toLocaleDateString()}`);
      }
    } catch (error: any) {
      toast.error('Failed to load video: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const setupProtection = () => {
    // Disable right-click
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      toast.error('Right-click is disabled');
    };

    // Disable keyboard shortcuts
    const handleKeyDown = (e: KeyboardEvent) => {
      // Disable PrintScreen, Ctrl+S, Ctrl+P, Ctrl+Shift+I, F12
      if (
        e.key === 'PrintScreen' ||
        (e.ctrlKey && e.key === 's') ||
        (e.ctrlKey && e.key === 'p') ||
        (e.ctrlKey && e.shiftKey && e.key === 'I') ||
        e.key === 'F12'
      ) {
        e.preventDefault();
        toast.error('This action is disabled for content protection');
      }
    };

    // Detect DevTools
    const detectDevTools = () => {
      const threshold = 160;
      if (
        window.outerWidth - window.innerWidth > threshold ||
        window.outerHeight - window.innerHeight > threshold
      ) {
        if (videoRef.current && !videoRef.current.paused) {
          videoRef.current.pause();
          setIsPlaying(false);
          toast.error('Developer tools detected. Video paused for security.');
        }
      }
    };

    // Detect tab visibility
    const handleVisibilityChange = () => {
      if (document.hidden && videoRef.current && !videoRef.current.paused) {
        videoRef.current.pause();
        setIsPlaying(false);
      }
    };

    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    const devToolsInterval = setInterval(detectDevTools, 1000);

    // Store cleanup functions
    (window as any).__videoProtectionCleanup = () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      clearInterval(devToolsInterval);
    };
  };

  const cleanupProtection = () => {
    if ((window as any).__videoProtectionCleanup) {
      (window as any).__videoProtectionCleanup();
      delete (window as any).__videoProtectionCleanup;
    }
  };

  const togglePlay = () => {
    if (!videoRef.current) return;

    if (videoRef.current.paused) {
      videoRef.current.play();
      setIsPlaying(true);
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !videoRef.current.muted;
    setIsMuted(videoRef.current.muted);
  };

  const toggleFullscreen = () => {
    if (!videoRef.current) return;

    if (!document.fullscreenElement) {
      videoRef.current.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    setCurrentTime(videoRef.current.currentTime);
    setProgress((videoRef.current.currentTime / videoRef.current.duration) * 100);

    // Save progress to database
    if (currentVideo && user && courseId) {
      (supabase as any)
        .from('course_video_progress')
        .upsert({
          user_id: user.id,
          course_id: courseId,
          video_id: currentVideo.id,
          progress_seconds: Math.floor(videoRef.current.currentTime),
          completed: videoRef.current.currentTime >= videoRef.current.duration * 0.9,
          last_watched_at: new Date().toISOString()
        })
        .then(() => {});
    }
  };

  const handleLoadedMetadata = () => {
    if (!videoRef.current) return;
    setDuration(videoRef.current.duration);
  };

  const handleVideoSelect = (video: CourseVideo) => {
    setCurrentVideo(video);
    navigate(`/student/courses/${courseId}/player/${video.id}`);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading video...</p>
        </div>
      </div>
    );
  }

  if (!isEnrolled) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <Lock className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-xl font-bold mb-2">Access Denied</h2>
            <p className="text-muted-foreground mb-4">You need to enroll in this course to watch videos</p>
            <Button onClick={() => navigate(`/student/courses/${courseId}`)}>Go to Course</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      {/* Warning Banner */}
      <div className="bg-destructive text-destructive-foreground px-4 py-2 text-center text-sm">
        ⚠️ Screen recording and screenshots are strictly prohibited. Violations will result in account suspension.
      </div>

      {/* Video Player Container */}
      <div className="relative">
        <div
          className="relative bg-black"
          onMouseEnter={() => setShowControls(true)}
          onMouseLeave={() => setShowControls(false)}
        >
          {/* Video Element */}
          <video
            ref={videoRef}
            className="w-full aspect-video"
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={handleLoadedMetadata}
            onEnded={() => setIsPlaying(false)}
            controlsList="nodownload"
            disablePictureInPicture
          />

          {/* Watermark Overlay */}
          <div className="absolute top-4 right-4 bg-black/50 text-white px-3 py-1 rounded text-xs font-mono pointer-events-none">
            {watermarkText}
          </div>

          {/* Video Controls */}
          {showControls && (
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
              <Progress value={progress} className="mb-2" />
              <div className="flex items-center gap-2">
                <Button size="icon" variant="ghost" onClick={togglePlay} className="text-white hover:bg-white/20">
                  {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
                </Button>
                <Button size="icon" variant="ghost" onClick={toggleMute} className="text-white hover:bg-white/20">
                  {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                </Button>
                <span className="text-white text-sm">
                  {formatTime(currentTime)} / {formatTime(duration)}
                </span>
                <div className="flex-1" />
                <Button size="icon" variant="ghost" onClick={toggleFullscreen} className="text-white hover:bg-white/20">
                  {isFullscreen ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Course Info and Playlist */}
      <div className="bg-background p-4 xl:p-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-center gap-4 mb-6">
            <Button variant="ghost" size="icon" onClick={() => navigate(`/student/courses/${courseId}`)}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-xl xl:text-2xl font-bold">{currentVideo?.title}</h1>
              <p className="text-sm text-muted-foreground">{course?.title}</p>
            </div>
          </div>

          <Card>
            <CardContent className="pt-6">
              <h3 className="font-semibold mb-4">Course Videos ({videos.length})</h3>
              <div className="space-y-2">
                {videos.map((video, index) => (
                  <button
                    key={video.id}
                    onClick={() => handleVideoSelect(video)}
                    className={`w-full text-left p-3 rounded-lg border transition-colors ${
                      currentVideo?.id === video.id
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'hover:bg-muted border-border'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-muted flex items-center justify-center text-sm font-medium">
                        {index + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium truncate">{video.title}</div>
                        <div className="text-xs text-muted-foreground">
                          {video.duration ? formatTime(video.duration) : 'N/A'}
                        </div>
                      </div>
                      {currentVideo?.id === video.id && <Play className="h-4 w-4" />}
                    </div>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
