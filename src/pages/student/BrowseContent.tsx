import { useEffect, useState, useMemo } from 'react';
import { StudentLayout } from '@/components/layouts/StudentLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { ContentFilter, FilterState } from '@/components/common/ContentFilter';
import { getAllSubjects, getChaptersBySubject, getTopicsByChapter } from '@/db/api';
import type { Subject, Chapter, Topic } from '@/types/types';
import { BookOpen, ChevronRight, SearchX } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function BrowseContent() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [allTopics, setAllTopics] = useState<Topic[]>([]);
  const [chaptersMap, setChaptersMap] = useState<Record<string, Chapter[]>>({});
  const [topicsMap, setTopicsMap] = useState<Record<string, Topic[]>>({});
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    subject: 'all',
    topic: 'all',
    category: 'all',
    sort: 'newest',
  });
  const navigate = useNavigate();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const subjectsData = await getAllSubjects();
    const enabledSubjects = subjectsData.filter(s => s.is_enabled);
    setSubjects(enabledSubjects);

    const chaptersData: Record<string, Chapter[]> = {};
    const topicsData: Record<string, Topic[]> = {};
    const topicsArray: Topic[] = [];

    for (const subject of enabledSubjects) {
      const chapters = await getChaptersBySubject(subject.id);
      const enabledChapters = chapters.filter(c => c.is_enabled);
      chaptersData[subject.id] = enabledChapters;

      for (const chapter of enabledChapters) {
        const topics = await getTopicsByChapter(chapter.id);
        const enabledTopics = topics.filter(t => t.is_enabled);
        topicsData[chapter.id] = enabledTopics;
        topicsArray.push(...enabledTopics);
      }
    }

    setAllTopics(topicsArray);
    setChaptersMap(chaptersData);
    setTopicsMap(topicsData);
    setLoading(false);
  };

  const filteredTopics = useMemo(() => {
    let result = [...allTopics];

    // Filter by search
    if (filters.search) {
      const query = filters.search.toLowerCase();
      result = result.filter(t => 
        t.title.toLowerCase().includes(query) || 
        t.description?.toLowerCase().includes(query)
      );
    }

    // Filter by subject
    if (filters.subject !== 'all') {
      // Find chapters for this subject and filter topics belonging to those chapters
      const chapters = chaptersMap[filters.subject] || [];
      const chapterIds = chapters.map(c => c.id);
      result = result.filter(t => chapterIds.includes(t.chapter_id));
    }

    // Filter by topic
    if (filters.topic !== 'all') {
      result = result.filter(t => t.id === filters.topic);
    }

    // Filter by category (requires data in topic, but for now we mock based on description or just filter if it exists)
    if (filters.category !== 'all') {
      // Assuming topic might have a type/category field in future, for now just filter if description mentions it
      const cat = filters.category.toLowerCase();
      result = result.filter(t => 
        t.title.toLowerCase().includes(cat) || 
        t.description?.toLowerCase().includes(cat)
      );
    }

    // Sorting
    result.sort((a, b) => {
      switch (filters.sort) {
        case 'alphabetical':
          return a.title.localeCompare(b.title);
        case 'oldest':
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        case 'newest':
        default:
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
    });

    return result;
  }, [allTopics, filters, chaptersMap]);

  const isFiltering = filters.search || filters.subject !== 'all' || filters.topic !== 'all' || filters.category !== 'all';

  return (
    <StudentLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Browse Content</h1>
            <p className="text-muted-foreground">Explore all available study materials</p>
          </div>
        </div>

        <ContentFilter 
          onFilterChange={setFilters} 
          subjects={subjects.map(s => ({ id: s.id, title: s.title }))}
          topics={allTopics.slice(0, 100).map(t => ({ id: t.id, title: t.title }))} // Limiting topic list for dropdown
        />

        {loading ? (
          <p>Loading...</p>
        ) : isFiltering ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Search Results ({filteredTopics.length})</h2>
              {filteredTopics.length > 0 && <p className="text-sm text-muted-foreground">Sorted by {filters.sort}</p>}
            </div>
            {filteredTopics.length === 0 ? (
              <Card>
                <CardContent className="py-20 text-center flex flex-col items-center gap-4">
                  <SearchX className="h-12 w-12 text-muted-foreground" />
                  <div className="space-y-1">
                    <p className="text-lg font-bold">No results found</p>
                    <p className="text-sm text-muted-foreground">Try adjusting your filters or search keywords</p>
                  </div>
                  <Button variant="outline" onClick={() => setFilters({
                    search: '',
                    subject: 'all',
                    topic: 'all',
                    category: 'all',
                    sort: 'newest',
                  })}>Clear All Filters</Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredTopics.map((topic) => (
                  <Card 
                    key={topic.id} 
                    className="hover:border-primary transition-all hover:shadow-md cursor-pointer group"
                    onClick={() => navigate(`/student/topic/${topic.id}`)}
                  >
                    <CardHeader>
                      <CardTitle className="text-lg line-clamp-1">{topic.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-4 h-10">
                        {topic.description || 'No description available'}
                      </p>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase font-bold text-primary px-2 py-1 rounded bg-primary/10">Study Topic</span>
                        <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        ) : subjects.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">No content available yet</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {subjects.map((subject) => (
              <Card key={subject.id}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-primary" />
                    {subject.title}
                  </CardTitle>
                  {subject.description && (
                    <p className="text-sm text-muted-foreground">{subject.description}</p>
                  )}
                </CardHeader>
                <CardContent>
                  {chaptersMap[subject.id]?.length > 0 ? (
                    <Accordion type="multiple" className="w-full">
                      {chaptersMap[subject.id].map((chapter) => (
                        <AccordionItem key={chapter.id} value={chapter.id}>
                          <AccordionTrigger className="hover:no-underline">
                            <div className="flex items-center gap-2">
                              <span className="font-medium">{chapter.title}</span>
                              {topicsMap[chapter.id]?.length > 0 && (
                                <span className="text-xs text-muted-foreground">
                                  ({topicsMap[chapter.id].length} topics)
                                </span>
                              )}
                            </div>
                          </AccordionTrigger>
                          <AccordionContent>
                            {topicsMap[chapter.id]?.length > 0 ? (
                              <div className="space-y-2 pl-4">
                                {topicsMap[chapter.id].map((topic) => (
                                  <div
                                    key={topic.id}
                                    className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors cursor-pointer"
                                    onClick={() => navigate(`/student/topic/${topic.id}`)}
                                  >
                                    <div>
                                      <p className="font-medium">{topic.title}</p>
                                      {topic.description && (
                                        <p className="text-xs text-muted-foreground line-clamp-1">
                                          {topic.description}
                                        </p>
                                      )}
                                    </div>
                                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="text-sm text-muted-foreground pl-4">No topics available</p>
                            )}
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  ) : (
                    <p className="text-sm text-muted-foreground">No chapters available</p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </StudentLayout>
  );
}
