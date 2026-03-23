import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AdminLayout } from '@/components/layouts/AdminLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { VoiceInput } from '@/components/ui/voice-input';
import { getTopicsByChapter, createTopic, updateTopic, deleteTopic, getChapter, createVideo, createPDF, getVideosByTopic, getPDFsByTopic, deleteVideo, deletePDF } from '@/db/api';
import type { Chapter, Topic, Video, PDF } from '@/types/types';
import { Plus, Edit, Trash2, ArrowLeft, Video as VideoIcon, FileText, Upload, Languages, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/db/supabase';
import { Progress } from '@/components/ui/progress';

import { HindiInput } from '@/components/ui/hindi-input';
import { translateText as translateTextApi } from '@/db/api';

export default function TopicsManagement() {
  const { chapterId } = useParams<{ chapterId: string }>();
  const [chapter, setChapter] = useState<Chapter | null>(null);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);
  const [videos, setVideos] = useState<Video[]>([]);
  const [pdfs, setPdfs] = useState<PDF[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [contentDialogOpen, setContentDialogOpen] = useState(false);
  const [contentType, setContentType] = useState<'video' | 'pdf'>('video');
  const [editingTopic, setEditingTopic] = useState<Topic | null>(null);
  const [translating, setTranslating] = useState(false);
  const [autoTranslate, setAutoTranslate] = useState(true);
  const { toast } = useToast();
  const navigate = useNavigate();

  const [topicFormData, setTopicFormData] = useState({
    title: '',
    title_hi: '',
    title_en: '',
    title_hinglish: '',
    description: '',
    description_hi: '',
    description_en: '',
    description_hinglish: '',
    is_enabled: true,
    display_order: 0,
  });

  const [videoFormData, setVideoFormData] = useState({
    title: '',
    youtube_url: '',
    description: '',
    duration_minutes: 0,
    is_enabled: true,
    display_order: 0,
  });

  const [pdfFormData, setPdfFormData] = useState({
    title: '',
    file_url: '',
    description: '',
    page_count: 0,
    is_enabled: true,
    display_order: 0,
  });

  // PDF file upload states
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (chapterId) {
      loadData();
    }
  }, [chapterId]);

  useEffect(() => {
    if (selectedTopic) {
      loadTopicContent();
    }
  }, [selectedTopic]);

  const loadData = async () => {
    if (!chapterId) return;
    setLoading(true);
    const [chapterData, topicsData] = await Promise.all([
      getChapter(chapterId),
      getTopicsByChapter(chapterId),
    ]);
    setChapter(chapterData);
    setTopics(topicsData);
    if (topicsData.length > 0) {
      setSelectedTopic(topicsData[0]);
    }
    setLoading(false);
  };

  const loadTopicContent = async () => {
    if (!selectedTopic) return;
    const [videosData, pdfsData] = await Promise.all([
      getVideosByTopic(selectedTopic.id),
      getPDFsByTopic(selectedTopic.id),
    ]);
    setVideos(videosData);
    setPdfs(pdfsData);
  };

  const handleOpenTopicDialog = (topic?: Topic) => {
    if (topic) {
      setEditingTopic(topic);
      setTopicFormData({
        title: topic.title,
        title_hi: topic.title_hi || '',
        title_en: topic.title_en || '',
        title_hinglish: topic.title_hinglish || '',
        description: topic.description || '',
        description_hi: topic.description_hi || '',
        description_en: topic.description_en || '',
        description_hinglish: topic.description_hinglish || '',
        is_enabled: topic.is_enabled,
        display_order: topic.display_order,
      });
    } else {
      setEditingTopic(null);
      setTopicFormData({
        title: '',
        title_hi: '',
        title_en: '',
        title_hinglish: '',
        description: '',
        description_hi: '',
        description_en: '',
        description_hinglish: '',
        is_enabled: true,
        display_order: topics.length,
      });
    }
    setDialogOpen(true);
  };

  const handleTitleBlur = async () => {
    if (!autoTranslate || !topicFormData.title || translating) return;
    
    setTranslating(true);
    try {
      const [hi, en, hing] = await Promise.all([
        translateTextApi(topicFormData.title, 'hi'),
        translateTextApi(topicFormData.title, 'en'),
        translateTextApi(topicFormData.title, 'hinglish')
      ]);
      setTopicFormData(prev => ({
        ...prev,
        title_hi: hi || prev.title_hi,
        title_en: en || prev.title_en,
        title_hinglish: hing || prev.title_hinglish
      }));
    } catch (err) {
      console.error('Translation error:', err);
    } finally {
      setTranslating(false);
    }
  };

  const handleManualTranslate = async () => {
    if (!topicFormData.title || translating) return;
    
    setTranslating(true);
    try {
      const [hi, en, hing] = await Promise.all([
        translateTextApi(topicFormData.title, 'hi'),
        translateTextApi(topicFormData.title, 'en'),
        translateTextApi(topicFormData.title, 'hinglish')
      ]);

      const [dhi, den, dhing] = await Promise.all([
        translateTextApi(topicFormData.description, 'hi'),
        translateTextApi(topicFormData.description, 'en'),
        translateTextApi(topicFormData.description, 'hinglish')
      ]);

      setTopicFormData(prev => ({
        ...prev,
        title_hi: hi || prev.title_hi,
        title_en: en || prev.title_en,
        title_hinglish: hing || prev.title_hinglish,
        description_hi: dhi || prev.description_hi,
        description_en: den || prev.description_en,
        description_hinglish: dhing || prev.description_hinglish
      }));

      toast({ title: 'Translation complete' });
    } catch (err) {
      console.error('Translation error:', err);
      toast({ title: 'Translation failed', variant: 'destructive' });
    } finally {
      setTranslating(false);
    }
  };

  const handleSubmitTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chapterId) return;

    if (editingTopic) {
      const success = await updateTopic(editingTopic.id, topicFormData);
      if (success) {
        toast({ title: 'Topic updated successfully' });
        loadData();
        setDialogOpen(false);
      }
    } else {
      const newTopic = await createTopic({
        ...topicFormData,
        chapter_id: chapterId,
      });
      if (newTopic) {
        toast({ title: 'Topic created successfully' });
        loadData();
        setDialogOpen(false);
      }
    }
  };

  const handleSubmitContent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTopic) return;

    if (contentType === 'video') {
      const newVideo = await createVideo({
        ...videoFormData,
        topic_id: selectedTopic.id,
      });
      if (newVideo) {
        toast({ title: 'Video added successfully' });
        loadTopicContent();
        setContentDialogOpen(false);
        setVideoFormData({
          title: '',
          youtube_url: '',
          description: '',
          duration_minutes: 0,
          is_enabled: true,
          display_order: videos.length,
        });
      }
    } else {
      // Handle PDF file upload
      if (!pdfFile) {
        toast({ 
          title: 'Error', 
          description: 'Please select a PDF file',
          variant: 'destructive'
        });
        return;
      }

      try {
        setIsUploading(true);
        setUploadProgress(0);

        // Generate unique filename
        const fileExt = pdfFile.name.split('.').pop();
        const fileName = `${selectedTopic.id}_${Date.now()}.${fileExt}`;
        const filePath = `${fileName}`;

        // Upload file to Supabase Storage
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('pdfs')
          .upload(filePath, pdfFile, {
            cacheControl: '3600',
            upsert: false
          });

        if (uploadError) {
          throw uploadError;
        }

        setUploadProgress(50);

        // Get public URL
        const { data: { publicUrl } } = supabase.storage
          .from('pdfs')
          .getPublicUrl(filePath);

        setUploadProgress(75);

        // Create PDF record in database
        const newPDF = await createPDF({
          ...pdfFormData,
          file_url: publicUrl,
          topic_id: selectedTopic.id,
        });

        if (newPDF) {
          setUploadProgress(100);
          toast({ title: 'PDF uploaded successfully' });
          loadTopicContent();
          setContentDialogOpen(false);
          setPdfFormData({
            title: '',
            file_url: '',
            description: '',
            page_count: 0,
            is_enabled: true,
            display_order: pdfs.length,
          });
          setPdfFile(null);
          setUploadProgress(0);
        }
      } catch (error: any) {
        console.error('PDF upload error:', error);
        toast({ 
          title: 'Upload Failed', 
          description: error.message || 'Error uploading PDF',
          variant: 'destructive'
        });
      } finally {
        setIsUploading(false);
      }
    }
  };

  // Handle file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (file.type !== 'application/pdf') {
        toast({ 
          title: 'Invalid file type', 
          description: 'Please upload only PDF files',
          variant: 'destructive'
        });
        return;
      }

      // Validate file size (50MB max)
      if (file.size > 52428800) {
        toast({ 
          title: 'File too large', 
          description: 'PDF file must be smaller than 50MB',
          variant: 'destructive'
        });
        return;
      }

      setPdfFile(file);
      // Auto-fill title if empty
      if (!pdfFormData.title) {
        const fileNameWithoutExt = file.name.replace('.pdf', '');
        setPdfFormData({ ...pdfFormData, title: fileNameWithoutExt });
      }
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => navigate(-1)} className="shrink-0">
            <ArrowLeft className="h-4 w-4" />
          </Button>

          <div className="flex-1">
            <h1 className="text-3xl font-bold">{chapter?.title} - Topics</h1>
            <p className="text-muted-foreground">Manage topics and their content</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => handleOpenTopicDialog()}>
                <Plus className="h-4 w-4 mr-2" />
                Add Topic
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingTopic ? 'Edit Topic' : 'Add New Topic'}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmitTopic} className="space-y-4 max-h-[80vh] overflow-y-auto pr-2">
                <div className="flex items-center justify-between bg-muted/30 p-2 rounded-lg border border-dashed border-primary/20">
                  <div className="flex items-center gap-2">
                    <Languages className="h-4 w-4 text-primary" />
                    <span className="text-xs font-bold uppercase tracking-widest opacity-70">Translation Mode</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <Switch 
                        id="auto-translate" 
                        checked={autoTranslate} 
                        onCheckedChange={setAutoTranslate}
                      />
                      <Label htmlFor="auto-translate" className="text-[10px] font-bold uppercase cursor-pointer">Auto</Label>
                    </div>
                    <Button 
                      type="button" 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => handleManualTranslate()}
                      disabled={translating || !topicFormData.title}
                      className="h-7 text-[10px] font-bold uppercase tracking-tighter"
                    >
                      {translating ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <Languages className="h-3 w-3 mr-1" />}
                      Force Translate
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="title">General Title</Label>
                  <div className="flex gap-2">
                    <Input
                      id="title"
                      value={topicFormData.title}
                      onChange={(e) => setTopicFormData({ ...topicFormData, title: e.target.value })}
                      onBlur={handleTitleBlur}
                      required
                    />
                    <VoiceInput
                      onTranscript={(text) => setTopicFormData({ ...topicFormData, title: topicFormData.title + ' ' + text })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="title_hi">Hindi Title (Typing enabled)</Label>
                    <HindiInput
                      id="title_hi"
                      value={topicFormData.title_hi}
                      onChange={(val) => setTopicFormData({ ...topicFormData, title_hi: val })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="title_en">English Title</Label>
                    <Input
                      id="title_en"
                      value={topicFormData.title_en}
                      onChange={(e) => setTopicFormData({ ...topicFormData, title_en: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="title_hinglish">Hinglish Title</Label>
                    <Input
                      id="title_hinglish"
                      value={topicFormData.title_hinglish}
                      onChange={(e) => setTopicFormData({ ...topicFormData, title_hinglish: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">General Description</Label>
                  <div className="flex gap-2">
                    <Textarea
                      id="description"
                      value={topicFormData.description}
                      onChange={(e) => setTopicFormData({ ...topicFormData, description: e.target.value })}
                      rows={2}
                    />
                    <VoiceInput
                      onTranscript={(text) => setTopicFormData({ ...topicFormData, description: topicFormData.description + ' ' + text })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="description_hi">Hindi Description (Typing enabled)</Label>
                    <HindiInput
                      type="textarea"
                      id="description_hi"
                      value={topicFormData.description_hi}
                      onChange={(val) => setTopicFormData({ ...topicFormData, description_hi: val })}
                      className="min-h-[60px]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description_en">English Description</Label>
                    <Textarea
                      id="description_en"
                      value={topicFormData.description_en}
                      onChange={(e) => setTopicFormData({ ...topicFormData, description_en: e.target.value })}
                      className="min-h-[60px]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description_hinglish">Hinglish Description</Label>
                    <Textarea
                      id="description_hinglish"
                      value={topicFormData.description_hinglish}
                      onChange={(e) => setTopicFormData({ ...topicFormData, description_hinglish: e.target.value })}
                      className="min-h-[60px]"
                    />
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="is_enabled"
                    checked={topicFormData.is_enabled}
                    onCheckedChange={(checked) => setTopicFormData({ ...topicFormData, is_enabled: checked })}
                  />
                  <Label htmlFor="is_enabled">Enabled</Label>
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">
                    {editingTopic ? 'Update' : 'Create'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle>Topics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {topics.map((topic) => (
                <Button
                  key={topic.id}
                  variant={selectedTopic?.id === topic.id ? 'default' : 'outline'}
                  className="w-full justify-start"
                  onClick={() => setSelectedTopic(topic)}
                >
                  {topic.title}
                </Button>
              ))}
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>{selectedTopic?.title || 'Select a topic'}</CardTitle>
              {selectedTopic && (
                <Dialog open={contentDialogOpen} onOpenChange={setContentDialogOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Content
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add Content</DialogTitle>
                    </DialogHeader>
                    <Tabs value={contentType} onValueChange={(v) => setContentType(v as 'video' | 'pdf')}>
                      <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="video">Video</TabsTrigger>
                        <TabsTrigger value="pdf">PDF</TabsTrigger>
                      </TabsList>
                      <TabsContent value="video">
                        <form onSubmit={handleSubmitContent} className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="video-title">Title</Label>
                            <div className="flex gap-2">
                              <Input
                                id="video-title"
                                value={videoFormData.title}
                                onChange={(e) => setVideoFormData({ ...videoFormData, title: e.target.value })}
                                required
                              />
                              <VoiceInput
                                language="hi-IN"
                                onTranscript={(text) => setVideoFormData({ ...videoFormData, title: videoFormData.title + ' ' + text })}
                              />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="youtube-url">YouTube URL</Label>
                            <Input
                              id="youtube-url"
                              value={videoFormData.youtube_url}
                              onChange={(e) => setVideoFormData({ ...videoFormData, youtube_url: e.target.value })}
                              placeholder="https://www.youtube.com/watch?v=..."
                              required
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="video-description">Description</Label>
                            <div className="flex gap-2">
                              <Textarea
                                id="video-description"
                                value={videoFormData.description}
                                onChange={(e) => setVideoFormData({ ...videoFormData, description: e.target.value })}
                                rows={2}
                              />
                              <VoiceInput
                                language="hi-IN"
                                onTranscript={(text) => setVideoFormData({ ...videoFormData, description: videoFormData.description + ' ' + text })}
                              />
                            </div>
                          </div>
                          <div className="flex justify-end gap-2">
                            <Button type="button" variant="outline" onClick={() => setContentDialogOpen(false)}>
                              Cancel
                            </Button>
                            <Button type="submit">Add Video</Button>
                          </div>
                        </form>
                      </TabsContent>
                      <TabsContent value="pdf">
                        <form onSubmit={handleSubmitContent} className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="pdf-title">Title</Label>
                            <div className="flex gap-2">
                              <Input
                                id="pdf-title"
                                value={pdfFormData.title}
                                onChange={(e) => setPdfFormData({ ...pdfFormData, title: e.target.value })}
                                placeholder="Enter PDF title"
                                required
                              />
                              <VoiceInput
                                language="en-IN"
                                onTranscript={(text) => setPdfFormData({ ...pdfFormData, title: pdfFormData.title + ' ' + text })}
                              />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="pdf-file">Upload PDF File</Label>
                            <div className="flex items-center gap-2">
                              <Input
                                id="pdf-file"
                                type="file"
                                accept=".pdf,application/pdf"
                                onChange={handleFileChange}
                                disabled={isUploading}
                                className="cursor-pointer"
                                required
                              />
                              <Upload className="h-5 w-5 text-muted-foreground" />
                            </div>
                            {pdfFile && (
                              <p className="text-sm text-muted-foreground">
                                Selected: {pdfFile.name} ({(pdfFile.size / 1024 / 1024).toFixed(2)} MB)
                              </p>
                            )}
                            {isUploading && (
                              <div className="space-y-2">
                                <Progress value={uploadProgress} className="w-full" />
                                <p className="text-sm text-muted-foreground text-center">
                                  Uploading... {uploadProgress}%
                                </p>
                              </div>
                            )}
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="pdf-description">Description</Label>
                            <div className="flex gap-2">
                              <Textarea
                                id="pdf-description"
                                value={pdfFormData.description}
                                onChange={(e) => setPdfFormData({ ...pdfFormData, description: e.target.value })}
                                placeholder="Enter PDF description"
                                rows={2}
                              />
                              <VoiceInput
                                language="en-IN"
                                onTranscript={(text) => setPdfFormData({ ...pdfFormData, description: pdfFormData.description + ' ' + text })}
                              />
                            </div>
                          </div>
                          <div className="flex justify-end gap-2">
                            <Button 
                              type="button" 
                              variant="outline" 
                              onClick={() => {
                                setContentDialogOpen(false);
                                setPdfFile(null);
                                setUploadProgress(0);
                              }}
                              disabled={isUploading}
                            >
                              Cancel
                            </Button>
                            <Button type="submit" disabled={isUploading || !pdfFile}>
                              {isUploading ? 'Uploading...' : 'Add PDF'}
                            </Button>
                          </div>
                        </form>
                      </TabsContent>
                    </Tabs>
                  </DialogContent>
                </Dialog>
              )}
            </CardHeader>
            <CardContent>
              {selectedTopic ? (
                <Tabs defaultValue="videos">
                  <TabsList>
                    <TabsTrigger value="videos">Videos ({videos.length})</TabsTrigger>
                    <TabsTrigger value="pdfs">PDFs ({pdfs.length})</TabsTrigger>
                  </TabsList>
                  <TabsContent value="videos" className="space-y-2">
                    {videos.map((video) => (
                      <div key={video.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <VideoIcon className="h-5 w-5 text-primary" />
                          <div>
                            <p className="font-medium">{video.title}</p>
                            <p className="text-xs text-muted-foreground">{video.youtube_url}</p>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={async () => {
                            if (confirm('Delete this video?')) {
                              await deleteVideo(video.id);
                              loadTopicContent();
                            }
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                    {videos.length === 0 && (
                      <p className="text-center text-muted-foreground py-8">No videos yet</p>
                    )}
                  </TabsContent>
                  <TabsContent value="pdfs" className="space-y-2">
                    {pdfs.map((pdf) => (
                      <div key={pdf.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <FileText className="h-5 w-5 text-secondary" />
                          <div>
                            <p className="font-medium">{pdf.title}</p>
                            <p className="text-xs text-muted-foreground">{pdf.file_url}</p>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={async () => {
                            if (confirm('Delete this PDF?')) {
                              await deletePDF(pdf.id);
                              loadTopicContent();
                            }
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                    {pdfs.length === 0 && (
                      <p className="text-center text-muted-foreground py-8">No PDFs yet</p>
                    )}
                  </TabsContent>
                </Tabs>
              ) : (
                <p className="text-center text-muted-foreground py-8">Select a topic to view content</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}
