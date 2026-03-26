import React, { useState, useRef } from 'react';
import { AdminLayout } from '@/components/layouts/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { Upload, Trash2, User } from 'lucide-react';
import { uploadProfileAvatar, deleteProfileAvatar } from '@/db/api';

export default function ProfileSettings() {
  const { profile, refreshProfile } = useAuth();
  const { toast } = useToast();
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
    <AdminLayout>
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
          <Card>
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>Your account details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Username</Label>
                <Input value={profile?.username || ''} disabled />
              </div>

              <div className="space-y-2">
                <Label>Email</Label>
                <Input value={profile?.email || ''} disabled />
              </div>

              <div className="space-y-2">
                <Label>Phone</Label>
                <Input value={profile?.phone || 'Not provided'} disabled />
              </div>

              <div className="space-y-2">
                <Label>Role</Label>
                <Input 
                  value={
                    profile?.role === 'admin' ? 'Admin' : 
                    profile?.role === 'co-admin' ? 'Co-Admin' : 
                    'Student'
                  } 
                  disabled 
                />
              </div>

              <div className="space-y-2">
                <Label>Account Created</Label>
                <Input 
                  value={profile?.created_at ? new Date(profile.created_at).toLocaleDateString('en-US') : ''} 
                  disabled 
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}
