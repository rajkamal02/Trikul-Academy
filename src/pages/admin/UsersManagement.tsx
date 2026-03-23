import { useEffect, useState } from 'react';
import { AdminLayout } from '@/components/layouts/AdminLayout';
import { useNavigate } from 'react-router-dom';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  getAllProfiles, 
  updateProfilePhone, 
  createCoAdminPermissions, 
  deleteStudent, 
  deleteCoAdmin, 
  createCoAdminViaEdgeFunction,
  updateCoAdminPermissions,
  getCoAdminPermissions,
  updateProfile
} from '@/db/api';
import { supabase } from '@/db/supabase';
import type { Profile, CoAdminPermissions } from '@/types/types';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { useLanguage } from '@/contexts/LanguageContext';
import { Plus, Edit, Shield, Trash2, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export default function UsersManagement() {
  const [users, setUsers] = useState<Profile[]>([]);
  const [coAdmins, setCoAdmins] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [studentDialogOpen, setStudentDialogOpen] = useState(false);
  const [editingCoAdmin, setEditingCoAdmin] = useState<Profile | null>(null);
  const [editingStudent, setEditingStudent] = useState<Profile | null>(null);
  const { toast } = useToast();
  const { t } = useLanguage();
  const { profile: currentUser } = useAuth();
  const navigate = useNavigate();

  const [coAdminFormData, setCoAdminFormData] = useState({
    username: '',
    password: '',
    phone: '',
  });

  const [studentFormData, setStudentFormData] = useState({
    username: '',
    phone: '',
    state: '',
    city: '',
    dob: '',
    profile_completed: false
  });

  const [permissions, setPermissions] = useState<Omit<CoAdminPermissions, 'id' | 'co_admin_id' | 'created_at' | 'updated_at'>>({
    can_manage_subjects: false,
    can_manage_chapters: false,
    can_manage_topics: false,
    can_manage_videos: false,
    can_manage_pdfs: false,
    can_manage_tests: false,
    can_view_users: false,
    can_view_doubts: false,
    can_answer_doubts: false,
    can_manage_jobs: false,
    can_manage_current_affairs: false,
    can_manage_social_links: false,
    can_manage_live_classes: false,
    can_manage_notifications: false,
    can_manage_formula_hub: false,
  });

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    const data = await getAllProfiles();
    // Separate students and co-admins
    setUsers(data.filter(u => u.role === 'student'));
    setCoAdmins(data.filter(u => u.role === 'co-admin'));
    setLoading(false);
  };

  const formatLearningTime = (minutes: number) => {
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const handleCreateCoAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      // Only full admin can create co-admin
      if (currentUser?.role !== 'admin') {
        toast({ 
          title: 'Access Denied', 
          description: 'Only full administrators can create co-admin accounts',
          variant: 'destructive'
        });
        return;
      }

      // Use Edge Function to create co-admin (server-side with service role)
      const result = await createCoAdminViaEdgeFunction(
        coAdminFormData.username,
        coAdminFormData.password,
        coAdminFormData.phone,
        permissions
      );

      if (!result.success) {
        throw new Error(result.error || 'Failed to create co-admin');
      }

      toast({ title: t('message.success'), description: t('users.coAdminCreated') || 'Co-Admin created successfully' });
      setDialogOpen(false);
      resetForm();
      loadUsers();
    } catch (error: any) {
      console.error('Error creating co-admin:', error);
      toast({ 
        title: t('message.error'), 
        description: error.message,
        variant: 'destructive'
      });
    }
  };

  const handleEditCoAdmin = async (coAdmin: Profile) => {
    setEditingCoAdmin(coAdmin);
    setCoAdminFormData({
      username: coAdmin.username,
      password: '', // Password stays blank unless changed
      phone: coAdmin.phone || '',
    });
    
    // Fetch permissions
    const perms = await getCoAdminPermissions(coAdmin.id);
    if (perms) {
      setPermissions({
        can_manage_subjects: perms.can_manage_subjects,
        can_manage_chapters: perms.can_manage_chapters,
        can_manage_topics: perms.can_manage_topics,
        can_manage_videos: perms.can_manage_videos,
        can_manage_pdfs: perms.can_manage_pdfs,
        can_manage_tests: perms.can_manage_tests,
        can_view_users: perms.can_view_users,
        can_view_doubts: perms.can_view_doubts,
        can_answer_doubts: perms.can_answer_doubts,
        can_manage_jobs: perms.can_manage_jobs,
        can_manage_current_affairs: perms.can_manage_current_affairs,
        can_manage_social_links: perms.can_manage_social_links,
        can_manage_live_classes: perms.can_manage_live_classes,
        can_manage_notifications: perms.can_manage_notifications,
        can_manage_formula_hub: perms.can_manage_formula_hub,
      });
    }
    setDialogOpen(true);
  };

  const handleUpdateCoAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCoAdmin) return;

    try {
      // Update phone in profile
      await updateProfile(editingCoAdmin.id, { phone: coAdminFormData.phone });
      
      // Update permissions
      await updateCoAdminPermissions(editingCoAdmin.id, permissions);
      
      toast({ title: t('message.success'), description: 'Co-admin updated successfully' });
      setDialogOpen(false);
      loadUsers();
    } catch (error) {
      console.error('Error updating co-admin:', error);
      toast({ title: t('message.error'), description: 'Failed to update co-admin', variant: 'destructive' });
    }
  };

  const handleEditStudent = (student: Profile) => {
    setEditingStudent(student);
    setStudentFormData({
      username: student.username,
      phone: student.phone || '',
      state: student.state || '',
      city: student.city || '',
      dob: student.dob || '',
      profile_completed: student.profile_completed || false
    });
    setStudentDialogOpen(true);
  };

  const handleUpdateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;

    try {
      const success = await updateProfile(editingStudent.id, {
        username: studentFormData.username,
        phone: studentFormData.phone,
        state: studentFormData.state,
        city: studentFormData.city,
        dob: studentFormData.dob,
        profile_completed: studentFormData.profile_completed
      });

      if (success) {
        toast({ title: t('message.success'), description: 'Student profile updated successfully' });
        setStudentDialogOpen(false);
        loadUsers();
      } else {
        throw new Error('Update failed');
      }
    } catch (error) {
      console.error('Error updating student:', error);
      toast({ title: t('message.error'), description: 'Failed to update student profile', variant: 'destructive' });
    }
  };

  const resetForm = () => {
    setCoAdminFormData({ username: '', password: '', phone: '' });
    setPermissions({
      can_manage_subjects: false,
      can_manage_chapters: false,
      can_manage_topics: false,
      can_manage_videos: false,
      can_manage_pdfs: false,
      can_manage_tests: false,
      can_view_users: false,
      can_view_doubts: false,
      can_answer_doubts: false,
      can_manage_jobs: false,
      can_manage_current_affairs: false,
      can_manage_social_links: false,
      can_manage_live_classes: false,
      can_manage_notifications: false,
      can_manage_formula_hub: false,
    });
    setEditingCoAdmin(null);
  };

  const handleDeleteStudent = async (studentId: string, studentName: string) => {
    if (!confirm(`Are you sure you want to delete student "${studentName}"? This will delete all their data including progress, bookmarks, and doubts.`)) {
      return;
    }

    const success = await deleteStudent(studentId);
    if (success) {
      toast({ title: t('message.success'), description: 'Student deleted successfully' });
      loadUsers();
    } else {
      toast({ 
        title: t('message.error'), 
        description: 'Failed to delete student',
        variant: 'destructive'
      });
    }
  };

  const handleDeleteCoAdmin = async (coAdminId: string, coAdminName: string) => {
    if (!confirm(`Are you sure you want to delete co-admin "${coAdminName}"? This will permanently remove their account and they will no longer be able to login.`)) {
      return;
    }

    const success = await deleteCoAdmin(coAdminId);
    if (success) {
      toast({ title: t('message.success'), description: 'Co-admin deleted successfully' });
      loadUsers();
    } else {
      toast({ 
        title: t('message.error'), 
        description: 'Failed to delete co-admin',
        variant: 'destructive'
      });
    }
  };

  // Only full admin can access this page
  if (currentUser?.role !== 'admin') {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <Card className="w-96">
            <CardHeader>
              <CardTitle>Access Denied</CardTitle>
              <CardDescription>Only full administrators can manage users.</CardDescription>
            </CardHeader>
          </Card>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => navigate(-1)} className="shrink-0">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold">{t('users.title')}</h1>
            <p className="text-muted-foreground">Manage students and co-administrators</p>
          </div>
        </div>

        <Tabs defaultValue="students" className="space-y-4">
          <TabsList>
            <TabsTrigger value="students">{t('users.students')}</TabsTrigger>
            <TabsTrigger value="coadmins">{t('users.coAdmins')}</TabsTrigger>
          </TabsList>

          {/* STUDENTS TAB */}
          <TabsContent value="students">
            <Card>
              <CardHeader>
                <CardTitle>{t('users.students')}</CardTitle>
                <CardDescription>View student information and learning analytics (Read-only)</CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <p>{t('common.loading')}</p>
                ) : users.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">No students found</p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{t('form.name')}</TableHead>
                        <TableHead>{t('form.phone')}</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>{t('users.learningTime')}</TableHead>
                        <TableHead>{t('users.dateJoined')}</TableHead>
                        <TableHead>{t('common.actions')}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {users.map((user) => (
                        <TableRow key={user.id}>
                          <TableCell className="font-medium">{user.username}</TableCell>
                          <TableCell>{user.phone || '-'}</TableCell>
                          <TableCell>
                            {user.city && user.state ? `${user.city}, ${user.state}` : (user.state || user.city || '-')}
                          </TableCell>
                          <TableCell>
                            {user.profile_completed ? (
                              <Badge variant="default" className="bg-success hover:bg-success/80">Completed</Badge>
                            ) : (
                              <Badge variant="outline" className="text-warning border-warning">Incomplete</Badge>
                            )}
                          </TableCell>
                          <TableCell>{formatLearningTime(user.total_learning_time_minutes || 0)}</TableCell>
                          <TableCell>{new Date(user.created_at).toLocaleDateString()}</TableCell>
                          <TableCell className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEditStudent(user)}
                            >
                              <Edit className="h-4 w-4 mr-1" />
                              Edit
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleDeleteStudent(user.id, user.username)}
                            >
                              <Trash2 className="h-4 w-4 mr-1" />
                              Delete
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>

            <Dialog open={studentDialogOpen} onOpenChange={setStudentDialogOpen}>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Edit Student Profile</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleUpdateStudent} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="s_username">{t('form.username')}</Label>
                    <Input
                      id="s_username"
                      value={studentFormData.username}
                      onChange={(e) => setStudentFormData({ ...studentFormData, username: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="s_phone">{t('form.phone')}</Label>
                    <Input
                      id="s_phone"
                      value={studentFormData.phone}
                      onChange={(e) => setStudentFormData({ ...studentFormData, phone: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="s_state">State</Label>
                      <Input
                        id="s_state"
                        value={studentFormData.state}
                        onChange={(e) => setStudentFormData({ ...studentFormData, state: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="s_city">City</Label>
                      <Input
                        id="s_city"
                        value={studentFormData.city}
                        onChange={(e) => setStudentFormData({ ...studentFormData, city: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="s_dob">Date of Birth</Label>
                    <Input
                      id="s_dob"
                      type="date"
                      value={studentFormData.dob}
                      onChange={(e) => setStudentFormData({ ...studentFormData, dob: e.target.value })}
                    />
                  </div>
                  <div className="flex items-center space-x-2 pt-2">
                    <Checkbox 
                      id="s_completed" 
                      checked={studentFormData.profile_completed}
                      onCheckedChange={(checked) => setStudentFormData({ ...studentFormData, profile_completed: !!checked })}
                    />
                    <Label htmlFor="s_completed" className="cursor-pointer">Profile Completed</Label>
                  </div>

                  <div className="flex justify-end gap-2 pt-4 border-t">
                    <Button type="button" variant="outline" onClick={() => setStudentDialogOpen(false)}>Cancel</Button>
                    <Button type="submit">Update Student</Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </TabsContent>

          {/* CO-ADMINS TAB */}
          <TabsContent value="coadmins">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>{t('users.coAdmins')}</CardTitle>
                    <CardDescription>Create and manage co-administrator accounts</CardDescription>
                  </div>
                  <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                    <DialogTrigger asChild>
                      <Button onClick={resetForm}>
                        <Plus className="h-4 w-4 mr-2" />
                        {t('users.createCoAdmin')}
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>{editingCoAdmin ? 'Edit Co-Admin' : t('users.createCoAdmin')}</DialogTitle>
                      </DialogHeader>
                      <form onSubmit={editingCoAdmin ? handleUpdateCoAdmin : handleCreateCoAdmin} className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="username">{t('form.username')}</Label>
                          <Input
                            id="username"
                            value={coAdminFormData.username}
                            onChange={(e) => setCoAdminFormData({ ...coAdminFormData, username: e.target.value })}
                            required
                            disabled={!!editingCoAdmin}
                          />
                        </div>
                        {!editingCoAdmin && (
                          <div className="space-y-2">
                            <Label htmlFor="password">{t('form.password')}</Label>
                            <Input
                              id="password"
                              type="password"
                              value={coAdminFormData.password}
                              onChange={(e) => setCoAdminFormData({ ...coAdminFormData, password: e.target.value })}
                              required
                            />
                          </div>
                        )}
                        <div className="space-y-2">
                          <Label htmlFor="phone">{t('form.phone')}</Label>
                          <Input
                            id="phone"
                            value={coAdminFormData.phone}
                            onChange={(e) => setCoAdminFormData({ ...coAdminFormData, phone: e.target.value })}
                          />
                        </div>
                        
                        <div className="space-y-3 pt-4 border-t">
                          <Label className="text-base font-semibold">{t('users.permissions')}</Label>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div className="flex items-center space-x-2">
                              <Checkbox
                                id="can_manage_subjects"
                                checked={permissions.can_manage_subjects}
                                onCheckedChange={(checked) => 
                                  setPermissions({ ...permissions, can_manage_subjects: checked as boolean })
                                }
                              />
                              <label htmlFor="can_manage_subjects" className="text-sm cursor-pointer">
                                {t('permissions.manageSubjects')}
                              </label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Checkbox
                                id="can_manage_chapters"
                                checked={permissions.can_manage_chapters}
                                onCheckedChange={(checked) => 
                                  setPermissions({ ...permissions, can_manage_chapters: checked as boolean })
                                }
                              />
                              <label htmlFor="can_manage_chapters" className="text-sm cursor-pointer">
                                {t('permissions.manageChapters')}
                              </label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Checkbox
                                id="can_manage_topics"
                                checked={permissions.can_manage_topics}
                                onCheckedChange={(checked) => 
                                  setPermissions({ ...permissions, can_manage_topics: checked as boolean })
                                }
                              />
                              <label htmlFor="can_manage_topics" className="text-sm cursor-pointer">
                                {t('permissions.manageTopics')}
                              </label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Checkbox
                                id="can_manage_videos"
                                checked={permissions.can_manage_videos}
                                onCheckedChange={(checked) => 
                                  setPermissions({ ...permissions, can_manage_videos: checked as boolean })
                                }
                              />
                              <label htmlFor="can_manage_videos" className="text-sm cursor-pointer">
                                {t('permissions.manageVideos')}
                              </label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Checkbox
                                id="can_manage_pdfs"
                                checked={permissions.can_manage_pdfs}
                                onCheckedChange={(checked) => 
                                  setPermissions({ ...permissions, can_manage_pdfs: checked as boolean })
                                }
                              />
                              <label htmlFor="can_manage_pdfs" className="text-sm cursor-pointer">
                                {t('permissions.managePdfs')}
                              </label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Checkbox
                                id="can_manage_tests"
                                checked={permissions.can_manage_tests}
                                onCheckedChange={(checked) => 
                                  setPermissions({ ...permissions, can_manage_tests: checked as boolean })
                                }
                              />
                              <label htmlFor="can_manage_tests" className="text-sm cursor-pointer">
                                {t('permissions.manageTests')}
                              </label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Checkbox
                                id="can_view_users"
                                checked={permissions.can_view_users}
                                onCheckedChange={(checked) => 
                                  setPermissions({ ...permissions, can_view_users: checked as boolean })
                                }
                              />
                              <label htmlFor="can_view_users" className="text-sm cursor-pointer">
                                {t('permissions.viewUsers')}
                              </label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Checkbox
                                id="can_view_doubts"
                                checked={permissions.can_view_doubts}
                                onCheckedChange={(checked) => 
                                  setPermissions({ ...permissions, can_view_doubts: checked as boolean })
                                }
                              />
                              <label htmlFor="can_view_doubts" className="text-sm cursor-pointer">
                                {t('permissions.viewDoubts')}
                              </label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Checkbox
                                id="can_answer_doubts"
                                checked={permissions.can_answer_doubts}
                                onCheckedChange={(checked) => 
                                  setPermissions({ ...permissions, can_answer_doubts: checked as boolean })
                                }
                              />
                              <label htmlFor="can_answer_doubts" className="text-sm cursor-pointer">
                                {t('permissions.answerDoubts')}
                              </label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Checkbox
                                id="can_manage_jobs"
                                checked={permissions.can_manage_jobs}
                                onCheckedChange={(checked) => 
                                  setPermissions({ ...permissions, can_manage_jobs: checked as boolean })
                                }
                              />
                              <label htmlFor="can_manage_jobs" className="text-sm cursor-pointer">
                                Manage Latest Jobs
                              </label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Checkbox
                                id="can_manage_current_affairs"
                                checked={permissions.can_manage_current_affairs}
                                onCheckedChange={(checked) => 
                                  setPermissions({ ...permissions, can_manage_current_affairs: checked as boolean })
                                }
                              />
                              <label htmlFor="can_manage_current_affairs" className="text-sm cursor-pointer">
                                Manage Current Affairs
                              </label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Checkbox
                                id="can_manage_social_links"
                                checked={permissions.can_manage_social_links}
                                onCheckedChange={(checked) => 
                                  setPermissions({ ...permissions, can_manage_social_links: checked as boolean })
                                }
                              />
                              <label htmlFor="can_manage_social_links" className="text-sm cursor-pointer">
                                Manage Social Links
                              </label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Checkbox
                                id="can_manage_live_classes"
                                checked={permissions.can_manage_live_classes}
                                onCheckedChange={(checked) => 
                                  setPermissions({ ...permissions, can_manage_live_classes: checked as boolean })
                                }
                              />
                              <label htmlFor="can_manage_live_classes" className="text-sm cursor-pointer">
                                Manage Live Classes
                              </label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Checkbox
                                id="can_manage_notifications"
                                checked={permissions.can_manage_notifications}
                                onCheckedChange={(checked) => 
                                  setPermissions({ ...permissions, can_manage_notifications: checked as boolean })
                                }
                              />
                              <label htmlFor="can_manage_notifications" className="text-sm cursor-pointer">
                                Manage Notifications
                              </label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Checkbox
                                id="can_manage_formula_hub"
                                checked={permissions.can_manage_formula_hub}
                                onCheckedChange={(checked) => 
                                  setPermissions({ ...permissions, can_manage_formula_hub: checked as boolean })
                                }
                              />
                              <label htmlFor="can_manage_formula_hub" className="text-sm cursor-pointer">
                                Manage Formula Hub
                              </label>
                            </div>
                          </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-4">
                          <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                            {t('common.cancel')}
                          </Button>
                          <Button type="submit">{editingCoAdmin ? 'Update' : t('common.create')}</Button>
                        </div>
                      </form>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <p>{t('common.loading')}</p>
                ) : coAdmins.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">No co-admins found</p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{t('form.username')}</TableHead>
                        <TableHead>{t('form.phone')}</TableHead>
                        <TableHead>{t('users.permissions')}</TableHead>
                        <TableHead>{t('users.dateJoined')}</TableHead>
                        <TableHead>{t('common.actions')}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {coAdmins.map((coAdmin) => (
                        <TableRow key={coAdmin.id}>
                          <TableCell className="font-medium">
                            <div className="flex items-center gap-2">
                              <Shield className="h-4 w-4 text-primary" />
                              {coAdmin.username}
                            </div>
                          </TableCell>
                          <TableCell>{coAdmin.phone || '-'}</TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-1">
                              {coAdmin.permissions?.can_manage_subjects && <Badge variant="outline" className="text-xs">Subjects</Badge>}
                              {coAdmin.permissions?.can_manage_chapters && <Badge variant="outline" className="text-xs">Chapters</Badge>}
                              {coAdmin.permissions?.can_manage_topics && <Badge variant="outline" className="text-xs">Topics</Badge>}
                              {coAdmin.permissions?.can_manage_videos && <Badge variant="outline" className="text-xs">Videos</Badge>}
                              {coAdmin.permissions?.can_manage_pdfs && <Badge variant="outline" className="text-xs">PDFs</Badge>}
                              {coAdmin.permissions?.can_manage_tests && <Badge variant="outline" className="text-xs">Tests</Badge>}
                              {coAdmin.permissions?.can_manage_jobs && <Badge variant="outline" className="text-xs">Jobs</Badge>}
                              {coAdmin.permissions?.can_manage_current_affairs && <Badge variant="outline" className="text-xs">Current Affairs</Badge>}
                              {coAdmin.permissions?.can_manage_social_links && <Badge variant="outline" className="text-xs">Social Links</Badge>}
                              {coAdmin.permissions?.can_view_users && <Badge variant="outline" className="text-xs">View Users</Badge>}
                              {coAdmin.permissions?.can_view_doubts && <Badge variant="outline" className="text-xs">View Doubts</Badge>}
                              {coAdmin.permissions?.can_answer_doubts && <Badge variant="outline" className="text-xs">Answer Doubts</Badge>}
                            </div>
                          </TableCell>
                          <TableCell>{new Date(coAdmin.created_at).toLocaleDateString()}</TableCell>
                          <TableCell className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEditCoAdmin(coAdmin)}
                            >
                              <Edit className="h-4 w-4 mr-1" />
                              Edit
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleDeleteCoAdmin(coAdmin.id, coAdmin.username)}
                            >
                              <Trash2 className="h-4 w-4 mr-1" />
                              Remove
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}
