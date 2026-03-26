import { useEffect, useRef, useState } from 'react';
import { Watermark } from './Watermark';
import { Card } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { ShieldAlert, ExternalLink } from 'lucide-react';
import { convertYouTubeUrl } from '@/db/api';

interface ProtectedVideoPlayerProps {
  youtubeUrl: string;
  title: string;
  onPlay?: () => void;
  onPause?: () => void;
}

export function ProtectedVideoPlayer({ youtubeUrl, title, onPlay, onPause }: ProtectedVideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [embedUrl, setEmbedUrl] = useState<string>('');
  const [showFallback, setShowFallback] = useState(false);

  useEffect(() => {
    // Convert YouTube URL to embed format
    const converted = convertYouTubeUrl(youtubeUrl);
    setEmbedUrl(converted);
  }, [youtubeUrl]);

  useEffect(() => {
    // Disable right-click on video container
    const container = containerRef.current;
    if (!container) return;

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };

    container.addEventListener('contextmenu', handleContextMenu);
    return () => container.removeEventListener('contextmenu', handleContextMenu);
  }, []);

  if (!embedUrl) {
    return (
      <Alert variant="destructive">
        <ShieldAlert className="h-4 w-4" />
        <AlertDescription>Invalid YouTube URL</AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="relative">
      <Alert className="mb-4 border-warning bg-warning/10">
        <ShieldAlert className="h-4 w-4" />
        <AlertDescription className="text-sm">
          ⚠️ <strong>Important:</strong> Screen recording and screenshots are strictly prohibited. 
          Violations will be logged and may result in account suspension.
        </AlertDescription>
      </Alert>

      <Card className="relative overflow-hidden no-select no-context-menu">
        <div ref={containerRef} className="relative aspect-video bg-black">
          {!showFallback ? (
            <>
              <iframe
                src={embedUrl}
                title={title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
                allowFullScreen
                className="absolute inset-0 w-full h-full"
                style={{ pointerEvents: 'auto' }}
                referrerPolicy="strict-origin-when-cross-origin"
                onError={() => setShowFallback(true)}
              />
              <Watermark />
            </>
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center">
              <ShieldAlert className="h-12 w-12 text-muted-foreground" />
              <div>
                <p className="text-lg font-semibold mb-2">Video Embed Blocked</p>
                <p className="text-sm text-muted-foreground mb-4">
                  This video cannot be embedded. Please open it directly on YouTube.
                </p>
              </div>
              <Button asChild>
                <a
                  href={youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2"
                >
                  <ExternalLink className="h-4 w-4" />
                  Open in YouTube
                </a>
              </Button>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
