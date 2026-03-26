import { useEffect, useState, useCallback } from 'react';
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogAction } from '@/components/ui/alert-dialog';
import { createActivityLog } from '@/db/api';
import { useAuth } from '@/contexts/AuthContext';
import { useAppTheme } from '@/contexts/ThemeContext';

interface SecurityMonitorProps {
  onViolation?: (type: string) => void;
  // Props can be overridden by websiteSettings, but kept for backward compatibility or local overrides
  enableDevToolsDetection?: boolean;
  enableScreenRecordingDetection?: boolean;
  enableTabSwitchBlur?: boolean;
  enableKeyboardShortcutBlock?: boolean;
}

export function SecurityMonitor({
  onViolation,
  enableDevToolsDetection = true,
  enableScreenRecordingDetection = true,
  enableTabSwitchBlur = true,
  enableKeyboardShortcutBlock = true,
}: SecurityMonitorProps) {
  const { user, profile } = useAuth();
  const { websiteSettings } = useAppTheme();
  const [showWarning, setShowWarning] = useState(false);
  const [warningMessage, setWarningMessage] = useState('');
  const [violationCount, setViolationCount] = useState(0);
  const [isBlurred, setIsBlurred] = useState(false);

  // Parse settings
  const isDevToolsProtectionEnabled = websiteSettings['enable_devtools_protection'] === 'true';
  const isScreenshotProtectionEnabled = websiteSettings['enable_screenshot_protection'] === 'true'; // Used for both screen recording & keyboard shortcuts for now
  const isTabBlurEnabled = websiteSettings['enable_tab_blur_protection'] === 'true';
  const isRightClickProtectionEnabled = websiteSettings['enable_right_click_protection'] === 'true';
  let maxViolations = parseInt(websiteSettings['max_security_violations'] || '5', 10);
  if (isNaN(maxViolations)) maxViolations = 5;

  const isAdmin = profile?.role === 'admin' || profile?.role === 'co-admin';

  const logViolation = useCallback(async (type: string, details: string) => {
    if (user && !isAdmin) {
      let ip = null;
      try {
        const res = await fetch('https://api.ipify.org?format=json');
        const data = await res.json();
        ip = data.ip;
      } catch (err) {
        console.error('Failed to get IP for logging:', err);
      }

      await createActivityLog({
        user_id: user.id,
        action: 'security_violation',
        resource_type: type,
        resource_id: null,
        ip_address: ip,
        user_agent: navigator.userAgent,
        metadata: { details, timestamp: new Date().toISOString() },
      });
    }
    onViolation?.(type);
  }, [user, onViolation, isAdmin]);

  const handleViolation = useCallback((type: string, message: string) => {
    if (isAdmin) return;

    setViolationCount(prev => {
      const newCount = prev + 1;
      
      // Only log out if strict mode is enabled or count is very high, 
      // but for now we just warn to avoid blocking legitimate users as per request
      if (newCount >= maxViolations) {
        // Option to logout, but we'll just show a strong warning for now
        // window.location.href = '/login'; 
        console.warn('Max violations reached');
      }
      return newCount;
    });

    setWarningMessage(message);
    setShowWarning(true);
    logViolation(type, message);
  }, [logViolation, isAdmin, maxViolations]);

  // DevTools detection
  useEffect(() => {
    if (!enableDevToolsDetection || !isDevToolsProtectionEnabled) return;

    const detectDevTools = () => {
      // Increased threshold to reduce false positives
      const threshold = 250; 
      const widthThreshold = window.outerWidth - window.innerWidth > threshold;
      const heightThreshold = window.outerHeight - window.innerHeight > threshold;

      if (widthThreshold || heightThreshold) {
        handleViolation('devtools', 'Developer tools detected. Please close them to continue.');
      }
    };

    const interval = setInterval(detectDevTools, 2000); // Check less frequently
    return () => clearInterval(interval);
  }, [enableDevToolsDetection, isDevToolsProtectionEnabled, handleViolation]);

  // Screen recording detection
  useEffect(() => {
    if (!enableScreenRecordingDetection || !isScreenshotProtectionEnabled) return;

    const detectScreenRecording = async () => {
      try {
        // @ts-ignore - getDisplayMedia is not fully typed
        if (navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia) {
          // This is tricky because calling getDisplayMedia prompts the user.
          // We can't passively detect it easily without specific browser APIs or extensions.
          // The previous implementation might have been checking for stream presence which isn't standard.
          // For now, we'll keep it simple or remove if it causes issues.
          // Actually, proactive detection is hard. We'll rely on the blur on focus loss mostly.
        }
      } catch {
        // User denied or no screen recording
      }
    };

    // detectScreenRecording(); // Disabled for now as it prompts user
  }, [enableScreenRecordingDetection, isScreenshotProtectionEnabled, handleViolation]);

  // Tab switch blur
  useEffect(() => {
    if (!enableTabSwitchBlur || !isTabBlurEnabled) return;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        setIsBlurred(true);
        // Don't log every tab switch as a violation, just blur
        // logViolation('tab_switch', 'User switched tabs');
      } else {
        setIsBlurred(false);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [enableTabSwitchBlur, isTabBlurEnabled]); // Removed logViolation from dependency to avoid loop if it changes

  // Keyboard shortcut blocking
  useEffect(() => {
    if (!enableKeyboardShortcutBlock || !isScreenshotProtectionEnabled) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Block PrintScreen
      if (e.key === 'PrintScreen') {
        e.preventDefault();
        handleViolation('screenshot', 'Screenshots are prohibited.');
        return;
      }

      // Block Ctrl+S (Save)
      if (e.ctrlKey && e.key === 's') {
        e.preventDefault();
        handleViolation('save_attempt', 'Saving content is prohibited.');
        return;
      }

      // Block Ctrl+P (Print)
      if (e.ctrlKey && e.key === 'p') {
        e.preventDefault();
        handleViolation('print_attempt', 'Printing is prohibited.');
        return;
      }

      // Block Ctrl+Shift+I (Inspect)
      if (e.ctrlKey && e.shiftKey && e.key === 'I') {
        e.preventDefault();
        handleViolation('devtools_attempt', 'Developer tools are prohibited.');
        return;
      }

      // Block F12 (DevTools)
      if (e.key === 'F12') {
        e.preventDefault();
        handleViolation('devtools_attempt', 'Developer tools are prohibited.');
        return;
      }

      // Block Ctrl+U (View Source)
      if (e.ctrlKey && e.key === 'u') {
        e.preventDefault();
        handleViolation('view_source', 'Viewing source is prohibited.');
        return;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [enableKeyboardShortcutBlock, isScreenshotProtectionEnabled, handleViolation]);

  // Context menu blocking
  useEffect(() => {
    if (!isRightClickProtectionEnabled) return;
    
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      handleViolation('context_menu', 'Right-click is disabled.');
    };

    document.addEventListener('contextmenu', handleContextMenu);
    return () => document.removeEventListener('contextmenu', handleContextMenu);
  }, [isRightClickProtectionEnabled, handleViolation]);

  return (
    <>
      {isBlurred && (
        <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-xl flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-2">Content Hidden</h2>
            <p className="text-muted-foreground">Return to this tab to continue viewing</p>
          </div>
        </div>
      )}

      <AlertDialog open={showWarning} onOpenChange={setShowWarning}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>⚠️ Security Warning</AlertDialogTitle>
            <AlertDialogDescription className="space-y-2">
              <p>{warningMessage}</p>
              <p className="text-destructive font-semibold">
                Violations: {violationCount}/{maxViolations}
              </p>
              {violationCount >= maxViolations - 1 && (
                <p className="text-destructive">
                  Warning: Repeated violations may lead to account suspension.
                </p>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setShowWarning(false)}>
              I Understand
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
