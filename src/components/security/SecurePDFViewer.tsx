import { useEffect, useRef, useState } from 'react';
import { Watermark } from './Watermark';
import { Card } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { ShieldAlert, Loader2, AlertCircle, RefreshCw } from 'lucide-react';
import { checkUserPDFAccess, getPDFSignedUrl } from '@/db/api';
import { useAuth } from '@/contexts/AuthContext';

interface SecurePDFViewerProps {
  pdfUrl: string;
  title: string;
}

export function SecurePDFViewer({ pdfUrl, title }: SecurePDFViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [securePdfUrl, setSecurePdfUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      loadPDF();
    }
  }, [pdfUrl, user]);

  const loadPDF = async () => {
    if (!user) {
      setError('You must be logged in to view PDFs');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    
    try {
      // First, check if user has access
      const accessCheck = await checkUserPDFAccess(user.id);
      
      if (!accessCheck.hasAccess) {
        setError(accessCheck.message || 'Access denied');
        setLoading(false);
        return;
      }

      // User has access, get signed URL
      const signedUrl = await getPDFSignedUrl(pdfUrl);
      
      if (signedUrl) {
        // Don't add iframe parameters that might break PDF loading
        setSecurePdfUrl(signedUrl);
      } else {
        setError('Unable to load PDF. Please try again later.');
      }
    } catch (err) {
      console.error('Error loading PDF:', err);
      setError('Content is temporarily unavailable. Please contact support.');
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = () => {
    loadPDF();
  };

  useEffect(() => {
    // Disable right-click, copy, print, and keyboard shortcuts
    const container = containerRef.current;
    if (!container) return;

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };

    const handleCopy = (e: ClipboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };

    const handlePrint = (e: Event) => {
      e.preventDefault();
      e.stopPropagation();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      // Disable Ctrl+S (Save), Ctrl+P (Print), Ctrl+U (View Source), PrintScreen
      if (
        (e.ctrlKey && (e.key === 's' || e.key === 'p' || e.key === 'u')) ||
        e.key === 'PrintScreen'
      ) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    const handleSelectStart = (e: Event) => {
      e.preventDefault();
    };

    container.addEventListener('contextmenu', handleContextMenu);
    container.addEventListener('copy', handleCopy);
    container.addEventListener('selectstart', handleSelectStart);
    window.addEventListener('beforeprint', handlePrint);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      container.removeEventListener('contextmenu', handleContextMenu);
      container.removeEventListener('copy', handleCopy);
      container.removeEventListener('selectstart', handleSelectStart);
      window.removeEventListener('beforeprint', handlePrint);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  if (loading) {
    return (
      <Card className="relative overflow-hidden">
        <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading secure PDF viewer...</p>
          <p className="text-xs text-muted-foreground">Verifying access permissions...</p>
        </div>
      </Card>
    );
  }

  if (error || !securePdfUrl) {
    return (
      <Card className="relative overflow-hidden">
        <Alert variant="destructive" className="m-4">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="flex flex-col gap-2">
            <span>{error || 'Content is temporarily unavailable. Please contact support.'}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRetry}
              className="w-fit mt-2"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Try Again
            </Button>
          </AlertDescription>
        </Alert>
      </Card>
    );
  }

  return (
    <div className="relative">
      {/* Warning Banner - Fixed at top */}
      <Alert className="mb-4 border-2 border-destructive bg-destructive/10 sticky top-0 z-10">
        <ShieldAlert className="h-5 w-5 text-destructive" />
        <AlertDescription className="text-sm font-semibold text-destructive">
          ⚠️ This PDF is protected. Downloading, sharing, or screen recording is strictly prohibited.
        </AlertDescription>
      </Alert>

      <Card className="relative overflow-hidden">
        <div 
          ref={containerRef} 
          className="relative bg-muted min-h-[600px] select-none"
          style={{ userSelect: 'none', WebkitUserSelect: 'none' }}
        >
          <iframe
            ref={iframeRef}
            src={securePdfUrl}
            title={title}
            className="w-full h-[600px] xl:h-[800px] border-0"
            style={{
              pointerEvents: 'auto',
              userSelect: 'none',
              WebkitUserSelect: 'none',
            }}
            sandbox="allow-same-origin"
            onError={() => setError('Failed to load PDF. Please try again.')}
          />
          <Watermark />
        </div>

        {/* Back to Dashboard Button */}
        <div className="flex items-center justify-center p-4 border-t bg-card">
          <Button
            variant="outline"
            onClick={() => window.history.back()}
          >
            Back to Content
          </Button>
        </div>
      </Card>
    </div>
  );
}
