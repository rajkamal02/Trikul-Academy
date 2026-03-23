import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { StudentLayout } from '@/components/layouts/StudentLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { Upload, Trash2, User, Save, Loader2, Users, CreditCard, Lock, CheckCircle2, ArrowLeft } from 'lucide-react';
import { uploadProfileAvatar, deleteProfileAvatar, getStudentBatches, purchaseBatch } from '@/db/api';
import { supabase } from '@/db/supabase';
import type { ClassBatch } from '@/types/types';

export default function StudentProfileSettings() {
  const navigate = useNavigate();
  const { profile, refreshProfile } = useAuth();
  const { toast } = useToast();
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [batches, setBatches] = useState<(ClassBatch & { has_paid?: boolean })[]>([]);
  const [batchesLoading, setBatchesLoading] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    username: '',
    state: '',
    city: '',
    dob: '',
    address: '',
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        username: profile.username || '',
        state: profile.state || '',
        city: profile.city || '',
        dob: profile.dob || '',
        address: profile.address || '',
      });
      loadBatches();
    }
  }, [profile]);

  const loadBatches = async () => {
    if (!profile) return;
    setBatchesLoading(true);
    const data = await getStudentBatches(profile.id);
    setBatches(data);
    setBatchesLoading(false);
  };

  const handlePayBatch = async (batch: ClassBatch) => {
    if (!profile) return;
    
    setBatchesLoading(true);
    const success = await purchaseBatch(batch.id, profile.id, batch.price);
    if (success) {
      toast({ title: 'Success', description: `Payment for ${batch.name} successful!` });
      await loadBatches();
    }
    setBatchesLoading(false);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    setSaving(true);
    try {
      const { error } = await (supabase
        .from('profiles') as any)
        .update({
          username: formData.username,
          state: formData.state,
          city: formData.city,
          dob: formData.dob,
          address: formData.address,
          updated_at: new Date().toISOString(),
        })
        .eq('id', profile.id);

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Profile updated successfully',
      });
      await refreshProfile();
    } catch (err) {
      console.error('Error updating profile:', err);
      toast({
        title: 'Error',
        description: 'Failed to update profile',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !profile) return;

    // Check file size (1MB)
    if (file.size > 1024 * 1024) {
      toast({
        title: 'Error',
        description: 'File size should be less than 1MB',
        variant: 'destructive',
      });
      return;
    }

    // Check file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: 'Error',
        description: 'Please select an image file',
        variant: 'destructive',
      });
      return;
    }

    setUploading(true);
    const avatarUrl = await uploadProfileAvatar(profile.id, file);

    if (avatarUrl) {
      toast({
        title: 'Success',
        description: 'Profile photo uploaded successfully',
      });
      await refreshProfile();
    } else {
      toast({
        title: 'Error',
        description: 'Could not upload profile photo',
        variant: 'destructive',
      });
    }

    setUploading(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDeleteAvatar = async () => {
    if (!profile) return;

    if (!confirm('Are you sure you want to delete your profile photo?')) {
      return;
    }

    setDeleting(true);
    const success = await deleteProfileAvatar(profile.id);

    if (success) {
      toast({
        title: 'Success',
        description: 'Profile photo deleted successfully',
      });
      await refreshProfile();
    } else {
      toast({
        title: 'Error',
        description: 'Could not delete profile photo',
        variant: 'destructive',
      });
    }

    setDeleting(false);
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <StudentLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Profile Settings</h1>
          <p className="text-muted-foreground">Manage your profile information</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Profile Photo */}
          <Card>
            <CardHeader>
              <CardTitle>Profile Photo</CardTitle>
              <CardDescription>Upload or change your profile photo</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-col items-center gap-4">
                <Avatar className="h-32 w-32">
                  <AvatarImage src={profile?.avatar_url || ''} alt={profile?.username} />
                  <AvatarFallback className="text-2xl">
                    {profile?.username ? getInitials(profile.username) : <User className="h-12 w-12" />}
                  </AvatarFallback>
                </Avatar>

                <div className="flex gap-2">
                  <Button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    variant="outline"
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    {uploading ? 'Uploading...' : 'Upload Photo'}
                  </Button>

                  {profile?.avatar_url && (
                    <Button
                      onClick={handleDeleteAvatar}
                      disabled={deleting}
                      variant="destructive"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      {deleting ? 'Deleting...' : 'Delete Photo'}
                    </Button>
                  )}
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />

                <p className="text-xs text-muted-foreground text-center">
                  JPG, PNG or GIF. Max size 1MB
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Profile Information */}
          <Card className="md:col-span-1">
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>Manage your personal details</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="username">Username / Full Name</Label>
                  <Input 
                    id="username"
                    value={formData.username} 
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="state">State</Label>
                    <Input 
                      id="state"
                      value={formData.state} 
                      onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="city">City</Label>
                    <Input 
                      id="city"
                      value={formData.city} 
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dob">Date of Birth</Label>
                  <Input 
                    id="dob"
                    type="date"
                    value={formData.dob} 
                    onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Full Address</Label>
                  <Textarea 
                    id="address"
                    value={formData.address} 
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    rows={3}
                  />
                </div>

                <div className="pt-4 flex justify-end">
                  <Button type="submit" disabled={saving}>
                    {saving ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="mr-2 h-4 w-4" />
                        Save Changes
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Account Overview (Read Only) */}
          <Card className="md:col-span-1">
            <CardHeader>
              <CardTitle>Account Overview</CardTitle>
              <CardDescription>System registered information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1">
                <Label className="text-muted-foreground text-xs uppercase font-bold">Email Address</Label>
                <div className="p-2 bg-muted rounded-md text-sm font-medium">{profile?.email || 'N/A'}</div>
              </div>

              <div className="space-y-1">
                <Label className="text-muted-foreground text-xs uppercase font-bold">Mobile Number</Label>
                <div className="p-2 bg-muted rounded-md text-sm font-medium">{profile?.phone || 'Not provided'}</div>
              </div>

              <div className="space-y-1">
                <Label className="text-muted-foreground text-xs uppercase font-bold">Learning Progress</Label>
                <div className="p-2 bg-muted rounded-md text-sm font-medium">
                  {Math.floor((profile?.total_learning_time_minutes || 0) / 60)}h {(profile?.total_learning_time_minutes || 0) % 60}m recorded
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-muted-foreground text-xs uppercase font-bold">Member Since</Label>
                <div className="p-2 bg-muted rounded-md text-sm font-medium">
                  {profile?.created_at ? new Date(profile.created_at).toLocaleDateString() : 'N/A'}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* My Batches */}
          <Card className="md:col-span-2 mt-6">
            <CardHeader className="bg-primary/5 border-b">
              <CardTitle className="flex items-center gap-2 text-primary">
                <Users className="h-5 w-5" />
                My Enrolled Batches
              </CardTitle>
              <CardDescription>Courses and batches you are assigned to</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              {batchesLoading ? (
                <div className="flex justify-center p-8"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
              ) : batches.length === 0 ? (
                <div className="text-center py-12 bg-muted/20 rounded-xl border border-dashed">
                   <Users className="mx-auto h-12 w-12 text-muted-foreground opacity-20 mb-4" />
                   <p className="text-muted-foreground font-medium">You are not enrolled in any batch yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {batches.map(batch => (
                    <Card key={batch.id} className={`relative overflow-hidden border-2 transition-all ${batch.has_paid ? 'border-primary/10 shadow-sm' : 'border-amber-100 shadow-md'}`}>
                      <CardContent className="pt-6 space-y-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-bold text-lg leading-tight">{batch.name}</h3>
                            <p className="text-xs text-muted-foreground line-clamp-2 mt-1 min-h-[2rem]">{batch.description || 'No description provided'}</p>
                          </div>
                          {!batch.is_active && (
                             <Badge variant="secondary">Inactive</Badge>
                          )}
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-dashed">
                          {batch.is_paid ? (
                            <div className="flex flex-col">
                              <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">Investment</span>
                              <span className="font-black text-xl text-primary">₹{batch.price}</span>
                            </div>
                          ) : (
                            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 font-bold">Free Batch</Badge>
                          )}

                          {batch.has_paid ? (
                            <div className="flex items-center gap-1 text-green-600 font-bold text-sm bg-green-50 px-2 py-1 rounded-full border border-green-100">
                              <CheckCircle2 className="h-4 w-4" />
                              Active
                            </div>
                          ) : (
                            <div className="flex items-center gap-1 text-amber-600 font-bold text-sm bg-amber-50 px-2 py-1 rounded-full border border-amber-100">
                              <Lock className="h-4 w-4" />
                              Locked
                            </div>
                          )}
                        </div>

                        {batch.is_paid && !batch.has_paid && (
                           <Button className="w-full gap-2 font-black uppercase tracking-tighter shadow-lg shadow-primary/20" onClick={() => handlePayBatch(batch)}>
                             <CreditCard className="h-4 w-4" />
                             Unlock Now
                           </Button>
                        )}
                        
                        {batch.has_paid && (
                           <Button variant="outline" className="w-full font-bold border-primary/20 hover:bg-primary/5 group" onClick={() => navigate('/student/live-classes')}>
                             Go to Classes
                             <ArrowLeft className="h-4 w-4 ml-2 rotate-180 group-hover:translate-x-1 transition-transform" />
                           </Button>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

        </div>
      </div>
    </StudentLayout>
  );
}
