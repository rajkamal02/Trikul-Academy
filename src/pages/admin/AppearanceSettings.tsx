import { useState, useEffect } from 'react';
import { AdminLayout } from '@/components/layouts/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAppTheme } from '@/contexts/ThemeContext';
import { toast } from 'sonner';
import { updateWebsiteDesignSettings, updateWebsiteSetting } from '@/db/api';
import { Palette, Type, Layout, Save, RotateCcw, Check, Clock, LayoutPanelLeft, Box, Calculator, Briefcase, MessageCircle, Video, GraduationCap, FileQuestion, Users, BookOpen, Shield, AlertTriangle } from 'lucide-react';
import type { WebsiteDesignSettings } from '@/types/types';

const FONT_OPTIONS = [
  'Inter', 'Roboto', 'Open Sans', 'Lato', 'Poppins', 'Montserrat', 'Oswald', 'Playfair Display', 'Merriweather', 'Caveat'
];

const THEME_PRESETS = [
  {
    id: 'ocean_breeze',
    name: 'Ocean Breeze',
    colors: {
      primary_color: '#3b82f6',
      secondary_color: '#1e40af',
      background_color: '#f8fafc',
      card_color: '#ffffff',
      header_color: '#ffffff',
      sidebar_color: '#ffffff',
      text_color: '#0f172a',
      heading_color: '#1e3a8a',
      border_color: '#e2e8f0',
      highlight_color: '#3b82f6',
      button_color: '#3b82f6',
      hover_color: '#2563eb',
      icon_color: '#64748b',
      link_color: '#2563eb',
      notification_color: '#3b82f6',
      error_color: '#ef4444',
      success_color: '#22c55e',
    },
    mode: 'light' as const
  },
  {
    id: 'midnight_slate',
    name: 'Midnight Slate',
    colors: {
      primary_color: '#3b82f6',
      secondary_color: '#1e40af',
      background_color: '#020817',
      card_color: '#0f172a',
      header_color: '#020817',
      sidebar_color: '#020817',
      text_color: '#f8fafc',
      heading_color: '#ffffff',
      border_color: '#1e293b',
      highlight_color: '#3b82f6',
      button_color: '#3b82f6',
      hover_color: '#2563eb',
      icon_color: '#94a3b8',
      link_color: '#3b82f6',
      notification_color: '#3b82f6',
      error_color: '#ef4444',
      success_color: '#22c55e',
    },
    mode: 'dark' as const
  },
  {
    id: 'forest_growth',
    name: 'Forest Growth',
    colors: {
      primary_color: '#10b981',
      secondary_color: '#064e3b',
      background_color: '#f0fdf4',
      card_color: '#ffffff',
      header_color: '#ffffff',
      sidebar_color: '#ffffff',
      text_color: '#064e3b',
      heading_color: '#065f46',
      border_color: '#dcfce7',
      highlight_color: '#10b981',
      button_color: '#10b981',
      hover_color: '#059669',
      icon_color: '#34d399',
      link_color: '#059669',
      notification_color: '#10b981',
      error_color: '#ef4444',
      success_color: '#22c55e',
    },
    mode: 'light' as const
  },
  {
    id: 'sunset_glow',
    name: 'Sunset Glow',
    colors: {
      primary_color: '#f59e0b',
      secondary_color: '#78350f',
      background_color: '#fffbeb',
      card_color: '#ffffff',
      header_color: '#ffffff',
      sidebar_color: '#ffffff',
      text_color: '#78350f',
      heading_color: '#92400e',
      border_color: '#fef3c7',
      highlight_color: '#f59e0b',
      button_color: '#f59e0b',
      hover_color: '#d97706',
      icon_color: '#fbbf24',
      link_color: '#d97706',
      notification_color: '#f59e0b',
      error_color: '#ef4444',
      success_color: '#22c55e',
    },
    mode: 'light' as const
  },
  {
    id: 'ocean_blue',
    name: 'Ocean Blue',
    colors: {
      primary_color: '#0077FF',
      secondary_color: '#0055CC',
      background_color: '#E0F2FF',
      card_color: '#FFFFFF',
      header_color: '#FFFFFF',
      sidebar_color: '#FFFFFF',
      text_color: '#003366',
      heading_color: '#004488',
      border_color: '#CCE5FF',
      highlight_color: '#0077FF',
      button_color: '#0077FF',
      hover_color: '#0066EE',
      icon_color: '#66B2FF',
      link_color: '#0077FF',
      notification_color: '#0077FF',
      error_color: '#FF4D4D',
      success_color: '#2ECC71',
    },
    mode: 'light' as const
  },
  {
    id: 'emerald_green',
    name: 'Emerald Green',
    colors: {
      primary_color: '#00A86B',
      secondary_color: '#008554',
      background_color: '#F9FFF9',
      card_color: '#FFFFFF',
      header_color: '#FFFFFF',
      sidebar_color: '#FFFFFF',
      text_color: '#004D32',
      heading_color: '#006644',
      border_color: '#E0F2E0',
      highlight_color: '#00A86B',
      button_color: '#00A86B',
      hover_color: '#00965F',
      icon_color: '#4DCC99',
      link_color: '#00A86B',
      notification_color: '#00A86B',
      error_color: '#E74C3C',
      success_color: '#00A86B',
    },
    mode: 'light' as const
  },
  {
    id: 'sunset_orange',
    name: 'Sunset Orange',
    colors: {
      primary_color: '#FF6A00',
      secondary_color: '#CC5500',
      background_color: '#FFF8F0',
      card_color: '#FFFFFF',
      header_color: '#FFFFFF',
      sidebar_color: '#FFFFFF',
      text_color: '#4D2000',
      heading_color: '#662B00',
      border_color: '#FFE0CC',
      highlight_color: '#FF6A00',
      button_color: '#FF6A00',
      hover_color: '#EE6300',
      icon_color: '#FFB380',
      link_color: '#FF6A00',
      notification_color: '#FF6A00',
      error_color: '#E74C3C',
      success_color: '#27AE60',
    },
    mode: 'light' as const
  },
  {
    id: 'royal_purple',
    name: 'Royal Purple',
    colors: {
      primary_color: '#6A0DAD',
      secondary_color: '#4B097A',
      background_color: '#F8F0FF',
      card_color: '#FFFFFF',
      header_color: '#FFFFFF',
      sidebar_color: '#FFFFFF',
      text_color: '#330066',
      heading_color: '#440088',
      border_color: '#EEDDFF',
      highlight_color: '#6A0DAD',
      button_color: '#6A0DAD',
      hover_color: '#5D0B99',
      icon_color: '#B380FF',
      link_color: '#6A0DAD',
      notification_color: '#6A0DAD',
      error_color: '#E74C3C',
      success_color: '#27AE60',
    },
    mode: 'light' as const
  },
  {
    id: 'midnight_dark',
    name: 'Midnight Dark',
    colors: {
      primary_color: '#121212',
      secondary_color: '#2A2A2A',
      background_color: '#0A0A0A',
      card_color: '#1A1A1A',
      header_color: '#121212',
      sidebar_color: '#121212',
      text_color: '#FFFFFF',
      heading_color: '#FFFFFF',
      border_color: '#333333',
      highlight_color: '#00E5FF',
      button_color: '#121212',
      hover_color: '#1F1F1F',
      icon_color: '#00E5FF',
      link_color: '#00E5FF',
      notification_color: '#00E5FF',
      error_color: '#FF4D4D',
      success_color: '#00FF99',
    },
    mode: 'dark' as const
  },
  {
    id: 'academic_gold',
    name: 'Academic Gold',
    colors: {
      primary_color: '#C9A227',
      secondary_color: '#9E7F1F',
      background_color: '#FFFFFF',
      card_color: '#FDFCF0',
      header_color: '#FFFFFF',
      sidebar_color: '#FFFFFF',
      text_color: '#4A3B0E',
      heading_color: '#634F12',
      border_color: '#F5E6BA',
      highlight_color: '#C9A227',
      button_color: '#C9A227',
      hover_color: '#B89423',
      icon_color: '#D4B552',
      link_color: '#C9A227',
      notification_color: '#C9A227',
      error_color: '#E74C3C',
      success_color: '#27AE60',
    },
    mode: 'light' as const
  },
  {
    id: 'modern_gray',
    name: 'Modern Gray',
    colors: {
      primary_color: '#2F2F2F',
      secondary_color: '#1F1F1F',
      background_color: '#F2F2F2',
      card_color: '#FFFFFF',
      header_color: '#FFFFFF',
      sidebar_color: '#FFFFFF',
      text_color: '#333333',
      heading_color: '#000000',
      border_color: '#E0E0E0',
      highlight_color: '#00BCD4',
      button_color: '#2F2F2F',
      hover_color: '#1F1F1F',
      icon_color: '#00BCD4',
      link_color: '#00838F',
      notification_color: '#00BCD4',
      error_color: '#E53935',
      success_color: '#43A047',
    },
    mode: 'light' as const
  }
];

export default function AppearanceSettings() {
  const { settings, updateSettings, setThemeMode, refreshSettings, websiteSettings } = useAppTheme();
  const [localSettings, setLocalSettings] = useState<Partial<WebsiteDesignSettings>>({});
  const [flags, setFlags] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('colors');

  useEffect(() => {
    if (settings) {
      setLocalSettings(settings);
    }
  }, [settings]);

  useEffect(() => {
    if (websiteSettings) {
      setFlags(websiteSettings);
    }
  }, [websiteSettings]);

  const handleApplyPreset = (preset: typeof THEME_PRESETS[0]) => {
    const updates = {
      ...preset.colors,
      theme_preset: preset.id,
      theme_mode: preset.mode
    };
    setLocalSettings(prev => ({ ...prev, ...updates }));
    updateSettings(updates);
    setThemeMode(preset.mode);
    toast.success(`${preset.name} preset applied (Preview mode)`);
  };

  const handleInputChange = (field: keyof WebsiteDesignSettings, value: any) => {
    const updates = { [field]: value };
    setLocalSettings(prev => ({ ...prev, ...updates }));
    updateSettings(updates);
  };

  const handleFlagChange = async (key: string, value: boolean | string) => {
    const newVal = typeof value === 'boolean' ? (value ? 'true' : 'false') : value;
    setFlags(prev => ({ ...prev, [key]: newVal }));
    try {
      await updateWebsiteSetting(key, newVal);
      await refreshSettings();
      toast.success('Setting updated');
    } catch (error) {
      console.error('Update error:', error);
      toast.error('Failed to update setting');
    }
  };

  const handleSave = async () => {
    if (!localSettings.id) return;
    setLoading(true);
    try {
      await updateWebsiteDesignSettings(localSettings);
      await refreshSettings();
      toast.success('Settings saved successfully and applied globally');
    } catch (error) {
      console.error('Save error:', error);
      toast.error('Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    await refreshSettings();
    toast.info('Settings reset to last saved state');
  };

  const ColorInput = ({ label, field }: { label: string, field: keyof WebsiteDesignSettings }) => (
    <div className="space-y-2 p-3 rounded-lg border bg-card/50">
      <div className="flex justify-between items-center">
        <Label className="text-xs font-semibold">{label}</Label>
        <span className="text-[10px] font-mono opacity-50 uppercase">{localSettings[field] as string}</span>
      </div>
      <div className="flex gap-2">
        <input 
          type="color" 
          value={localSettings[field] as string || '#000000'} 
          onChange={(e) => handleInputChange(field, e.target.value)}
          className="h-10 w-full cursor-pointer rounded-md border-0 bg-transparent"
        />
        <Input 
          value={localSettings[field] as string || ''} 
          onChange={(e) => handleInputChange(field, e.target.value)}
          placeholder="#000000"
          className="w-24 h-10 font-mono text-xs uppercase"
        />
      </div>
    </div>
  );

  const ModuleToggle = ({ label, flagKey, icon: Icon, description }: { label: string, flagKey: string, icon: any, description?: string }) => (
    <div className="flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors">
      <div className="flex items-center gap-4">
        <div className="p-2 rounded-full bg-primary/10 text-primary">
          <Icon className="h-5 w-5" />
        </div>
        <div className="space-y-0.5">
          <Label className="text-base font-medium">{label}</Label>
          <p className="text-xs text-muted-foreground">{description || 'Enable or disable this module for students'}</p>
        </div>
      </div>
      <Switch 
        checked={flags[flagKey] === 'true' || flags[flagKey] === undefined} 
        onCheckedChange={(c) => handleFlagChange(flagKey, c)}
      />
    </div>
  );

  return (
    <AdminLayout>
      <div className="container mx-auto py-6 space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Website Appearance & Modules</h1>
            <p className="text-muted-foreground">Global UI system configuration and feature management</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={handleReset}>
              <RotateCcw className="h-4 w-4 mr-2" />
              Reset
            </Button>
            <Button onClick={handleSave} disabled={loading} className="bg-primary hover:bg-primary/90">
              <Save className="h-4 w-4 mr-2" />
              {loading ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Controls Column */}
          <div className="lg:col-span-8 space-y-6">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-6 h-12">
                <TabsTrigger value="colors" className="gap-2"><LayoutPanelLeft className="h-4 w-4" /> Colors</TabsTrigger>
                <TabsTrigger value="modules" className="gap-2"><Box className="h-4 w-4" /> Modules</TabsTrigger>
                <TabsTrigger value="security" className="gap-2"><Shield className="h-4 w-4" /> Security</TabsTrigger>
                <TabsTrigger value="widgets" className="gap-2"><Clock className="h-4 w-4" /> Widgets</TabsTrigger>
                <TabsTrigger value="fonts" className="gap-2"><Type className="h-4 w-4" /> Fonts</TabsTrigger>
                <TabsTrigger value="presets" className="gap-2"><Palette className="h-4 w-4" /> Presets</TabsTrigger>
              </TabsList>

              <TabsContent value="security" className="mt-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Content Security & Protection</CardTitle>
                    <CardDescription>Configure anti-piracy and content protection measures</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <ModuleToggle 
                      label="Developer Tools Protection" 
                      flagKey="enable_devtools_protection" 
                      icon={Shield} 
                      description="Detect and warn when browser developer tools are opened (highly sensitive)"
                    />
                    <ModuleToggle 
                      label="Screenshot & Keyboard Protection" 
                      flagKey="enable_screenshot_protection" 
                      icon={AlertTriangle} 
                      description="Block keyboard shortcuts for screenshots, printing, and saving"
                    />
                    <ModuleToggle 
                      label="Tab Switch Blur" 
                      flagKey="enable_tab_blur_protection" 
                      icon={Layout} 
                      description="Hide content when student switches to another tab or application"
                    />
                    <ModuleToggle 
                      label="Right-Click Protection" 
                      flagKey="enable_right_click_protection" 
                      icon={Shield} 
                      description="Disable right-click context menu across the application"
                    />
                    
                    <div className="pt-4 border-t">
                      <div className="space-y-2">
                        <Label>Max Violations Before Action</Label>
                        <div className="flex gap-4 items-center">
                          <Input 
                            type="number" 
                            min="1" 
                            max="20"
                            value={flags['max_security_violations'] || '5'}
                            onChange={(e) => handleFlagChange('max_security_violations', e.target.value)}
                            className="w-24"
                          />
                          <p className="text-sm text-muted-foreground">Number of violations before warning becomes severe (default: 5)</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="modules" className="mt-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Feature Modules</CardTitle>
                    <CardDescription>Control visibility of core application features for students</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <ModuleToggle label="Calculator Module" flagKey="enable_calculator_module" icon={Calculator} description="Enable floating calculator widget in header" />
                    <ModuleToggle label="Government Jobs" flagKey="enable_govt_jobs_module" icon={Briefcase} description="Show government job notifications and updates" />
                    <ModuleToggle label="Current Affairs" flagKey="enable_current_affairs_module" icon={MessageCircle} description="Enable daily current affairs and news post module" />
                    <ModuleToggle label="Social Links" flagKey="enable_social_links_module" icon={Users} description="Show links to telegram, youtube, and other social channels" />
                    <ModuleToggle label="Live Classes" flagKey="enable_live_classes_module" icon={Video} description="Enable access to live classes and recorded sessions" />
                    <ModuleToggle label="Formula Hub" flagKey="enable_formula_hub_module" icon={GraduationCap} description="Access library of mathematical and physics formulas" />
                    <ModuleToggle label="Tests Module" flagKey="enable_tests_module" icon={FileQuestion} description="Enable mock test series and practice questions" />
                    <ModuleToggle label="Courses Module" flagKey="enable_courses_module" icon={GraduationCap} description="Show video courses and learning materials" />
                    <ModuleToggle label="Browse Content" flagKey="enable_browse_module" icon={BookOpen} description="Enable global search and content exploration" />
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="presets" className="mt-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Theme Presets</CardTitle>
                    <CardDescription>Select a pre-designed theme to instantly change the site personality</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {THEME_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          onClick={() => handleApplyPreset(preset)}
                          className={`relative p-4 rounded-xl border-2 transition-all hover:shadow-md text-left space-y-3 ${
                            localSettings.theme_preset === preset.id ? 'border-primary bg-primary/5 shadow-inner' : 'border-border bg-card'
                          }`}
                        >
                          <div className="flex justify-between items-center">
                            <p className="text-sm font-bold">{preset.name}</p>
                            {localSettings.theme_preset === preset.id && (
                              <div className="bg-primary rounded-full p-1"><Check className="h-3 w-3 text-primary-foreground" /></div>
                            )}
                          </div>
                          <div className="grid grid-cols-5 gap-1 h-10">
                            <div className="rounded-sm" style={{ backgroundColor: preset.colors.primary_color }} />
                            <div className="rounded-sm" style={{ backgroundColor: preset.colors.background_color }} title="Background" />
                            <div className="rounded-sm border" style={{ backgroundColor: preset.colors.header_color }} title="Header" />
                            <div className="rounded-sm" style={{ backgroundColor: preset.colors.sidebar_color }} title="Sidebar" />
                            <div className="rounded-sm" style={{ backgroundColor: preset.colors.text_color }} title="Text" />
                          </div>
                        </button>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="colors" className="mt-6 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Global Color Engine</CardTitle>
                    <CardDescription>Precisely control every major UI element's color</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      <ColorInput label="Header Color" field="header_color" />
                      <ColorInput label="Sidebar Color" field="sidebar_color" />
                      <ColorInput label="Main Background" field="background_color" />
                      <ColorInput label="Card Background" field="card_color" />
                      <ColorInput label="Primary Action" field="primary_color" />
                      <ColorInput label="Secondary Color" field="secondary_color" />
                      <ColorInput label="Button Background" field="button_color" />
                      <ColorInput label="Button Hover" field="hover_color" />
                      <ColorInput label="Global Text" field="text_color" />
                      <ColorInput label="Heading Color" field="heading_color" />
                      <ColorInput label="Border Color" field="border_color" />
                      <ColorInput label="Highlight/Accent" field="highlight_color" />
                      <ColorInput label="Icon Color" field="icon_color" />
                      <ColorInput label="Link Color" field="link_color" />
                      <ColorInput label="Notification" field="notification_color" />
                      <ColorInput label="Error/Danger" field="error_color" />
                      <ColorInput label="Success" field="success_color" />
                    </div>

                    <div className="pt-4 border-t space-y-4">
                      <h3 className="text-sm font-bold flex items-center gap-2"><Layout className="h-4 w-4" /> Layout Settings</h3>
                      <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50 border">
                        <div>
                          <Label className="text-base font-bold">Sidebar Position</Label>
                          <p className="text-xs text-muted-foreground">Move the main menu to the left or right side</p>
                        </div>
                        <Select 
                          value={localSettings.sidebar_position || 'left'} 
                          onValueChange={(v) => handleInputChange('sidebar_position', v)}
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="left">Left Side</SelectItem>
                            <SelectItem value="right">Right Side</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="widgets" className="mt-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Dashboard Widgets</CardTitle>
                    <CardDescription>Configure which widgets appear on the dashboard</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-4">
                      <div className="grid gap-4">
                        <div className="space-y-2">
                          <Label>Welcome Announcement</Label>
                          <Input 
                            value={localSettings.announcement_text || ''} 
                            onChange={(e) => handleInputChange('announcement_text', e.target.value)}
                            placeholder="Enter welcome message..."
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Motivational Message</Label>
                          <Input 
                            value={localSettings.motivational_message_text || ''} 
                            onChange={(e) => handleInputChange('motivational_message_text', e.target.value)}
                            placeholder="Daily motivation text..."
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Exam Alert Text</Label>
                          <Input 
                            value={localSettings.exam_alert_text || ''} 
                            onChange={(e) => handleInputChange('exam_alert_text', e.target.value)}
                            placeholder="Upcoming exam alert..."
                          />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="fonts" className="mt-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Typography Settings</CardTitle>
                    <CardDescription>Choose the font family and base size for the application</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid gap-6 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label>Font Family</Label>
                        <Select 
                          value={localSettings.font_family || 'Inter'} 
                          onValueChange={(v) => handleInputChange('font_family', v)}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {FONT_OPTIONS.map(font => (
                              <SelectItem key={font} value={font} style={{ fontFamily: font }}>
                                {font}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Base Font Size</Label>
                        <div className="pt-4 px-2">
                          <Slider 
                            value={[parseInt(localSettings.font_size || '16')]} 
                            min={12} 
                            max={24} 
                            step={1}
                            onValueChange={(v) => handleInputChange('font_size', `${v[0]}px`)}
                          />
                          <p className="text-xs text-muted-foreground mt-2 text-right">{localSettings.font_size || '16px'}</p>
                        </div>
                      </div>
                    </div>
                    <div className="p-4 rounded-lg border bg-muted/30">
                      <p className="text-sm font-medium mb-2">Preview Text</p>
                      <p style={{ fontFamily: localSettings.font_family, fontSize: localSettings.font_size }}>
                        The quick brown fox jumps over the lazy dog. 1234567890
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Preview Column - Sticky */}
          <div className="lg:col-span-4">
            <div className="sticky top-24 space-y-6">
              <Card className="border-2 border-primary/20 overflow-hidden">
                <CardHeader className="bg-muted/50 pb-4">
                  <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Live Preview</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="aspect-[9/16] relative bg-background p-4 flex flex-col gap-4" style={{
                    backgroundColor: localSettings.background_color,
                    color: localSettings.text_color,
                    fontFamily: localSettings.font_family
                  }}>
                    {/* Fake Header */}
                    <div className="h-12 w-full rounded-md flex items-center justify-between px-3 shadow-sm" style={{ backgroundColor: localSettings.header_color }}>
                      <div className="w-8 h-8 rounded-full bg-primary/20" style={{ backgroundColor: `${localSettings.primary_color}20` }} />
                      <div className="w-20 h-4 rounded bg-muted/50" />
                    </div>

                    {/* Fake Content */}
                    <div className="flex-1 flex gap-3">
                      {/* Fake Sidebar */}
                      <div className={`w-12 h-full rounded-md shadow-sm hidden sm:block ${localSettings.sidebar_position === 'right' ? 'order-last' : ''}`} style={{ backgroundColor: localSettings.sidebar_color }} />
                      
                      {/* Fake Main Area */}
                      <div className="flex-1 space-y-3">
                        <div className="h-24 w-full rounded-lg p-3 shadow-sm" style={{ backgroundColor: localSettings.card_color, borderColor: localSettings.border_color, borderWidth: '1px' }}>
                          <div className="h-4 w-1/2 rounded mb-2" style={{ backgroundColor: localSettings.heading_color }} />
                          <div className="h-2 w-3/4 rounded bg-muted/50 mb-4" />
                          <button className="h-8 px-4 rounded text-xs font-bold text-white w-full" style={{ backgroundColor: localSettings.button_color }}>
                            Action Button
                          </button>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div className="h-20 rounded-lg bg-card shadow-sm p-2" style={{ backgroundColor: localSettings.card_color }}>
                            <div className="h-8 w-8 rounded-full mb-2" style={{ backgroundColor: `${localSettings.secondary_color}40` }} />
                            <div className="h-2 w-10 rounded bg-muted/50" />
                          </div>
                          <div className="h-20 rounded-lg bg-card shadow-sm p-2" style={{ backgroundColor: localSettings.card_color }}>
                            <div className="h-8 w-8 rounded-full mb-2" style={{ backgroundColor: `${localSettings.success_color}40` }} />
                            <div className="h-2 w-10 rounded bg-muted/50" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
