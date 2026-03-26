import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { Calendar, Clock, Sun } from 'lucide-react';
import { useAppTheme } from '@/contexts/ThemeContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent } from '@/components/ui/card';

export function DateTimeDisplay() {
  const [time, setTime] = useState(new Date());
  const { settings } = useAppTheme();
  const { t } = useLanguage();

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const Box = ({ icon: Icon, label, value }: { icon: any, label: string, value: string }) => (
    <Card className="flex-1 min-w-[140px] overflow-hidden border-2 border-primary/20 hover:border-primary transition-all shadow-md bg-card/50 backdrop-blur-sm">
      <CardContent className="p-4 flex flex-col items-center justify-center text-center space-y-1">
        <div className="flex items-center gap-2 text-primary/70">
          <Icon className="h-4 w-4" />
          <span className="text-[10px] font-black uppercase tracking-widest">
            {label}
          </span>
        </div>
        <div className="text-xl md:text-2xl font-black tracking-tighter text-foreground">
          {value}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="flex flex-col md:flex-row gap-4 w-full animate-in fade-in slide-in-from-top-4 duration-500">
      <Box 
        icon={Calendar} 
        label={t('common.currentDate')} 
        value={format(time, 'MMMM d, yyyy')} 
      />
      <Box 
        icon={Clock} 
        label={t('common.currentTime')} 
        value={format(time, 'HH:mm:ss')} 
      />
      <Box 
        icon={Sun} 
        label={t('common.dayName')} 
        value={format(time, 'EEEE')} 
      />
    </div>
  );
}
