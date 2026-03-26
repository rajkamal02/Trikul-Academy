import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { getWebsiteDesignSettings, updateProfileTheme, getWebsiteSettings } from '@/db/api';
import { useAuth } from '@/contexts/AuthContext';
import type { WebsiteDesignSettings } from '@/types/types';

type Theme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  themeMode: Theme; // Keep for compatibility
  settings: WebsiteDesignSettings | null;
  websiteSettings: Record<string, string>;
  setThemeMode: (mode: Theme) => Promise<void>;
  toggleTheme: () => void;
  updateSettings: (newSettings: Partial<WebsiteDesignSettings>) => void;
  refreshSettings: () => Promise<void>;
  isLoaded: boolean;
}

const AppThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function AppThemeProvider({ children }: { children: ReactNode }) {
  const { user, profile, refreshProfile } = useAuth();
  const [theme, setThemeState] = useState<Theme>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme');
      if (saved === 'light' || saved === 'dark') return saved as Theme;
    }
    return 'light';
  });
  const [settings, setSettings] = useState<WebsiteDesignSettings | null>(null);
  const [websiteSettings, setWebsiteSettings] = useState<Record<string, string>>({});
  const [isLoaded, setIsLoaded] = useState(false);

  const refreshSettings = async () => {
    try {
      const [designData, flagsData] = await Promise.all([
        getWebsiteDesignSettings(),
        getWebsiteSettings()
      ]);
      
      if (designData) {
        setSettings(designData);
        // Default to global theme mode if user is not logged in or has no preference locally
        if (!user && !localStorage.getItem('theme')) {
          const mode = (designData.theme_mode as Theme) || 'light';
          setThemeState(mode);
          localStorage.setItem('theme', mode);
        }
      }
      if (flagsData) {
        setWebsiteSettings(flagsData);
      }
    } catch (error) {
      console.error('Failed to load theme settings:', error);
    } finally {
      setIsLoaded(true);
    }
  };

  useEffect(() => {
    refreshSettings();
  }, []);

  // Sync user theme preference when profile changes
  useEffect(() => {
    if (profile?.theme_mode) {
      setThemeState(profile.theme_mode as Theme);
      localStorage.setItem('theme', profile.theme_mode);
    } else if (settings?.theme_mode && !localStorage.getItem('theme')) {
      setThemeState(settings.theme_mode as Theme);
      localStorage.setItem('theme', settings.theme_mode);
    }
  }, [profile, settings]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    localStorage.setItem('theme', theme);

    if (!settings) return;

    // Helper to convert hex to HSL raw string for Tailwind compatibility (e.g., "217 91% 60%")
    const hexToHSLRaw = (hex: string): string => {
      hex = hex.replace('#', '');
      const r = parseInt(hex.substring(0, 2), 16) / 255;
      const g = parseInt(hex.substring(2, 4), 16) / 255;
      const b = parseInt(hex.substring(4, 6), 16) / 255;
      const max = Math.max(r, g, b), min = Math.min(r, g, b);
      let h = 0, s = 0, l = (max + min) / 2;
      if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
          case r: h = (g - b) / d + (g < b ? 6 : 0); break;
          case g: h = (b - r) / d + 2; break;
          case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
      }
      return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
    };

    const getContrastText = (hex: string): string => {
      if (!hex) return '0 0% 0%'; // Default black
      hex = hex.replace('#', '');
      const r = parseInt(hex.substring(0, 2), 16);
      const g = parseInt(hex.substring(2, 4), 16);
      const b = parseInt(hex.substring(4, 6), 16);
      const brightness = (r * 299 + g * 587 + b * 114) / 1000;
      return brightness > 128 ? '222.2 84% 4.9%' : '210 40% 98%';
    };

    const applyColor = (property: string, color: string, darkColor?: string) => {
      if (!color) return;
      
      let finalColor = color;
      if (theme === 'dark' && darkColor) {
        finalColor = darkColor;
      } else if (theme === 'dark') {
        // If it's dark mode and no specific dark color is provided, 
        // we might want to skip applying certain colors if they are light
        if (['--background', '--card', '--header-bg', '--sidebar-bg', '--foreground', '--card-foreground', '--text-color', '--heading-foreground'].includes(property)) {
          // Remove the inline style to let CSS classes (from index.css .dark) take over
          root.style.removeProperty(property);
          return;
        }
      }

      if (finalColor.startsWith('#')) {
        root.style.setProperty(property, hexToHSLRaw(finalColor));
      } else {
        root.style.setProperty(property, finalColor);
      }
    };

    applyColor('--primary', settings.primary_color);
    applyColor('--secondary', settings.secondary_color);
    applyColor('--background', settings.background_color);
    applyColor('--card', settings.card_color);
    
    // Auto Contrast Calculation for Texts
    const bgColor = theme === 'dark' ? (settings.card_color || '#020817') : (settings.background_color || '#ffffff');
    const contrastText = getContrastText(bgColor);
    
    if (settings.text_color && settings.text_color.startsWith('#')) {
      root.style.setProperty('--foreground', hexToHSLRaw(settings.text_color));
      root.style.setProperty('--card-foreground', hexToHSLRaw(settings.text_color));
    } else {
      root.style.setProperty('--foreground', contrastText);
      root.style.setProperty('--card-foreground', contrastText);
    }
    
    applyColor('--ring', settings.primary_color);
    applyColor('--header-bg', settings.header_color || settings.background_color);
    applyColor('--sidebar-bg', settings.sidebar_color || settings.background_color);
    
    // Header & Sidebar Text Contrast
    const headerBg = theme === 'dark' ? (settings.header_color || '#020817') : (settings.header_color || '#ffffff');
    const sidebarBg = theme === 'dark' ? (settings.sidebar_color || '#020817') : (settings.sidebar_color || '#ffffff');
    root.style.setProperty('--header-foreground', getContrastText(headerBg));
    root.style.setProperty('--sidebar-foreground', getContrastText(sidebarBg));
    
    applyColor('--heading-foreground', settings.heading_color || settings.text_color);
    applyColor('--border-color', settings.border_color || '#e2e8f0');
    applyColor('--highlight-color', settings.highlight_color || settings.primary_color);
    applyColor('--icon-color', settings.icon_color || '#475569');
    applyColor('--link-color', settings.link_color || settings.primary_color);
    applyColor('--notification-color', settings.notification_color || settings.primary_color);
    applyColor('--error-color', settings.error_color || '#ef4444');
    applyColor('--success-color', settings.success_color || '#22c55e');
    applyColor('--button-bg', settings.button_color || settings.primary_color);
    applyColor('--button-hover-bg', settings.hover_color || settings.secondary_color);

    root.style.setProperty('--radius', settings.border_radius);
    root.style.setProperty('--font-family', settings.font_family);
    root.style.setProperty('--font-size-base', settings.font_size);
    document.body.style.fontFamily = settings.font_family;
    document.body.style.fontSize = settings.font_size;

    if (settings.font_family && settings.font_family !== 'inherit') {
      const fontId = 'dynamic-google-font';
      let link = document.getElementById(fontId) as HTMLLinkElement;
      if (!link) {
        link = document.createElement('link');
        link.id = fontId;
        link.rel = 'stylesheet';
        document.head.appendChild(link);
      }
      const fontQuery = settings.font_family.replace(/ /g, '+');
      link.href = `https://fonts.googleapis.com/css2?family=${fontQuery}:wght@400;500;600;700&display=swap`;
    }
  }, [settings, theme]);

  const setThemeMode = async (mode: Theme) => {
    setThemeState(mode);
    localStorage.setItem('theme', mode);
    if (user) {
      try {
        await updateProfileTheme(user.id, mode);
        await refreshProfile();
      } catch (error) {
        console.error('Failed to sync theme with profile', error);
      }
    }
  };

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setThemeMode(newTheme);
  };

  const updateSettings = (newSettings: Partial<WebsiteDesignSettings>) => {
    if (settings) {
      setSettings({ ...settings, ...newSettings });
    }
  };

  return (
    <AppThemeContext.Provider value={{ 
      theme,
      themeMode: theme, 
      settings, 
      websiteSettings,
      setThemeMode, 
      toggleTheme,
      updateSettings, 
      refreshSettings,
      isLoaded 
    }}>
      {children}
    </AppThemeContext.Provider>
  );
}

// Renaming AppThemeProvider to ThemeProvider for user expectation
export const ThemeProvider = AppThemeProvider;

export function useTheme() {
  const context = useContext(AppThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

export const useAppTheme = useTheme;
