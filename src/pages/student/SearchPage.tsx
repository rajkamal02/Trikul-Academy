import { useState } from 'react';
import { StudentLayout } from '@/components/layouts/StudentLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { searchContent } from '@/db/api';
import type { Subject, Chapter, Topic } from '@/types/types';
import { Search as SearchIcon, BookOpen, FolderOpen, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{
    subjects: Subject[];
    chapters: Chapter[];
    topics: Topic[];
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    const data = await searchContent(query);
    setResults(data);
    setLoading(false);
  };

  const totalResults = results
    ? results.subjects.length + results.chapters.length + results.topics.length
    : 0;

  return (
    <StudentLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <SearchIcon className="h-8 w-8 text-primary" />
            Search Content
          </h1>
          <p className="text-muted-foreground">Find subjects, chapters, and topics</p>
        </div>

        <Card>
          <CardContent className="pt-6">
            <form onSubmit={handleSearch} className="flex gap-2">
              <Input
                type="text"
                placeholder="Search for topics, subjects, or chapters..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="flex-1"
              />
              <Button type="submit" disabled={loading}>
                {loading ? 'Searching...' : 'Search'}
              </Button>
            </form>
          </CardContent>
        </Card>

        {results && (
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold mb-2">
                Search Results ({totalResults})
              </h2>
            </div>

            {results.subjects.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-primary" />
                    Subjects ({results.subjects.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {results.subjects.map((subject) => (
                    <div
                      key={subject.id}
                      className="p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors cursor-pointer"
                      onClick={() => navigate('/student/browse')}
                    >
                      <p className="font-medium">{subject.title}</p>
                      {subject.description && (
                        <p className="text-xs text-muted-foreground line-clamp-1">
                          {subject.description}
                        </p>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {results.chapters.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FolderOpen className="h-5 w-5 text-secondary" />
                    Chapters ({results.chapters.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {results.chapters.map((chapter) => (
                    <div
                      key={chapter.id}
                      className="p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors cursor-pointer"
                      onClick={() => navigate('/student/browse')}
                    >
                      <p className="font-medium">{chapter.title}</p>
                      {chapter.description && (
                        <p className="text-xs text-muted-foreground line-clamp-1">
                          {chapter.description}
                        </p>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {results.topics.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-info" />
                    Topics ({results.topics.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {results.topics.map((topic) => (
                    <div
                      key={topic.id}
                      className="p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors cursor-pointer"
                      onClick={() => navigate(`/student/topic/${topic.id}`)}
                    >
                      <p className="font-medium">{topic.title}</p>
                      {topic.description && (
                        <p className="text-xs text-muted-foreground line-clamp-1">
                          {topic.description}
                        </p>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {totalResults === 0 && (
              <Card>
                <CardContent className="py-12 text-center">
                  <p className="text-muted-foreground">No results found for "{query}"</p>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </StudentLayout>
  );
}
