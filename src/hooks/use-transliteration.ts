import { useState, useCallback } from 'react';

/**
 * Hook for Hinglish to Hindi transliteration using Google Input Tools API
 */
export function useTransliteration() {
  const [candidates, setCandidates] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const transliterate = useCallback(async (text: string) => {
    if (!text || text.trim() === '') {
      setCandidates([]);
      return [];
    }

    setLoading(true);
    try {
      const response = await fetch(
        `https://inputtools.google.com/request?text=${encodeURIComponent(
          text
        )}&itc=hi-t-i0-und&num=5&cp=0&cs=1&ie=utf-8&oe=utf-8&app=demopage`
      );
      
      const data = await response.json();
      
      if (data[0] === 'SUCCESS') {
        const results = data[1][0][1];
        setCandidates(results);
        return results;
      }
      return [];
    } catch (error) {
      console.error('Transliteration error:', error);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  return { transliterate, candidates, loading };
}
