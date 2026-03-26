import React, { useEffect, useState } from 'react';
import { AdminLayout } from '@/components/layouts/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Plus, Trash2, Eye } from 'lucide-react';
import { supabase } from '@/db/supabase';
import { useNavigate } from 'react-router-dom';

interface Test {
  id: string;
  topic_id: string;
  title_en: string;
  title_hi: string;
  duration_minutes: number;
  is_enabled: boolean;
  created_at: string;
  topics?: {
    title: string;
    chapters?: {
      title: string;
      subjects?: {
        title: string;
      };
    };
  };
}

export default function TestsManagement() {
  const [tests, setTests] = useState<Test[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    loadTests();
  }, []);

  const loadTests = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('tests')
      .select(`
        *,
        topics (
          title,
          chapters (
            title,
            subjects (
              title
            )
          )
        )
      `)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error loading tests:', error);
      toast({
        title: 'Error',
        description: 'Failed to load tests',
        variant: 'destructive',
      });
    } else {
      setTests(data || []);
    }
    setLoading(false);
  };

  const handleDelete = async (testId: string) => {
    if (!confirm('Are you sure you want to delete this test? All questions will be deleted.')) {
      return;
    }

    const { error } = await supabase.from('tests').delete().eq('id', testId);

    if (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete test',
        variant: 'destructive',
      });
    } else {
      toast({
        title: 'Success',
        description: 'Test deleted successfully',
      });
      loadTests();
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Tests Management</h1>
            <p className="text-muted-foreground">Manage MCQ tests and questions</p>
          </div>
          <Button onClick={() => navigate('/admin/tests/create')}>
            <Plus className="h-4 w-4 mr-2" />
            Create New Test
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All Tests</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p>Loading tests...</p>
            ) : tests.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No tests found</p>
                <Button className="mt-4" onClick={() => navigate('/admin/tests/create')}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Test
                </Button>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Test Name</TableHead>
                    <TableHead>Topic</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tests.map((test) => (
                    <TableRow key={test.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{test.title_en}</p>
                          <p className="text-sm text-muted-foreground">{test.title_hi}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="text-sm">{test.topics?.title}</p>
                          {test.topics?.chapters?.subjects?.title && (
                            <p className="text-xs text-muted-foreground">
                              {test.topics.chapters.subjects.title}
                            </p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{test.duration_minutes} min</TableCell>
                      <TableCell>
                        <Badge variant={test.is_enabled ? 'default' : 'secondary'}>
                          {test.is_enabled ? 'Active' : 'Disabled'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {new Date(test.created_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => navigate(`/admin/tests/${test.id}/results`)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDelete(test.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
