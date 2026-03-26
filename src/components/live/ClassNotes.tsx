import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { getNote, saveNote } from '@/db/api';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Save, FileText, Loader2, CheckCircle, Info } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface ClassNotesProps {
  classId: string;
}

export function ClassNotes({ classId }: ClassNotesProps) {
  const { user } = useAuth();
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const loadNote = async () => {
      if (!user) return;
      setLoading(true);
      const savedContent = await getNote(classId, user.id);
      setContent(savedContent || '');
      setLoading(false);
    };
    loadNote();
  }, [classId, user]);

  const handleSave = async () => {
    if (!user || saving) return;

    setSaving(true);
    const success = await saveNote(classId, user.id, content);
    if (success) {
      toast({
        title: 'Notes Saved',
        description: 'Your class notes have been successfully saved.',
        duration: 2000,
      });
    } else {
      toast({
        title: 'Save Failed',
        description: 'Could not save your notes. Please try again.',
        variant: 'destructive',
      });
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <Card className="h-full flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </Card>
    );
  }

  return (
    <Card className="h-full flex flex-col shadow-lg border-primary/20">
      <CardHeader className="py-3 border-b bg-primary/5">
        <div className="flex justify-between items-center">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <FileText className="h-4 w-4 text-primary" />
            Class Notes
          </CardTitle>
          <Button 
            variant="default" 
            size="sm" 
            onClick={handleSave} 
            disabled={saving}
            className="h-8 text-xs gap-1"
          >
            {saving ? <Loader2 className="h-3 w-3 animate-spin" /> : <Save className="h-3 w-3" />}
            Save Notes
          </Button>
        </div>
        <CardDescription className="text-xs">Your private notes for this session</CardDescription>
      </CardHeader>
      
      <CardContent className="flex-grow p-0">
        <Textarea
          placeholder="Start writing your notes here... (e.g., Important formulas, key concepts)"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="h-full w-full min-h-[200px] border-none focus-visible:ring-0 resize-none p-4 text-sm bg-background font-handwritten text-lg leading-relaxed tracking-wide"
        />
      </CardContent>

      <div className="p-3 border-t bg-muted/30 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground font-medium">
          <Info className="h-3 w-3" />
          Handwritten-style font enabled
        </div>
        <div className="text-[10px] text-muted-foreground">
          {content.length} characters
        </div>
      </div>
    </Card>
  );
}
