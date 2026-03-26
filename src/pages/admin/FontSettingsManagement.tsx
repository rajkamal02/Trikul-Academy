import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, Eye, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { getWebsiteDesignSettings, updateWebsiteDesignSettings } from '@/db/api';
import type { WebsiteDesignSettings } from '@/types/types';

const GOOGLE_FONTS = [
  'Inter',
  'Roboto',
  'Open Sans',
  'Lato',
  'Montserrat',
  'Poppins',
  'Raleway',
  'Ubuntu',
  'Nunito',
  'Playfair Display',
  'Merriweather',
  'PT Sans',
  'Noto Sans',
  'Source Sans Pro',
  'Oswald',
];

const FONT_SIZES = [
  { value: 'small', label: 'Small', size: '14px' },
  { value: 'medium', label: 'Medium', size: '16px' },
  { value: 'large', label: 'Large', size: '18px' },
  { value: 'extra-large', label: 'Extra Large', size: '20px' },
];

const FONT_WEIGHTS = [
  { value: 'normal', label: 'Normal' },
  { value: 'medium', label: 'Medium' },
  { value: 'semibold', label: 'Semi Bold' },
  { value: 'bold', label: 'Bold' },
];

const FONT_STYLES = [
  { value: 'normal', label: 'Normal' },
  { value: 'italic', label: 'Italic' },
];

export default function FontSettingsManagement() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [settings, setSettings] = useState<WebsiteDesignSettings>({
    id: '',
    font_family: 'Inter',
    font_size: 'medium',
    font_color: '#000000',
    font_weight: 'normal',
    font_style: 'normal',
    greeting_message: 'Welcome to TRIKOL ACADEMY',
    primary_color: '#3b82f6',
    secondary_color: '#1e40af',
    background_color: '#ffffff',
    card_color: '#ffffff',
    button_color: '#3b82f6',
    text_color: '#000000',
    hover_color: '#2563eb',
    border_radius: '0.5rem',
    brand_name: 'TRIKOL ACADEMY',
    dashboard_display_type: 'current_affairs',
    theme_preset: 'ocean',
    theme_mode: 'light',
    header_color: '#ffffff',
    sidebar_color: '#ffffff',
    heading_color: '#000000',
    border_color: '#e5e7eb',
    highlight_color: '#3b82f6',
    icon_color: '#6b7280',
    link_color: '#3b82f6',
    notification_color: '#3b82f6',
    error_color: '#ef4444',
    success_color: '#22c55e',
    sidebar_position: 'left',
    date_box_style: { bgColor: '#f3f4f6', fontSize: '12px', borderRadius: '4px', size: '40px' },
    time_box_style: { bgColor: '#f3f4f6', fontSize: '12px', borderRadius: '4px', size: '40px' },
    day_box_style: { bgColor: '#f3f4f6', fontSize: '12px', borderRadius: '4px', size: '40px' },
    created_at: '',
    updated_at: '',
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const data = await getWebsiteDesignSettings();
      if (data) {
        setSettings(data);
      }
    } catch (error) {
      console.error('Error loading settings:', error);
      toast.error('Failed to load font settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      await updateWebsiteDesignSettings(settings);
      toast.success('Font settings saved successfully! Refresh the page to see changes.');
    } catch (error) {
      console.error('Error saving settings:', error);
      toast.error('Failed to save font settings');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setSettings({
      ...settings,
      font_family: 'Inter',
      font_size: 'medium',
      font_color: '#000000',
      font_weight: 'normal',
      font_style: 'normal',
    });
    toast.info('Settings reset to default');
  };

  const getPreviewStyle = () => {
    const fontSize = FONT_SIZES.find((s) => s.value === settings.font_size)?.size || '16px';
    const fontWeight =
      settings.font_weight === 'normal'
        ? '400'
        : settings.font_weight === 'medium'
          ? '500'
          : settings.font_weight === 'semibold'
            ? '600'
            : '700';

    return {
      fontFamily: settings.font_family,
      fontSize,
      color: settings.font_color,
      fontWeight,
      fontStyle: settings.font_style,
    };
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="mt-2 text-muted-foreground">Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 xl:p-6">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => navigate('/admin')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl xl:text-3xl font-bold">Website Design & Font Settings</h1>
            <p className="text-sm text-muted-foreground">
              Customize global font and design settings for the entire website
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleReset}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Reset
          </Button>
          <Button variant="outline" onClick={() => setShowPreview(!showPreview)}>
            <Eye className="mr-2 h-4 w-4" />
            {showPreview ? 'Hide' : 'Show'} Preview
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            <Save className="mr-2 h-4 w-4" />
            {saving ? 'Saving...' : 'Save Settings'}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Font Settings</CardTitle>
              <CardDescription>Configure global font properties</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="font-family">Font Family</Label>
                <Select
                  value={settings.font_family}
                  onValueChange={(value) => setSettings({ ...settings, font_family: value })}
                >
                  <SelectTrigger id="font-family">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {GOOGLE_FONTS.map((font) => (
                      <SelectItem key={font} value={font}>
                        <span style={{ fontFamily: font }}>{font}</span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="font-size">Font Size</Label>
                <Select
                  value={settings.font_size}
                  onValueChange={(value) => setSettings({ ...settings, font_size: value })}
                >
                  <SelectTrigger id="font-size">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {FONT_SIZES.map((size) => (
                      <SelectItem key={size.value} value={size.value}>
                        {size.label} ({size.size})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="font-color">Font Color</Label>
                <div className="flex gap-2">
                  <Input
                    id="font-color"
                    type="color"
                    value={settings.font_color}
                    onChange={(e) => setSettings({ ...settings, font_color: e.target.value })}
                    className="h-10 w-20"
                  />
                  <Input
                    type="text"
                    value={settings.font_color}
                    onChange={(e) => setSettings({ ...settings, font_color: e.target.value })}
                    placeholder="#000000"
                    className="flex-1"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="font-weight">Font Weight</Label>
                <Select
                  value={settings.font_weight}
                  onValueChange={(value) => setSettings({ ...settings, font_weight: value })}
                >
                  <SelectTrigger id="font-weight">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {FONT_WEIGHTS.map((weight) => (
                      <SelectItem key={weight.value} value={weight.value}>
                        {weight.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="font-style">Font Style</Label>
                <Select
                  value={settings.font_style}
                  onValueChange={(value) => setSettings({ ...settings, font_style: value })}
                >
                  <SelectTrigger id="font-style">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {FONT_STYLES.map((style) => (
                      <SelectItem key={style.value} value={style.value}>
                        {style.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Greeting Message</CardTitle>
              <CardDescription>Customize the welcome message shown on dashboard</CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                value={settings.greeting_message}
                onChange={(e) => setSettings({ ...settings, greeting_message: e.target.value })}
                placeholder="Enter greeting message..."
                rows={3}
              />
            </CardContent>
          </Card>
        </div>

        {showPreview && (
          <Card>
            <CardHeader>
              <CardTitle>Live Preview</CardTitle>
              <CardDescription>See how your font settings will look</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-lg border bg-background p-6" style={getPreviewStyle()}>
                <h2 className="mb-2 text-2xl font-bold">Sample Heading</h2>
                <p className="mb-4">
                  This is a sample paragraph to preview your font settings. The quick brown fox jumps over
                  the lazy dog. 0123456789
                </p>
                <p className="text-sm text-muted-foreground">
                  Small text: Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                </p>
              </div>

              <div className="rounded-lg border bg-muted p-4" style={getPreviewStyle()}>
                <p className="font-semibold">{settings.greeting_message}</p>
              </div>

              <div className="space-y-2 text-sm">
                <p>
                  <strong>Font Family:</strong> {settings.font_family}
                </p>
                <p>
                  <strong>Font Size:</strong> {settings.font_size}
                </p>
                <p>
                  <strong>Font Color:</strong> {settings.font_color}
                </p>
                <p>
                  <strong>Font Weight:</strong> {settings.font_weight}
                </p>
                <p>
                  <strong>Font Style:</strong> {settings.font_style}
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
