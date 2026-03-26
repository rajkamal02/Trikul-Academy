import { useState, useEffect } from 'react';
import { StudentLayout } from '@/components/layouts/StudentLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { submitDoubt, getAllSubjects } from '@/db/api';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { VoiceInput } from '@/components/ui/voice-input';
import type { Subject } from '@/types/types';
import { MessageCircleQuestion, Send } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function AskDoubtPage() {
  const { user } = useAuth();
  const { language, t: translate } = useLanguage();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [studentName, setStudentName] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [doubtText, setDoubtText] = useState('');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadSubjects();
    // Get student name from user profile or session
    if (user) {
      // For logged in users, use their username
      const username = user.email?.split('@')[0] || 'Student';
      setStudentName(username);
    } else {
      // For non-logged in users, get from session storage
      const sessionName = sessionStorage.getItem('student_name') || '';
      setStudentName(sessionName);
    }
  }, [user]);

  const loadSubjects = async () => {
    const data = await getAllSubjects();
    setSubjects(data.filter(s => s.is_enabled));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!studentName.trim()) {
      toast({
        title: 'Error',
        description: 'Please enter your name',
        variant: 'destructive',
      });
      return;
    }

    if (!doubtText.trim()) {
      toast({
        title: 'Error',
        description: 'Please write your question',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    const sessionId = sessionStorage.getItem('session_id') || `session_${Date.now()}`;
    sessionStorage.setItem('session_id', sessionId);
    sessionStorage.setItem('student_name', studentName);

    const success = await submitDoubt({
      student_name: studentName,
      student_session_id: sessionId,
      subject: selectedSubject || undefined,
      doubt_text: doubtText,
    });

    if (success) {
      toast({
        title: 'Success!',
        description: 'Your question has been submitted. Admin will respond soon.',
      });
      setDoubtText('');
      setSelectedSubject('');
    } else {
      toast({
        title: 'Error',
        description: 'Failed to submit question. Please try again.',
        variant: 'destructive',
      });
    }
    setLoading(false);
  };

  return (
    <StudentLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <MessageCircleQuestion className="h-8 w-8 text-primary" />
            Ask Your Doubt
          </h1>
          <p className="text-muted-foreground">
            Ask any question or problem here. Admin will respond soon.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>New Question</CardTitle>
            <CardDescription>
              Write your question in detail so we can help you better
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="student-name">Your Name *</Label>
                <Input
                  id="student-name"
                  type="text"
                  placeholder="Enter your name"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="subject">Subject - Optional</Label>
                <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select subject (if applicable)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {subjects.map((subject) => (
                      <SelectItem key={subject.id} value={subject.title}>
                        {subject.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="doubt-text">Your Question *</Label>
                <div className="relative">
                  <Textarea
                    id="doubt-text"
                    placeholder="Write your question in detail..."
                    value={doubtText}
                    onChange={(e) => setDoubtText(e.target.value)}
                    rows={6}
                    required
                    className="pr-12"
                  />
                  <div className="absolute right-2 bottom-2">
                    <VoiceInput 
                      onTranscript={(text) => setDoubtText(prev => prev + ' ' + text)} 
                      language={language === 'hi' ? 'hi-IN' : 'en-IN'} 
                    />
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">
                  The more detail you provide, the better answer you will get
                </p>
              </div>

              <Button type="submit" disabled={loading} className="w-full">
                {loading ? (
                  'Submitting...'
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" />
                    Submit Question
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="bg-info/10 border-info">
          <CardHeader>
            <CardTitle className="text-sm">📌 Note</CardTitle>
          </CardHeader>
          <CardContent className="text-sm space-y-2">
            <p>• Admin will answer your questions as soon as possible</p>
            <p>• Write questions clearly and in detail</p>
            <p>• Mention if it is related to a specific topic</p>
            <p>• You can ask multiple questions</p>
          </CardContent>
        </Card>
      </div>
    </StudentLayout>
  );
}
