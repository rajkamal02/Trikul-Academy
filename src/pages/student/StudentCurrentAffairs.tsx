import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Calendar, MessageCircle, SearchX } from 'lucide-react';
import { getEnabledCurrentAffairs } from '@/db/api';
import type { DailyCurrentAffair } from '@/types/types';
import { format, isToday, isYesterday, formatDistanceToNow } from 'date-fns';
import { BackButton } from '@/components/common/BackButton';
import { ContentFilter, FilterState } from '@/components/common/ContentFilter';

export default function StudentCurrentAffairs() {
  const [affairs, setAffairs] = useState<DailyCurrentAffair[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    subject: 'all',
    topic: 'all',
    category: 'all',
    sort: 'newest',
  });

  useEffect(() => {
    loadAffairs();
  }, []);

  const loadAffairs = async () => {
    setLoading(true);
    const data = await getEnabledCurrentAffairs(200);
    setAffairs(data);
    setLoading(false);
  };

  const filteredAffairs = useMemo(() => {
    let result = [...affairs];

    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(a => a.title.toLowerCase().includes(q) || a.content.toLowerCase().includes(q));
    }

    // Sort
    result.sort((a, b) => {
      switch (filters.sort) {
        case 'alphabetical':
          return a.title.localeCompare(b.title);
        case 'oldest':
          return new Date(a.posted_at).getTime() - new Date(b.posted_at).getTime();
        case 'newest':
        default:
          return new Date(b.posted_at).getTime() - new Date(a.posted_at).getTime();
      }
    });

    return result;
  }, [affairs, filters]);

  const formatDate = (dateString: string) => {
    if (!dateString) return 'Unknown date';
    
    try {
      const date = new Date(dateString);
      
      // Validate date
      if (isNaN(date.getTime())) {
        return 'Invalid date';
      }

      if (isToday(date)) {
        return `Today, ${format(date, 'h:mm a')}`;
      }
      if (isYesterday(date)) {
        return `Yesterday, ${format(date, 'h:mm a')}`;
      }
      return format(date, 'MMM d, yyyy h:mm a');
    } catch (error) {
      console.error('Error formatting date:', dateString, error);
      return 'Invalid date';
    }
  };

  const groupByDate = (affairsList: DailyCurrentAffair[]) => {
    const groups: Record<string, DailyCurrentAffair[]> = {};
    
    for (const affair of affairsList) {
      // Validate date before processing
      if (!affair.posted_at) {
        console.warn('Missing posted_at for affair:', affair.id);
        continue;
      }

      try {
        const date = new Date(affair.posted_at);
        
        // Check if date is valid
        if (isNaN(date.getTime())) {
          console.warn('Invalid date for affair:', affair.id, affair.posted_at);
          continue;
        }

        const dateKey = format(date, 'yyyy-MM-dd');
        
        if (!groups[dateKey]) {
          groups[dateKey] = [];
        }
        groups[dateKey].push(affair);
      } catch (error) {
        console.error('Error processing date for affair:', affair.id, error);
      }
    }
    
    return groups;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const groupedAffairs = groupByDate(filteredAffairs);
  const dateKeys = Object.keys(groupedAffairs).sort((a, b) => b.localeCompare(a));

  return (
    <div className="container mx-auto p-4 xl:p-6 max-w-4xl">
      <BackButton to="/student" label="Back to Dashboard" />
      
      <div className="mb-6">
        <h1 className="text-2xl xl:text-3xl font-bold flex items-center gap-2">
          <MessageCircle className="h-6 w-6 xl:h-8 xl:w-8" />
          Daily Current Affairs
        </h1>
        <p className="text-sm xl:text-base text-muted-foreground mt-1">
          Stay updated with daily news and updates
        </p>
      </div>

      <div className="mb-8">
        <ContentFilter 
            onFilterChange={setFilters}
            categories={[
              { id: 'all', title: 'All Updates' },
              { id: 'news', title: 'News' },
              { id: 'alerts', title: 'Exam Alerts' },
            ]}
        />
      </div>

      {filteredAffairs.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-20">
            <SearchX className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground mb-2">No updates found matching your search</p>
            <button className="text-primary font-bold hover:underline" onClick={() => setFilters({
                search: '',
                subject: 'all',
                topic: 'all',
                category: 'all',
                sort: 'newest',
            })}>Clear Filters</button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {dateKeys.map((dateKey) => {
            const date = new Date(dateKey);
            const dateLabel = isToday(date)
              ? 'Today'
              : isYesterday(date)
                ? 'Yesterday'
                : format(date, 'MMMM d, yyyy');

            return (
              <div key={dateKey} className="space-y-3">
                <div className="sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 py-2">
                  <div className="flex items-center gap-2">
                    <div className="h-px flex-1 bg-border" />
                    <span className="text-xs xl:text-sm font-medium text-muted-foreground px-3 py-1 bg-muted rounded-full">
                      {dateLabel}
                    </span>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                </div>

                <div className="space-y-3">
                  {groupedAffairs[dateKey].map((affair) => (
                    <Card key={affair.id} className="overflow-hidden hover:shadow-md transition-shadow border-2 hover:border-primary">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base xl:text-lg">{affair.title}</CardTitle>
                        <CardDescription className="flex items-center gap-1 text-xs">
                          <Calendar className="h-3 w-3" />
                          {formatDate(affair.posted_at)}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <p className="text-sm xl:text-base whitespace-pre-wrap leading-relaxed">
                          {affair.content}
                        </p>
                        {affair.image_url && (
                          <div className="rounded-lg overflow-hidden bg-muted">
                            <img
                              src={affair.image_url}
                              alt={affair.title}
                              className="w-full h-auto max-h-96 object-contain"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                              }}
                            />
                          </div>
                        )}
                        {affair.images && affair.images.length > 0 && (
                          <div className="grid grid-cols-2 gap-2">
                            {affair.images.map((imageUrl, idx) => (
                              <div key={idx} className="rounded-lg overflow-hidden bg-muted">
                                <img
                                  src={imageUrl}
                                  alt={`${affair.title} - Image ${idx + 1}`}
                                  className="w-full h-auto max-h-48 object-cover"
                                  onError={(e) => {
                                    e.currentTarget.style.display = 'none';
                                  }}
                                />
                              </div>
                            ))}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {filteredAffairs.length > 0 && (
        <div className="mt-8 text-center">
          <p className="text-xs text-muted-foreground">
            Showing {filteredAffairs.length} updates
          </p>
        </div>
      )}
    </div>
  );
}
