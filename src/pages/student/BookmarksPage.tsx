import { useEffect, useState } from 'react';
import { StudentLayout } from '@/components/layouts/StudentLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { getBookmarksByUser } from '@/db/api';
import { useAuth } from '@/contexts/AuthContext';
import type { TopicWithContent } from '@/types/types';
import { Bookmark, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function BookmarksPage() {
  const { user } = useAuth();
  const [bookmarks, setBookmarks] = useState<TopicWithContent[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      loadBookmarks();
    }
  }, [user]);

  const loadBookmarks = async () => {
    if (!user) return;
    setLoading(true);
    const data = await getBookmarksByUser(user.id);
    setBookmarks(data);
    setLoading(false);
  };

  return (
    <StudentLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Bookmark className="h-8 w-8 text-primary" />
            My Bookmarks
          </h1>
          <p className="text-muted-foreground">Your saved topics for quick access</p>
        </div>

        {loading ? (
          <p>Loading...</p>
        ) : bookmarks.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Bookmark className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground mb-4">No bookmarks yet</p>
              <Button onClick={() => navigate('/student/browse')}>
                Browse Content
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {bookmarks.map((topic) => (
              <Card
                key={topic.id}
                className="hover:shadow-hover transition-shadow cursor-pointer"
                onClick={() => navigate(`/student/topic/${topic.id}`)}
              >
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>{topic.title}</span>
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                  </CardTitle>
                </CardHeader>
                {topic.description && (
                  <CardContent>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {topic.description}
                    </p>
                  </CardContent>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>
    </StudentLayout>
  );
}
