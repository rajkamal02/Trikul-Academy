import React, { useState } from 'react';
import { Search, Filter, ChevronDown, ChevronUp, SortAsc, Clock, Calendar, BookOpen, Star } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { VoiceInput } from '@/components/ui/voice-input';
import { useLanguage } from '@/contexts/LanguageContext';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';

export interface FilterState {
  search: string;
  subject: string;
  topic: string;
  category: string;
  sort: string;
}

interface ContentFilterProps {
  onFilterChange: (filters: FilterState) => void;
  subjects?: { id: string; title: string }[];
  topics?: { id: string; title: string }[];
  categories?: { id: string; title: string }[];
  className?: string;
}

export function ContentFilter({
  onFilterChange,
  subjects = [],
  topics = [],
  categories = [
    { id: 'all', title: 'All Categories' },
    { id: 'notes', title: 'Notes' },
    { id: 'videos', title: 'Videos' },
    { id: 'tests', title: 'Practice Tests' },
    { id: 'formulas', title: 'Formula Sheets' },
  ],
  className,
}: ContentFilterProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    subject: 'all',
    topic: 'all',
    category: 'all',
    sort: 'newest',
  });

  const { language } = useLanguage();

  const handleFilterChange = (key: keyof FilterState, value: string) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const handleVoiceTranscript = (text: string) => {
    handleFilterChange('search', text);
  };

  return (
    <div className={cn("space-y-4 w-full bg-card p-4 rounded-xl border shadow-sm", className)}>
      <div className="flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full flex items-center gap-2">
          <div className="relative flex-grow">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by keyword or topic name..."
              className="pl-10 h-11 w-full"
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
            />
          </div>
          <VoiceInput 
            onTranscript={handleVoiceTranscript} 
            language={language === 'hi' ? 'hi-IN' : 'en-IN'} 
            className="h-11 w-11 shrink-0"
          />
        </div>
        
        <div className="flex gap-2 w-full md:w-auto">
          <Button 
            variant="outline" 
            className="md:hidden flex-1 gap-2 h-11"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            <Filter className="h-4 w-4" />
            Filters
            {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
          
          <div className="hidden md:flex gap-3 items-center">
            <Select value={filters.sort} onValueChange={(v) => handleFilterChange('sort', v)}>
              <SelectTrigger className="w-[180px] h-11">
                <SelectValue placeholder="Sort By" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4" /> Newest Uploaded
                  </div>
                </SelectItem>
                <SelectItem value="oldest">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" /> Oldest Uploaded
                  </div>
                </SelectItem>
                <SelectItem value="popular">
                  <div className="flex items-center gap-2">
                    <Star className="h-4 w-4" /> Most Popular
                  </div>
                </SelectItem>
                <SelectItem value="alphabetical">
                  <div className="flex items-center gap-2">
                    <SortAsc className="h-4 w-4" /> Alphabetical (A-Z)
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className={cn(
        "grid grid-cols-1 md:grid-cols-4 gap-4 pt-2 border-t md:border-t-0 md:pt-0",
        isExpanded ? "grid" : "hidden md:grid"
      )}>
        <div className="space-y-2">
          <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Subject</label>
          <Select value={filters.subject} onValueChange={(v) => handleFilterChange('subject', v)}>
            <SelectTrigger className="h-10">
              <SelectValue placeholder="All Subjects" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Subjects</SelectItem>
              {subjects.map(s => (
                <SelectItem key={s.id} value={s.id}>{s.title}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Topic</label>
          <Select value={filters.topic} onValueChange={(v) => handleFilterChange('topic', v)}>
            <SelectTrigger className="h-10">
              <SelectValue placeholder="All Topics" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Topics</SelectItem>
              {topics.map(t => (
                <SelectItem key={t.id} value={t.id}>{t.title}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Category</label>
          <Select value={filters.category} onValueChange={(v) => handleFilterChange('category', v)}>
            <SelectTrigger className="h-10">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              {categories.map(c => (
                <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2 md:hidden">
          <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Sort By</label>
          <Select value={filters.sort} onValueChange={(v) => handleFilterChange('sort', v)}>
            <SelectTrigger className="h-10">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest Uploaded</SelectItem>
              <SelectItem value="oldest">Oldest Uploaded</SelectItem>
              <SelectItem value="popular">Most Popular</SelectItem>
              <SelectItem value="alphabetical">Alphabetical (A-Z)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}
