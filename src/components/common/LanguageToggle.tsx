import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Globe } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export function LanguageToggle() {
  const { language, setLanguage, t } = useLanguage();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="gap-2 px-3 h-9 transition-all hover:bg-primary/10"
        >
          <Globe className="h-4 w-4" />
          <span className="hidden sm:inline">
            {language === 'en' ? 'English' : language === 'hi' ? 'हिंदी' : 'Hinglish'}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-32">
        <DropdownMenuItem 
          onClick={() => setLanguage('en')}
          className={language === 'en' ? 'bg-primary/10 font-bold' : ''}
        >
          English
        </DropdownMenuItem>
        <DropdownMenuItem 
          onClick={() => setLanguage('hi')}
          className={language === 'hi' ? 'bg-primary/10 font-bold' : ''}
        >
          हिंदी
        </DropdownMenuItem>
        <DropdownMenuItem 
          onClick={() => setLanguage('hinglish')}
          className={language === 'hinglish' ? 'bg-primary/10 font-bold' : ''}
        >
          Hinglish
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
