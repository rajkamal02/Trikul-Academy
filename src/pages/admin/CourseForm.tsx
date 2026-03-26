import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, Upload, Video, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { supabase } from '@/db/supabase';
import type { CourseCategory, ExamType, Course, CourseVideo } from '@/types/types';

export default function CourseForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;

  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<CourseCategory[]>([]);
  const [examTypes, setExamTypes] = useState<ExamType[]>([]);
  const [videos, setVideos] = useState<CourseVideo[]>([]);

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [examTypeId, setExamTypeId] = useState('');
  const [courseType, setCourseType] = useState<'free' | 'paid'>('free');
  const [paymentEnabled, setPaymentEnabled] = useState(false);
  const [originalPrice, setOriginalPrice] = useState('0');
  const [discountType, setDiscountType] = useState<'none' | 'flat' | 'percentage'>('none');
  const [discountValue, setDiscountValue] = useState('0');
  const [finalPrice, setFinalPrice] = useState('0');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [isEnabled, setIsEnabled] = useState(true);
  const [uploadingThumbnail, setUploadingThumbnail] = useState(false);

  // Video form state
  const [showVideoForm, setShowVideoForm] = useState(false);
  const [videoTitle, setVideoTitle] = useState('');
  const [videoDescription, setVideoDescription] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [videoThumbnail, setVideoThumbnail] = useState('');
  const [videoDuration, setVideoDuration] = useState('0');
  const [uploadingVideo, setUploadingVideo] = useState(false);

  useEffect(() => {
    loadData();
  }, [id]);

  useEffect(() => {
    calculateFinalPrice();
  }, [originalPrice, discountType, discountValue]);

  const loadData = async () => {
    setLoading(true);
    try {
      // Load categories and exam types
      const [categoriesRes, examTypesRes] = await Promise.all([
        supabase.from('course_categories').select('*').eq('is_enabled', true).order('display_order'),
        supabase.from('exam_types').select('*').eq('is_enabled', true).order('display_order')
      ]);

      if (categoriesRes.error) throw categoriesRes.error;
      if (examTypesRes.error) throw examTypesRes.error;

      if (categoriesRes.data) setCategories(categoriesRes.data);
      if (examTypesRes.data) setExamTypes(examTypesRes.data);

      // Check if we have categories and exam types
      if (!categoriesRes.data?.length) {
        toast.error('No categories found. Please create categories first.');
      }
      if (!examTypesRes.data?.length) {
        toast.error('No exam types found. Please create exam types first.');
      }

      // Load course data if editing
      if (isEdit && id) {
        const { data: course, error } = await supabase
          .from('courses')
          .select('*')
          .eq('id', id)
          .single();

        if (error) {
          if (error.code === 'PGRST116') {
            toast.error('Course not found');
            navigate('/admin/courses');
            return;
          }
          throw error;
        }

        if (course) {
          const courseData = course as Course;
          setTitle(courseData.title || '');
          setDescription(courseData.description || '');
          setCategoryId(courseData.category_id || '');
          setExamTypeId(courseData.exam_type_id || '');
          setCourseType(courseData.course_type || 'free');
          setPaymentEnabled(courseData.payment_enabled || false);
          setOriginalPrice(courseData.original_price?.toString() || '0');
          setDiscountType(courseData.discount_type || 'none');
          setDiscountValue(courseData.discount_value?.toString() || '0');
          setFinalPrice(courseData.final_price?.toString() || '0');
          setThumbnailUrl(courseData.thumbnail_url || '');
          setIsEnabled(courseData.is_enabled ?? true);
        }

        // Load videos
        const { data: videosData, error: videosError } = await supabase
          .from('course_videos')
          .select('*')
          .eq('course_id', id)
          .order('display_order');

        if (videosError) {
          console.error('Failed to load videos:', videosError);
          toast.error('Failed to load videos');
        } else if (videosData) {
          setVideos(videosData);
        }
      }
    } catch (error: any) {
      console.error('Failed to load data:', error);
      toast.error('Failed to load data: ' + (error.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const calculateFinalPrice = () => {
    const price = Number.parseFloat(originalPrice) || 0;
    const discount = Number.parseFloat(discountValue) || 0;

    let final = price;
    if (discountType === 'flat') {
      final = Math.max(0, price - discount);
    } else if (discountType === 'percentage') {
      final = Math.max(0, price - (price * discount) / 100);
    }

    setFinalPrice(final.toFixed(2));
  };

  const handleThumbnailUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size (max 1MB)
    if (file.size > 1024 * 1024) {
      toast.error('File size must be less than 1MB');
      return;
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }

    setUploadingThumbnail(true);
    try {
      const fileName = `course_thumbnails/${Date.now()}_${file.name.replace(/[^a-zA-Z0-9.]/g, '_')}`;
      const { error: uploadError, data } = await supabase.storage
        .from('course_media')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('course_media')
        .getPublicUrl(fileName);

      setThumbnailUrl(publicUrl);
      toast.success('Thumbnail uploaded successfully');
    } catch (error: any) {
      toast.error('Failed to upload thumbnail: ' + error.message);
    } finally {
      setUploadingThumbnail(false);
    }
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('video/')) {
      toast.error('Please upload a video file');
      return;
    }

    setUploadingVideo(true);
    try {
      const fileName = `course_videos/${Date.now()}_${file.name.replace(/[^a-zA-Z0-9.]/g, '_')}`;
      const { error: uploadError } = await supabase.storage
        .from('course_media')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('course_media')
        .getPublicUrl(fileName);

      setVideoUrl(publicUrl);
      toast.success('Video uploaded successfully');
    } catch (error: any) {
      toast.error('Failed to upload video: ' + error.message);
    } finally {
      setUploadingVideo(false);
    }
  };

  const handleSaveCourse = async () => {
    // Validation
    if (!title.trim()) {
      toast.error('Please enter course title');
      return;
    }
    if (!description.trim()) {
      toast.error('Please enter course description');
      return;
    }
    if (!categoryId) {
      toast.error('Please select a category');
      return;
    }
    if (!examTypeId) {
      toast.error('Please select an exam type');
      return;
    }
    if (courseType === 'paid' && paymentEnabled) {
      const price = Number.parseFloat(originalPrice);
      if (isNaN(price) || price <= 0) {
        toast.error('Please enter a valid price for paid course');
        return;
      }
    }

    setLoading(true);
    try {
      const courseData = {
        title: title.trim(),
        description: description.trim(),
        category_id: categoryId,
        exam_type_id: examTypeId,
        course_type: courseType,
        payment_enabled: paymentEnabled,
        original_price: Number.parseFloat(originalPrice) || 0,
        discount_type: discountType,
        discount_value: Number.parseFloat(discountValue) || 0,
        final_price: Number.parseFloat(finalPrice) || 0,
        thumbnail_url: thumbnailUrl,
        is_enabled: isEnabled,
        updated_at: new Date().toISOString()
      };

      if (isEdit && id) {
        const { error } = await (supabase as any)
          .from('courses')
          .update(courseData)
          .eq('id', id);

        if (error) throw error;
        toast.success('Course updated successfully');
      } else {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          toast.error('You must be logged in to create a course');
          return;
        }

        const { error } = await (supabase as any)
          .from('courses')
          .insert({ ...courseData, created_by: user.id });

        if (error) throw error;
        toast.success('Course created successfully');
      }

      // Navigate back to courses list
      setTimeout(() => {
        navigate('/admin/courses');
      }, 500);
    } catch (error: any) {
      console.error('Failed to save course:', error);
      const errorMessage = error.message || 'Unknown error occurred';
      toast.error('Failed to save course: ' + errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleAddVideo = async () => {
    if (!videoTitle.trim()) {
      toast.error('Please enter video title');
      return;
    }
    if (!videoUrl.trim()) {
      toast.error('Please provide video URL or upload a video');
      return;
    }
    if (!id) {
      toast.error('Please save the course first before adding videos');
      return;
    }

    setLoading(true);
    try {
      const { error } = await (supabase as any)
        .from('course_videos')
        .insert({
          course_id: id,
          title: videoTitle.trim(),
          description: videoDescription.trim(),
          video_url: videoUrl.trim(),
          thumbnail_url: videoThumbnail.trim(),
          duration: Number.parseInt(videoDuration) || 0,
          display_order: videos.length,
          is_enabled: true
        });

      if (error) throw error;

      toast.success('Video added successfully');
      setShowVideoForm(false);
      setVideoTitle('');
      setVideoDescription('');
      setVideoUrl('');
      setVideoThumbnail('');
      setVideoDuration('0');
      loadData();
    } catch (error: any) {
      toast.error('Failed to add video: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteVideo = async (videoId: string) => {
    if (!confirm('Are you sure you want to delete this video?')) return;

    try {
      const { error } = await supabase
        .from('course_videos')
        .delete()
        .eq('id', videoId);

      if (error) throw error;

      toast.success('Video deleted successfully');
      loadData();
    } catch (error: any) {
      toast.error('Failed to delete video: ' + error.message);
    }
  };

  return (
    <div className="min-h-screen bg-background p-4 xl:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/admin/courses')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl xl:text-3xl font-bold">{isEdit ? 'Edit Course' : 'Create New Course'}</h1>
            <p className="text-sm text-muted-foreground">Fill in the course details and add videos</p>
          </div>
        </div>

        {/* Loading State */}
        {loading && isEdit && !title ? (
          <Card>
            <CardContent className="flex items-center justify-center py-12">
              <div className="text-center space-y-4">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                <p className="text-muted-foreground">Loading course data...</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Course Details Form */}
            <Card>
              <CardHeader>
                <CardTitle>Course Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 xl:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="title">Course Title *</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter course title"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Select value={categoryId} onValueChange={setCategoryId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="examType">Exam Type *</Label>
                <Select value={examTypeId} onValueChange={setExamTypeId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select exam type" />
                  </SelectTrigger>
                  <SelectContent>
                    {examTypes.map((exam) => (
                      <SelectItem key={exam.id} value={exam.id}>
                        {exam.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="courseType">Course Type *</Label>
                <Select value={courseType} onValueChange={(v) => setCourseType(v as 'free' | 'paid')}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="free">Free</SelectItem>
                    <SelectItem value="paid">Paid</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter course description"
                rows={4}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="thumbnail">Course Thumbnail</Label>
              <div className="flex gap-2">
                <Input
                  id="thumbnail"
                  value={thumbnailUrl}
                  onChange={(e) => setThumbnailUrl(e.target.value)}
                  placeholder="Enter thumbnail URL or upload"
                />
                <Button
                  type="button"
                  variant="outline"
                  disabled={uploadingThumbnail}
                  onClick={() => document.getElementById('thumbnail-upload')?.click()}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  {uploadingThumbnail ? 'Uploading...' : 'Upload'}
                </Button>
                <input
                  id="thumbnail-upload"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleThumbnailUpload}
                />
              </div>
              {thumbnailUrl && (
                <img src={thumbnailUrl} alt="Thumbnail preview" className="mt-2 h-32 w-auto rounded-md object-cover" />
              )}
            </div>

            {courseType === 'paid' && (
              <>
                <div className="flex items-center gap-2">
                  <Switch checked={paymentEnabled} onCheckedChange={setPaymentEnabled} />
                  <Label>Enable Payment</Label>
                </div>

                {paymentEnabled && (
                  <div className="grid gap-4 xl:grid-cols-3">
                    <div className="space-y-2">
                      <Label htmlFor="originalPrice">Original Price (₹)</Label>
                      <Input
                        id="originalPrice"
                        type="number"
                        value={originalPrice}
                        onChange={(e) => setOriginalPrice(e.target.value)}
                        placeholder="0"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="discountType">Discount Type</Label>
                      <Select value={discountType} onValueChange={(v) => setDiscountType(v as any)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">No Discount</SelectItem>
                          <SelectItem value="flat">Flat Amount</SelectItem>
                          <SelectItem value="percentage">Percentage</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="discountValue">Discount Value</Label>
                      <Input
                        id="discountValue"
                        type="number"
                        value={discountValue}
                        onChange={(e) => setDiscountValue(e.target.value)}
                        placeholder="0"
                        disabled={discountType === 'none'}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Final Price (₹)</Label>
                      <Input value={finalPrice} readOnly className="bg-muted" />
                    </div>
                  </div>
                )}
              </>
            )}

            <div className="flex items-center gap-2">
              <Switch checked={isEnabled} onCheckedChange={setIsEnabled} />
              <Label>Enable Course</Label>
            </div>

            <div className="flex gap-2">
              <Button onClick={handleSaveCourse} disabled={loading}>
                {loading ? 'Saving...' : isEdit ? 'Update Course' : 'Create Course'}
              </Button>
              <Button variant="outline" onClick={() => navigate('/admin/courses')}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Videos Section */}
        {isEdit && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Course Videos ({videos.length})</CardTitle>
                <Button onClick={() => setShowVideoForm(!showVideoForm)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Video
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {showVideoForm && (
                <Card className="border-2 border-primary">
                  <CardContent className="pt-6 space-y-4">
                    <div className="grid gap-4 xl:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="videoTitle">Video Title *</Label>
                        <Input
                          id="videoTitle"
                          value={videoTitle}
                          onChange={(e) => setVideoTitle(e.target.value)}
                          placeholder="Enter video title"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="videoDuration">Duration (seconds)</Label>
                        <Input
                          id="videoDuration"
                          type="number"
                          value={videoDuration}
                          onChange={(e) => setVideoDuration(e.target.value)}
                          placeholder="0"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="videoDescription">Video Description</Label>
                      <Textarea
                        id="videoDescription"
                        value={videoDescription}
                        onChange={(e) => setVideoDescription(e.target.value)}
                        placeholder="Enter video description"
                        rows={2}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="videoUrl">Video URL *</Label>
                      <div className="flex gap-2">
                        <Input
                          id="videoUrl"
                          value={videoUrl}
                          onChange={(e) => setVideoUrl(e.target.value)}
                          placeholder="Enter video URL or upload"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          disabled={uploadingVideo}
                          onClick={() => document.getElementById('video-upload')?.click()}
                        >
                          <Upload className="h-4 w-4 mr-2" />
                          {uploadingVideo ? 'Uploading...' : 'Upload'}
                        </Button>
                        <input
                          id="video-upload"
                          type="file"
                          accept="video/*"
                          className="hidden"
                          onChange={handleVideoUpload}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="videoThumbnail">Video Thumbnail URL</Label>
                      <Input
                        id="videoThumbnail"
                        value={videoThumbnail}
                        onChange={(e) => setVideoThumbnail(e.target.value)}
                        placeholder="Enter video thumbnail URL"
                      />
                    </div>

                    <div className="flex gap-2">
                      <Button onClick={handleAddVideo} disabled={loading}>
                        {loading ? 'Adding...' : 'Add Video'}
                      </Button>
                      <Button variant="outline" onClick={() => setShowVideoForm(false)}>
                        Cancel
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              {videos.length === 0 && !showVideoForm && (
                <div className="text-center py-8 text-muted-foreground">
                  <Video className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No videos added yet</p>
                </div>
              )}

              <div className="grid gap-4">
                {videos.map((video, index) => (
                  <Card key={video.id}>
                    <CardContent className="flex items-center gap-4 p-4">
                      <div className="flex-shrink-0">
                        {video.thumbnail_url ? (
                          <img src={video.thumbnail_url} alt={video.title} className="h-16 w-24 rounded object-cover" />
                        ) : (
                          <div className="h-16 w-24 rounded bg-muted flex items-center justify-center">
                            <Video className="h-6 w-6 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium truncate">{video.title}</h4>
                        <p className="text-sm text-muted-foreground truncate">{video.description}</p>
                        <p className="text-xs text-muted-foreground">
                          Duration: {Math.floor((video.duration || 0) / 60)}:{((video.duration || 0) % 60).toString().padStart(2, '0')}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteVideo(video.id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
          </>
        )}
      </div>
    </div>
  );
}
