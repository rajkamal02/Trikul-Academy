import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AdminLayout } from '@/components/layouts/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { Plus, Trash2, ArrowLeft, Upload, Image as ImageIcon } from 'lucide-react';
import { supabase } from '@/db/supabase';
import { VoiceInput } from '@/components/ui/voice-input';

interface Question {
  id: string;
  question_text_en: string;
  question_text_hi: string;
  question_image_url?: string;
  option_a_en: string;
  option_a_hi: string;
  option_b_en: string;
  option_b_hi: string;
  option_c_en: string;
  option_c_hi: string;
  option_d_en: string;
  option_d_hi: string;
  correct_answer: string;
  marks: number;
  display_order: number;
}

export default function QuestionsManagement() {
  const { testId } = useParams();
  const navigate = useNavigate();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [testTitle, setTestTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    question_text_en: '',
    question_text_hi: '',
    question_image_url: '',
    option_a_en: '',
    option_a_hi: '',
    option_b_en: '',
    option_b_hi: '',
    option_c_en: '',
    option_c_hi: '',
    option_d_en: '',
    option_d_hi: '',
    correct_answer: 'A',
    marks: 1,
  });

  useEffect(() => {
    if (testId) {
      loadTest();
      loadQuestions();
    }
  }, [testId]);

  const loadTest = async () => {
    if (!testId) return;
    
    const { data, error } = await supabase
      .from('tests')
      .select('title_en, title_hi')
      .eq('id', testId)
      .single();

    if (!error && data) {
      const testData = data as any;
      setTestTitle(`${testData.title_en} / ${testData.title_hi}`);
    }
  };

  const loadQuestions = async () => {
    if (!testId) return;
    
    setLoading(true);
    const { data, error } = await supabase
      .from('test_questions')
      .select('*')
      .eq('test_id', testId)
      .order('display_order');

    if (error) {
      console.error('Error loading questions:', error);
      toast({
        title: 'Error',
        description: 'Failed to load questions',
        variant: 'destructive',
      });
    } else {
      setQuestions(data || []);
    }
    setLoading(false);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size (max 1MB)
    if (file.size > 1024 * 1024) {
      toast({
        title: 'Error',
        description: 'Image size must be less than 1MB',
        variant: 'destructive',
      });
      return;
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: 'Error',
        description: 'Please upload an image file',
        variant: 'destructive',
      });
      return;
    }

    setUploading(true);

    // Create a unique filename
    const fileExt = file.name.split('.').pop();
    const fileName = `question_${Date.now()}.${fileExt}`;
    const filePath = `test-questions/${fileName}`;

    // Upload to Supabase storage
    const { error: uploadError } = await supabase.storage
      .from('content')
      .upload(filePath, file);

    if (uploadError) {
      console.error('Upload error:', uploadError);
      toast({
        title: 'Error',
        description: 'Failed to upload image',
        variant: 'destructive',
      });
      setUploading(false);
      return;
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('content')
      .getPublicUrl(filePath);

    setFormData({ ...formData, question_image_url: publicUrl });
    setUploading(false);
    toast({
      title: 'Success',
      description: 'Image uploaded successfully',
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!testId) {
      toast({
        title: 'Error',
        description: 'Test ID is missing',
        variant: 'destructive',
      });
      return;
    }

    if (!formData.question_text_en || !formData.question_text_hi) {
      toast({
        title: 'Validation Error',
        description: 'Please fill question text in both languages',
        variant: 'destructive',
      });
      return;
    }

    if (!formData.option_a_en || !formData.option_a_hi || 
        !formData.option_b_en || !formData.option_b_hi ||
        !formData.option_c_en || !formData.option_c_hi ||
        !formData.option_d_en || !formData.option_d_hi) {
      toast({
        title: 'Validation Error',
        description: 'Please fill all options in both languages',
        variant: 'destructive',
      });
      return;
    }

    const { error } = await supabase.from('test_questions').insert([{
      test_id: testId,
      ...formData,
      display_order: questions.length + 1,
    }] as any);

    if (error) {
      console.error('Error creating question:', error);
      toast({
        title: 'Error',
        description: 'Failed to create question',
        variant: 'destructive',
      });
    } else {
      toast({
        title: 'Success',
        description: 'Question added successfully',
      });
      setDialogOpen(false);
      resetForm();
      loadQuestions();
    }
  };

  const handleDelete = async (questionId: string) => {
    if (!confirm('Are you sure you want to delete this question?')) {
      return;
    }

    const { error } = await supabase
      .from('test_questions')
      .delete()
      .eq('id', questionId);

    if (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete question',
        variant: 'destructive',
      });
    } else {
      toast({
        title: 'Success',
        description: 'Question deleted successfully',
      });
      loadQuestions();
    }
  };

  const resetForm = () => {
    setFormData({
      question_text_en: '',
      question_text_hi: '',
      question_image_url: '',
      option_a_en: '',
      option_a_hi: '',
      option_b_en: '',
      option_b_hi: '',
      option_c_en: '',
      option_c_hi: '',
      option_d_en: '',
      option_d_hi: '',
      correct_answer: 'A',
      marks: 1,
    });
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Button variant="ghost" onClick={() => navigate('/admin/tests')} className="mb-2">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Tests
            </Button>
            <h1 className="text-3xl font-bold">Manage Questions</h1>
            <p className="text-muted-foreground">{testTitle}</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={resetForm}>
                <Plus className="h-4 w-4 mr-2" />
                Add Question
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add New Question</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Question Text */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Question (English) *</Label>
                    <div className="flex gap-2">
                      <Textarea
                        value={formData.question_text_en}
                        onChange={(e) => setFormData({ ...formData, question_text_en: e.target.value })}
                        placeholder="Enter question in English"
                        rows={3}
                        required
                      />
                      <VoiceInput
                        language="en-IN"
                        onTranscript={(text) => setFormData({ ...formData, question_text_en: formData.question_text_en + ' ' + text })}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Question (Hindi) *</Label>
                    <div className="flex gap-2">
                      <Textarea
                        value={formData.question_text_hi}
                        onChange={(e) => setFormData({ ...formData, question_text_hi: e.target.value })}
                        placeholder="Enter question in Hindi (optional)"
                        rows={3}
                        required
                      />
                      <VoiceInput
                        language="hi-IN"
                        onTranscript={(text) => setFormData({ ...formData, question_text_hi: formData.question_text_hi + ' ' + text })}
                      />
                    </div>
                  </div>
                </div>

                {/* Question Image */}
                <div className="space-y-2">
                  <Label>Question Image (Optional)</Label>
                  <div className="flex items-center gap-4">
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={uploading}
                    />
                    {formData.question_image_url && (
                      <div className="flex items-center gap-2">
                        <ImageIcon className="h-4 w-4 text-green-600" />
                        <span className="text-sm text-green-600">Image uploaded</span>
                      </div>
                    )}
                  </div>
                  {formData.question_image_url && (
                    <img src={formData.question_image_url} alt="Question" className="max-w-xs rounded border" />
                  )}
                </div>

                {/* Options */}
                <div className="space-y-4 pt-4 border-t">
                  <h3 className="font-semibold">Options</h3>
                  
                  {/* Option A */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Option A (English) *</Label>
                      <div className="flex gap-2">
                        <Input
                          value={formData.option_a_en}
                          onChange={(e) => setFormData({ ...formData, option_a_en: e.target.value })}
                          placeholder="Option A in English"
                          required
                        />
                        <VoiceInput
                          language="en-IN"
                          onTranscript={(text) => setFormData({ ...formData, option_a_en: text })}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Option A (Hindi) *</Label>
                      <div className="flex gap-2">
                        <Input
                          value={formData.option_a_hi}
                          onChange={(e) => setFormData({ ...formData, option_a_hi: e.target.value })}
                          placeholder="Option A in Hindi (optional)"
                          required
                        />
                        <VoiceInput
                          language="hi-IN"
                          onTranscript={(text) => setFormData({ ...formData, option_a_hi: text })}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Option B */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Option B (English) *</Label>
                      <div className="flex gap-2">
                        <Input
                          value={formData.option_b_en}
                          onChange={(e) => setFormData({ ...formData, option_b_en: e.target.value })}
                          placeholder="Option B in English"
                          required
                        />
                        <VoiceInput
                          language="en-IN"
                          onTranscript={(text) => setFormData({ ...formData, option_b_en: text })}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Option B (Hindi) *</Label>
                      <div className="flex gap-2">
                        <Input
                          value={formData.option_b_hi}
                          onChange={(e) => setFormData({ ...formData, option_b_hi: e.target.value })}
                          placeholder="Option B in Hindi (optional)"
                          required
                        />
                        <VoiceInput
                          language="hi-IN"
                          onTranscript={(text) => setFormData({ ...formData, option_b_hi: text })}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Option C */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Option C (English) *</Label>
                      <div className="flex gap-2">
                        <Input
                          value={formData.option_c_en}
                          onChange={(e) => setFormData({ ...formData, option_c_en: e.target.value })}
                          placeholder="Option C in English"
                          required
                        />
                        <VoiceInput
                          language="en-IN"
                          onTranscript={(text) => setFormData({ ...formData, option_c_en: text })}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Option C (Hindi) *</Label>
                      <div className="flex gap-2">
                        <Input
                          value={formData.option_c_hi}
                          onChange={(e) => setFormData({ ...formData, option_c_hi: e.target.value })}
                          placeholder="Option C in Hindi (optional)"
                          required
                        />
                        <VoiceInput
                          language="hi-IN"
                          onTranscript={(text) => setFormData({ ...formData, option_c_hi: text })}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Option D */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Option D (English) *</Label>
                      <div className="flex gap-2">
                        <Input
                          value={formData.option_d_en}
                          onChange={(e) => setFormData({ ...formData, option_d_en: e.target.value })}
                          placeholder="Option D in English"
                          required
                        />
                        <VoiceInput
                          language="en-IN"
                          onTranscript={(text) => setFormData({ ...formData, option_d_en: text })}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Option D (Hindi) *</Label>
                      <div className="flex gap-2">
                        <Input
                          value={formData.option_d_hi}
                          onChange={(e) => setFormData({ ...formData, option_d_hi: e.target.value })}
                          placeholder="Option D in Hindi (optional)"
                          required
                        />
                        <VoiceInput
                          language="hi-IN"
                          onTranscript={(text) => setFormData({ ...formData, option_d_hi: text })}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Correct Answer & Marks */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
                  <div className="space-y-2">
                    <Label>Correct Answer *</Label>
                    <select
                      value={formData.correct_answer}
                      onChange={(e) => setFormData({ ...formData, correct_answer: e.target.value })}
                      className="w-full p-2 border rounded-md"
                      required
                    >
                      <option value="A">A</option>
                      <option value="B">B</option>
                      <option value="C">C</option>
                      <option value="D">D</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label>Marks</Label>
                    <Input
                      type="number"
                      value={formData.marks}
                      onChange={(e) => setFormData({ ...formData, marks: parseInt(e.target.value) })}
                      min="1"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">Add Question</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Questions ({questions.length})</CardTitle>
            <CardDescription>Manage test questions</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p>Loading...</p>
            ) : questions.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No questions added yet. Add your first question!</p>
            ) : (
              <div className="space-y-4">
                {questions.map((question, index) => (
                  <Card key={question.id}>
                    <CardContent className="pt-6">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-start gap-2">
                            <span className="font-bold text-lg">Q{index + 1}.</span>
                            <div className="flex-1">
                              <p className="font-medium">{question.question_text_en}</p>
                              <p className="text-sm text-muted-foreground">{question.question_text_hi}</p>
                              {question.question_image_url && (
                                <img src={question.question_image_url} alt="Question" className="mt-2 max-w-xs rounded border" />
                              )}
                              <div className="mt-4 space-y-2">
                                <div className={`p-2 rounded ${question.correct_answer === 'A' ? 'bg-green-100 dark:bg-green-900' : 'bg-muted'}`}>
                                  <span className="font-semibold">A)</span> {question.option_a_en} / {question.option_a_hi}
                                </div>
                                <div className={`p-2 rounded ${question.correct_answer === 'B' ? 'bg-green-100 dark:bg-green-900' : 'bg-muted'}`}>
                                  <span className="font-semibold">B)</span> {question.option_b_en} / {question.option_b_hi}
                                </div>
                                <div className={`p-2 rounded ${question.correct_answer === 'C' ? 'bg-green-100 dark:bg-green-900' : 'bg-muted'}`}>
                                  <span className="font-semibold">C)</span> {question.option_c_en} / {question.option_c_hi}
                                </div>
                                <div className={`p-2 rounded ${question.correct_answer === 'D' ? 'bg-green-100 dark:bg-green-900' : 'bg-muted'}`}>
                                  <span className="font-semibold">D)</span> {question.option_d_en} / {question.option_d_hi}
                                </div>
                              </div>
                              <p className="mt-2 text-sm text-muted-foreground">Marks: {question.marks}</p>
                            </div>
                          </div>
                        </div>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDelete(question.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
