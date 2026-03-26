import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Mic, MicOff, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface VoiceInputProps {
  onTranscript: (text: string) => void;
  language?: 'hi-IN' | 'en-IN';
  className?: string;
}

export function VoiceInput({ onTranscript, language = 'en-IN', className }: VoiceInputProps) {
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);
  const { toast } = useToast();

  useEffect(() => {
    // Check if browser supports speech recognition
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      console.warn('Speech recognition not supported in this browser');
      return;
    }

    const recognitionInstance = new SpeechRecognition();
    recognitionInstance.continuous = false;
    recognitionInstance.interimResults = false;
    recognitionInstance.lang = language;
    recognitionInstance.maxAlternatives = 1;

    recognitionInstance.onstart = () => {
      console.log('Speech recognition started');
      setIsListening(true);
    };

    recognitionInstance.onresult = (event: any) => {
      console.log('Speech recognition result:', event);
      const transcript = event.results[0][0].transcript;
      console.log('Transcript:', transcript);
      
      // Call the callback with the transcript
      onTranscript(transcript);
      
      toast({
        title: 'Speech recognized',
        description: `"${transcript}"`,
      });
    };

    recognitionInstance.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
      
      if (event.error === 'no-speech') {
        toast({
          title: 'No speech detected',
          description: 'Please try again and speak clearly',
          variant: 'destructive',
        });
      } else if (event.error === 'not-allowed') {
        toast({
          title: 'Microphone access denied',
          description: 'Please allow microphone access in browser settings',
          variant: 'destructive',
        });
      } else if (event.error === 'network') {
        toast({
          title: 'Network error',
          description: 'Speech recognition requires internet connection',
          variant: 'destructive',
        });
      } else {
        toast({
          title: 'Recognition error',
          description: `Error: ${event.error}`,
          variant: 'destructive',
        });
      }
    };

    recognitionInstance.onend = () => {
      console.log('Speech recognition ended');
      setIsListening(false);
    };

    recognitionRef.current = recognitionInstance;

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {
          // Ignore errors on cleanup
        }
      }
    };
  }, [language, onTranscript, toast]);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      toast({
        title: 'Voice input not supported',
        description: 'Your browser does not support voice input. Use Chrome or Edge.',
        variant: 'destructive',
      });
      return;
    }

    if (isListening) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        console.error('Error stopping recognition:', e);
      }
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        toast({
          title: 'Listening...',
          description: 'Speak now',
        });
      } catch (e) {
        console.error('Error starting recognition:', e);
        toast({
          title: 'Error',
          description: 'Could not start voice recognition',
          variant: 'destructive',
        });
      }
    }
  };

  return (
    <Button
      type="button"
      variant={isListening ? 'default' : 'outline'}
      size="icon"
      onClick={toggleListening}
      className={className}
      title={language === 'hi-IN' ? 'Click to speak in Hindi' : 'Click to speak in English'}
    >
      {isListening ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Mic className="h-4 w-4" />
      )}
    </Button>
  );
}
