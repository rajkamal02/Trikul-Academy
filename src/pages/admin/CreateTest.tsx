import React, { useEffect, useState } from 'react';
import { AdminLayout } from '@/components/layouts/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { Plus, Trash2, Save, Edit2, ArrowLeft, Users } from 'lucide-react';
import { supabase } from '@/db/supabase';
import { VoiceInput } from '@/components/ui/voice-input';
import { assignTestToStudents, getAllProfiles } from '@/db/api';
import { useNavigate } from 'react-router-dom';
import type { Profile } from '@/types/types';
import { HindiInput } from '@/components/ui/hindi-input';


interface Topic {
  id: string;
  title: string;
  chapters?: {
    title: string;
    subjects?: {
      title: string;
    };
  };
}

interface Question {
  id?: string;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: 'A' | 'B' | 'C' | 'D' | '';
  explanation: string;
  display_order: number;
}

export default function CreateTest() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [students, setStudents] = useState<Profile[]>([]);
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  // Language selection
  const [selectedLanguage, setSelectedLanguage] = useState<'en' | 'hi' | 'hinglish'>('en');

  // Test basic info
  const [topicId, setTopicId] = useState('');
  const [testTitle, setTestTitle] = useState('');
  const [duration, setDuration] = useState(30);

  // Current question being edited
  const [currentQuestion, setCurrentQuestion] = useState<Question>({
    question_text: '',
    option_a: '',
    option_b: '',
    option_c: '',
    option_d: '',
    correct_answer: '',
    explanation: '',
    display_order: 0,
  });

  // List of all questions
  const [questions, setQuestions] = useState<Question[]>([]);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  useEffect(() => {
    loadTopics();
    loadStudents();
  }, []);

  const loadTopics = async () => {
    const { data, error } = await supabase
      .from('topics')
      .select(`
        id,
        title,
        chapters (
          title,
          subjects (
            title
          )
        )
      `)
      .order('title');

    if (error) {
      console.error('Error loading topics:', error);
    } else {
      setTopics(data || []);
    }
  };

  const loadStudents = async () => {
    const profiles = await getAllProfiles();
    const studentProfiles = profiles.filter(p => p.role === 'student');
    setStudents(studentProfiles);
  };

  const toggleStudentSelection = (studentId: string) => {
    setSelectedStudents(prev => 
      prev.includes(studentId) 
        ? prev.filter(id => id !== studentId)
        : [...prev, studentId]
    );
  };

  const toggleSelectAllStudents = () => {
    if (selectedStudents.length === students.length) {
      setSelectedStudents([]);
    } else {
      setSelectedStudents(students.map(s => s.id));
    }
  };

  const resetCurrentQuestion = () => {
    setCurrentQuestion({
      question_text: '',
      option_a: '',
      option_b: '',
      option_c: '',
      option_d: '',
      correct_answer: '',
      explanation: '',
      display_order: questions.length,
    });
    setEditingIndex(null);
  };

  const handleAddQuestion = () => {
    // Validation
    if (!currentQuestion.question_text) {
      toast({
        title: 'Error',
        description: 'Please enter question text',
        variant: 'destructive',
      });
      return;
    }

    if (!currentQuestion.option_a || !currentQuestion.option_b ||
        !currentQuestion.option_c || !currentQuestion.option_d) {
      toast({
        title: 'Error',
        description: 'Please enter all options',
        variant: 'destructive',
      });
      return;
    }

    if (!currentQuestion.correct_answer) {
      toast({
        title: 'Error',
        description: 'Please select the correct answer',
        variant: 'destructive',
      });
      return;
    }

    if (editingIndex !== null) {
      // Update existing question
      const updatedQuestions = [...questions];
      updatedQuestions[editingIndex] = { ...currentQuestion, display_order: editingIndex };
      setQuestions(updatedQuestions);
      toast({
        title: 'Success',
        description: 'Question updated successfully',
      });
    } else {
      // Add new question
      setQuestions([...questions, { ...currentQuestion, display_order: questions.length }]);
      toast({
        title: 'Success',
        description: 'Question added successfully',
      });
    }

    resetCurrentQuestion();
  };

  const handleEditQuestion = (index: number) => {
    setCurrentQuestion(questions[index]);
    setEditingIndex(index);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteQuestion = (index: number) => {
    if (confirm('Are you sure you want to delete this question?')) {
      const updatedQuestions = questions.filter((_, i) => i !== index);
      // Update display_order
      updatedQuestions.forEach((q, i) => {
        q.display_order = i;
      });
      setQuestions(updatedQuestions);
      toast({
        title: 'Success',
        description: 'Question deleted successfully',
      });
    }
  };

  const handleSaveTest = async () => {
    // Validation
    if (!topicId) {
      toast({
        title: 'Error',
        description: 'Please select a topic',
        variant: 'destructive',
      });
      return;
    }

    if (!testTitle) {
      toast({
        title: 'Error',
        description: 'Please enter test name',
        variant: 'destructive',
      });
      return;
    }

    if (questions.length === 0) {
      toast({
        title: 'Error',
        description: 'Please add at least one question',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);

    try {
      // Create test - save to the selected language column
      const testData: any = {
        topic_id: topicId,
        title: testTitle, // Required field - use the test title
        duration_minutes: duration,
        passing_score: 40,
        is_enabled: true,
        show_rankings: true, // Enable rankings by default
      };

      // Set title based on selected language
      if (selectedLanguage === 'hi') {
        testData.title_hi = testTitle;
        testData.title_en = testTitle; // Copy to English for compatibility
        testData.title_hinglish = testTitle; // Copy to Hinglish for compatibility
      } else if (selectedLanguage === 'hinglish') {
        testData.title_hinglish = testTitle;
        testData.title_hi = testTitle; // Copy to Hindi for compatibility
        testData.title_en = testTitle; // Copy to English for compatibility
      } else {
        testData.title_en = testTitle;
        testData.title_hi = testTitle; // Copy to Hindi for compatibility
        testData.title_hinglish = testTitle; // Copy to Hinglish for compatibility
      }

      const { data: createdTest, error: testError } = await supabase
        .from('tests')
        .insert(testData as any)
        .select()
        .single();

      if (testError) {
        console.error('Test creation error:', testError);
        throw testError;
      }

      // Insert all questions
      const questionsToInsert = questions.map((q) => {
        const questionData: any = {
          test_id: (createdTest as any).id,
          // Required base columns
          question_text: q.question_text,
          option_a: q.option_a,
          option_b: q.option_b,
          option_c: q.option_c,
          option_d: q.option_d,
          correct_answer: q.correct_answer,
          marks: 1,
          display_order: q.display_order,
        };

        // Set question and options based on selected language
        if (selectedLanguage === 'hi') {
          questionData.question_text_hi = q.question_text;
          questionData.question_text_en = q.question_text; // Copy for compatibility
          questionData.question_text_hinglish = q.question_text; // Copy for compatibility
          questionData.option_a_hi = q.option_a;
          questionData.option_a_en = q.option_a;
          questionData.option_a_hinglish = q.option_a;
          questionData.option_b_hi = q.option_b;
          questionData.option_b_en = q.option_b;
          questionData.option_b_hinglish = q.option_b;
          questionData.option_c_hi = q.option_c;
          questionData.option_c_en = q.option_c;
          questionData.option_c_hinglish = q.option_c;
          questionData.option_d_hi = q.option_d;
          questionData.option_d_en = q.option_d;
          questionData.option_d_hinglish = q.option_d;
          questionData.explanation_hi = q.explanation || null;
          questionData.explanation_en = q.explanation || null;
          questionData.explanation_hinglish = q.explanation || null;
        } else if (selectedLanguage === 'hinglish') {
          questionData.question_text_hinglish = q.question_text;
          questionData.question_text_hi = q.question_text; // Copy for compatibility
          questionData.question_text_en = q.question_text; // Copy for compatibility
          questionData.option_a_hinglish = q.option_a;
          questionData.option_a_hi = q.option_a;
          questionData.option_a_en = q.option_a;
          questionData.option_b_hinglish = q.option_b;
          questionData.option_b_hi = q.option_b;
          questionData.option_b_en = q.option_b;
          questionData.option_c_hinglish = q.option_c;
          questionData.option_c_hi = q.option_c;
          questionData.option_c_en = q.option_c;
          questionData.option_d_hinglish = q.option_d;
          questionData.option_d_hi = q.option_d;
          questionData.option_d_en = q.option_d;
          questionData.explanation_hinglish = q.explanation || null;
          questionData.explanation_hi = q.explanation || null;
          questionData.explanation_en = q.explanation || null;
        } else {
          questionData.question_text_en = q.question_text;
          questionData.question_text_hi = q.question_text; // Copy for compatibility
          questionData.question_text_hinglish = q.question_text; // Copy for compatibility
          questionData.option_a_en = q.option_a;
          questionData.option_a_hi = q.option_a;
          questionData.option_a_hinglish = q.option_a;
          questionData.option_b_en = q.option_b;
          questionData.option_b_hi = q.option_b;
          questionData.option_b_hinglish = q.option_b;
          questionData.option_c_en = q.option_c;
          questionData.option_c_hi = q.option_c;
          questionData.option_c_hinglish = q.option_c;
          questionData.option_d_en = q.option_d;
          questionData.option_d_hi = q.option_d;
          questionData.option_d_hinglish = q.option_d;
          questionData.explanation_en = q.explanation || null;
          questionData.explanation_hi = q.explanation || null;
          questionData.explanation_hinglish = q.explanation || null;
        }

        return questionData;
      });

      const { error: questionsError } = await supabase
        .from('test_questions')
        .insert(questionsToInsert as any);

      if (questionsError) {
        console.error('Questions insert error:', questionsError);
        throw questionsError;
      }

      // Assign test to selected students
      if (selectedStudents.length > 0) {
        const assignSuccess = await assignTestToStudents((createdTest as any).id, selectedStudents);
        if (!assignSuccess) {
          console.warn('Failed to assign test to some students');
        }
      }

      toast({
        title: 'Success',
        description: `Test created successfully with ${questions.length} questions and assigned to ${selectedStudents.length} students`,
      });

      navigate('/admin/tests');
    } catch (error: any) {
      console.error('Error creating test:', error);
      
      // Show more specific error message
      let errorMessage = 'Failed to create test';
      if (error?.message) {
        errorMessage = error.message;
      } else if (error?.details) {
        errorMessage = error.details;
      }
      
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Button variant="outline" size="icon" onClick={() => navigate(-1)} className="shrink-0">
            <ArrowLeft className="h-4 w-4" />
          </Button>

          <div>
            <h1 className="text-3xl font-bold">Create New Test</h1>
            <p className="text-muted-foreground">Simple MCQ test creation</p>
          </div>
        </div>

        {/* STEP 1: Basic Test Info */}
        <Card>
          <CardHeader>
            <CardTitle>Step 1: Basic Test Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Language Selection */}
            <div className="space-y-2">
              <Label>Select Test Language *</Label>
              <RadioGroup
                value={selectedLanguage}
                onValueChange={(value) => setSelectedLanguage(value as 'en' | 'hi' | 'hinglish')}
              >
                <div className="flex gap-6">
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="hi" id="lang-hi" />
                    <Label htmlFor="lang-hi" className="cursor-pointer font-semibold">
                      Hindi
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="hinglish" id="lang-hinglish" />
                    <Label htmlFor="lang-hinglish" className="cursor-pointer font-semibold">
                      Hinglish
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="en" id="lang-en" />
                    <Label htmlFor="lang-en" className="cursor-pointer font-semibold">
                      English
                    </Label>
                  </div>
                </div>
              </RadioGroup>
              <p className="text-xs text-muted-foreground">
                {selectedLanguage === 'hi' 
                  ? 'You are creating test in Hindi' 
                  : selectedLanguage === 'hinglish'
                  ? 'You are creating test in Hinglish'
                  : 'You are creating test in English'}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Select Topic *</Label>
                <Select value={topicId} onValueChange={setTopicId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a topic" />
                  </SelectTrigger>
                  <SelectContent>
                    {topics.map((topic) => (
                      <SelectItem key={topic.id} value={topic.id}>
                        {topic.title}
                        {topic.chapters?.subjects?.title && ` (${topic.chapters.subjects.title})`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Duration (minutes) *</Label>
                <Input
                  type="number"
                  min="1"
                  value={duration}
                  onChange={(e) => setDuration(parseInt(e.target.value) || 30)}
                />
              </div>
            </div>

            {/* Single Language Test Name */}
            <div className="space-y-2">
              <Label>
                {selectedLanguage === 'hi' ? 'Test Name (Typing enabled) *' : 'Test Name *'}
              </Label>
              <div className="flex gap-2">
                {selectedLanguage === 'hi' ? (
                  <HindiInput
                    value={testTitle}
                    onChange={(val) => setTestTitle(val)}
                    placeholder="Enter test name in Hindi"
                    className="flex-1"
                  />
                ) : (
                  <Input
                    value={testTitle}
                    onChange={(e) => setTestTitle(e.target.value)}
                    placeholder={selectedLanguage === 'hinglish' ? 'Enter test name in Hinglish' : 'Enter test name'}
                  />
                )}
                <VoiceInput
                  language={selectedLanguage === 'hi' ? 'hi-IN' : 'en-IN'}
                  onTranscript={(text) => setTestTitle((testTitle + ' ' + text).trim())}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* STUDENT ASSIGNMENT */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Assign to Students
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>Select students who can take this test</Label>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="select-all"
                  checked={selectedStudents.length === students.length && students.length > 0}
                  onCheckedChange={toggleSelectAllStudents}
                />
                <Label htmlFor="select-all" className="cursor-pointer">
                  Select All ({students.length} students)
                </Label>
              </div>
            </div>
            
            {students.length === 0 ? (
              <p className="text-sm text-muted-foreground">No students found. Please add students first.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-60 overflow-y-auto border rounded-lg p-4">
                {students.map((student) => (
                  <div key={student.id} className="flex items-center gap-2">
                    <Checkbox
                      id={student.id}
                      checked={selectedStudents.includes(student.id)}
                      onCheckedChange={() => toggleStudentSelection(student.id)}
                    />
                    <Label htmlFor={student.id} className="cursor-pointer flex-1">
                      {student.username}
                    </Label>
                  </div>
                ))}
              </div>
            )}
            
            <p className="text-sm text-muted-foreground">
              {selectedStudents.length} student(s) selected
            </p>
          </CardContent>
        </Card>

        {/* STEP 2: MCQ Question Creation */}
        <Card>
          <CardHeader>
            <CardTitle>
              {editingIndex !== null ? `Step 2: Edit Question ${editingIndex + 1}` : 'Step 2: Add Question'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Question Text */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>
                  {selectedLanguage === 'hi' ? 'Question (Hindi) *' : 'Question *'}
                </Label>
                <div className="flex gap-2">
                  {selectedLanguage === 'hi' ? (
                    <HindiInput
                      type="textarea"
                      value={currentQuestion.question_text}
                      onChange={(val) => setCurrentQuestion({ ...currentQuestion, question_text: val })}
                      placeholder="Enter question in Hindi"
                      className="flex-1"
                    />
                  ) : (
                    <Textarea
                      value={currentQuestion.question_text}
                      onChange={(e) => setCurrentQuestion({ ...currentQuestion, question_text: e.target.value })}
                      placeholder={selectedLanguage === 'hinglish' ? 'Enter question in Hinglish' : 'Enter question'}
                      rows={3}
                    />
                  )}
                  <VoiceInput
                    language={selectedLanguage === 'hi' ? 'hi-IN' : 'en-IN'}
                    onTranscript={(text) => setCurrentQuestion({
                      ...currentQuestion,
                      question_text: (currentQuestion.question_text + ' ' + text).trim()
                    })}
                  />
                </div>
              </div>
            </div>

            {/* Options A, B, C, D */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">
                Options
              </h3>

              {/* Option A */}
              <div className="p-4 border rounded-lg space-y-2">
                <Label>{selectedLanguage === 'hi' ? 'Option A (Typing enabled) *' : 'Option A *'}</Label>
                <div className="flex gap-2">
                  {selectedLanguage === 'hi' ? (
                    <HindiInput
                      value={currentQuestion.option_a}
                      onChange={(val) => setCurrentQuestion({ ...currentQuestion, option_a: val })}
                      placeholder="Enter option A in Hindi"
                      className="flex-1"
                    />
                  ) : (
                    <Input
                      value={currentQuestion.option_a}
                      onChange={(e) => setCurrentQuestion({ ...currentQuestion, option_a: e.target.value })}
                      placeholder={selectedLanguage === 'hinglish' ? 'Enter option A in Hinglish' : 'Enter option A'}
                    />
                  )}
                  <VoiceInput
                    language={selectedLanguage === 'hi' ? 'hi-IN' : 'en-IN'}
                    onTranscript={(text) => setCurrentQuestion({
                      ...currentQuestion,
                      option_a: (currentQuestion.option_a + ' ' + text).trim()
                    })}
                  />
                </div>
              </div>

              {/* Option B */}
              <div className="p-4 border rounded-lg space-y-2">
                <Label>{selectedLanguage === 'hi' ? 'Option B (Typing enabled) *' : 'Option B *'}</Label>
                <div className="flex gap-2">
                  {selectedLanguage === 'hi' ? (
                    <HindiInput
                      value={currentQuestion.option_b}
                      onChange={(val) => setCurrentQuestion({ ...currentQuestion, option_b: val })}
                      placeholder="Enter option B in Hindi"
                      className="flex-1"
                    />
                  ) : (
                    <Input
                      value={currentQuestion.option_b}
                      onChange={(e) => setCurrentQuestion({ ...currentQuestion, option_b: e.target.value })}
                      placeholder={selectedLanguage === 'hinglish' ? 'Enter option B in Hinglish' : 'Enter option B'}
                    />
                  )}
                  <VoiceInput
                    language={selectedLanguage === 'hi' ? 'hi-IN' : 'en-IN'}
                    onTranscript={(text) => setCurrentQuestion({
                      ...currentQuestion,
                      option_b: (currentQuestion.option_b + ' ' + text).trim()
                    })}
                  />
                </div>
              </div>

              {/* Option C */}
              <div className="p-4 border rounded-lg space-y-2">
                <Label>{selectedLanguage === 'hi' ? 'Option C (Typing enabled) *' : 'Option C *'}</Label>
                <div className="flex gap-2">
                  {selectedLanguage === 'hi' ? (
                    <HindiInput
                      value={currentQuestion.option_c}
                      onChange={(val) => setCurrentQuestion({ ...currentQuestion, option_c: val })}
                      placeholder="Enter option C in Hindi"
                      className="flex-1"
                    />
                  ) : (
                    <Input
                      value={currentQuestion.option_c}
                      onChange={(e) => setCurrentQuestion({ ...currentQuestion, option_c: e.target.value })}
                      placeholder={selectedLanguage === 'hinglish' ? 'Enter option C in Hinglish' : 'Enter option C'}
                    />
                  )}
                  <VoiceInput
                    language={selectedLanguage === 'hi' ? 'hi-IN' : 'en-IN'}
                    onTranscript={(text) => setCurrentQuestion({
                      ...currentQuestion,
                      option_c: (currentQuestion.option_c + ' ' + text).trim()
                    })}
                  />
                </div>
              </div>

              {/* Option D */}
              <div className="p-4 border rounded-lg space-y-2">
                <Label>{selectedLanguage === 'hi' ? 'Option D (Typing enabled) *' : 'Option D *'}</Label>
                <div className="flex gap-2">
                  {selectedLanguage === 'hi' ? (
                    <HindiInput
                      value={currentQuestion.option_d}
                      onChange={(val) => setCurrentQuestion({ ...currentQuestion, option_d: val })}
                      placeholder="Enter option D in Hindi"
                      className="flex-1"
                    />
                  ) : (
                    <Input
                      value={currentQuestion.option_d}
                      onChange={(e) => setCurrentQuestion({ ...currentQuestion, option_d: e.target.value })}
                      placeholder={selectedLanguage === 'hinglish' ? 'Enter option D in Hinglish' : 'Enter option D'}
                    />
                  )}
                  <VoiceInput
                    language={selectedLanguage === 'hi' ? 'hi-IN' : 'en-IN'}
                    onTranscript={(text) => setCurrentQuestion({
                      ...currentQuestion,
                      option_d: (currentQuestion.option_d + ' ' + text).trim()
                    })}
                  />
                </div>
              </div>
            </div>

            {/* Correct Answer Selection */}
            <div className="space-y-2">
              <Label>Select Correct Answer *</Label>
              <RadioGroup
                value={currentQuestion.correct_answer}
                onValueChange={(value) => setCurrentQuestion({ ...currentQuestion, correct_answer: value as 'A' | 'B' | 'C' | 'D' })}
              >
                <div className="flex gap-6">
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="A" id="answer-a" />
                    <Label htmlFor="answer-a" className="cursor-pointer">Option A</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="B" id="answer-b" />
                    <Label htmlFor="answer-b" className="cursor-pointer">Option B</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="C" id="answer-c" />
                    <Label htmlFor="answer-c" className="cursor-pointer">Option C</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="D" id="answer-d" />
                    <Label htmlFor="answer-d" className="cursor-pointer">Option D</Label>
                  </div>
                </div>
              </RadioGroup>
            </div>

            {/* Explanation (shown only after correct answer is selected) */}
            {currentQuestion.correct_answer && (
              <div className="space-y-4 p-4 bg-muted rounded-lg">
                <h3 className="font-semibold text-lg">
                  Explanation (Optional)
                </h3>
                <p className="text-sm text-muted-foreground">
                  This explanation will be shown to students ONLY when they select the correct answer
                </p>

                <div className="space-y-2">
                  <Label>
                    Explanation
                  </Label>
                  <div className="flex gap-2">
                    <Textarea
                      value={currentQuestion.explanation}
                      onChange={(e) => setCurrentQuestion({ ...currentQuestion, explanation: e.target.value })}
                      placeholder="Explain why this is the correct answer"
                      rows={3}
                    />
                    <VoiceInput
                      language={selectedLanguage === 'hi' ? 'hi-IN' : 'en-IN'}
                      onTranscript={(text) => setCurrentQuestion({
                        ...currentQuestion,
                        explanation: (currentQuestion.explanation + ' ' + text).trim()
                      })}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Question Controls */}
            <div className="flex gap-2">
              <Button 
                onClick={handleAddQuestion} 
                className="flex-1"
                disabled={
                  !currentQuestion.question_text.trim() ||
                  !currentQuestion.option_a.trim() ||
                  !currentQuestion.option_b.trim() ||
                  !currentQuestion.option_c.trim() ||
                  !currentQuestion.option_d.trim() ||
                  !currentQuestion.correct_answer
                }
              >
                <Plus className="h-4 w-4 mr-2" />
                {editingIndex !== null ? 'Update Question' : 'Add Question'}
              </Button>
              {editingIndex !== null && (
                <Button variant="outline" onClick={resetCurrentQuestion}>
                  Cancel Edit
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* STEP 3: Question List Preview */}
        {questions.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Step 3: Questions List ({questions.length} questions)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {questions.map((question, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-4 p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold">
                      {index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium">{question.question_text}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Correct Answer: <span className="font-semibold">{question.correct_answer}</span>
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditQuestion(index)}
                      >
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDeleteQuestion(index)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6">
                <Button
                  onClick={handleSaveTest}
                  disabled={loading}
                  className="w-full"
                  size="lg"
                >
                  <Save className="h-5 w-5 mr-2" />
                  {loading ? 'Creating Test...' : `Create Test with ${questions.length} Questions`}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </AdminLayout>
  );
}
