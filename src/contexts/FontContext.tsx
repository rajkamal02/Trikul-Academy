import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { getWebsiteDesignSettings } from '@/db/api';
import type { WebsiteDesignSettings } from '@/types/types';

interface FontContextType {
  settings: WebsiteDesignSettings | null;
  loading: boolean;
  refreshSettings: () => Promise<void>;
}

const FontContext = createContext<FontContextType | undefined>(undefined);

export function FontProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<WebsiteDesignSettings | null>(null);
  const [loading, setLoading] = useState(true);

  const loadSettings = async () => {
    try {
      const data = await getWebsiteDesignSettings();
      setSettings(data);
      if (data) {
        applyFontSettings(data);
      }
    } catch (error) {
      console.error('Error loading font settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFontSettings = (fontSettings: WebsiteDesignSettings) => {
    const root = document.documentElement;

    // Load Google Font
    if (fontSettings.font_family && fontSettings.font_family !== 'Inter') {
      const link = document.createElement('link');
      link.href = `https://fonts.googleapis.com/css2?family=${fontSettings.font_family.replace(' ', '+')}:wght@300;400;500;600;700&display=swap`;
      link.rel = 'stylesheet';
      document.head.appendChild(link);
    }

    // Apply font family
    root.style.setProperty('--font-family', fontSettings.font_family);
    document.body.style.fontFamily = fontSettings.font_family;

    // Apply font size
    const fontSizeMap: Record<string, string> = {
      small: '14px',
      medium: '16px',
      large: '18px',
      'extra-large': '20px',
    };
    const fontSize = fontSizeMap[fontSettings.font_size] || '16px';
    root.style.setProperty('--base-font-size', fontSize);
    document.body.style.fontSize = fontSize;

    // Apply font color
    if (fontSettings.font_color) {
      root.style.setProperty('--text-color', fontSettings.font_color);
    }

    // Apply font weight
    const fontWeightMap: Record<string, string> = {
      normal: '400',
      medium: '500',
      semibold: '600',
      bold: '700',
    };
    const fontWeight = fontWeightMap[fontSettings.font_weight] || '400';
    root.style.setProperty('--base-font-weight', fontWeight);

    // Apply font style
    root.style.setProperty('--base-font-style', fontSettings.font_style);
    if (fontSettings.font_style === 'italic') {
      document.body.style.fontStyle = 'italic';
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const refreshSettings = async () => {
    await loadSettings();
  };

  return (
    <FontContext.Provider value={{ settings, loading, refreshSettings }}>
      {children}
    </FontContext.Provider>
  );
}

export function useFont() {
  const context = useContext(FontContext);
  if (context === undefined) {
    throw new Error('useFont must be used within a FontProvider');
  }
  return context;
}
