import { ReactNode, useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useAppTheme } from '@/contexts/ThemeContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { LanguageToggle } from '@/components/common/LanguageToggle';
import { HeaderCalculator } from '@/components/calculator/HeaderCalculator';
import { DraggableCalculator } from '@/components/calculator/DraggableCalculator';
import { SecurityMonitor } from '@/components/security/SecurityMonitor';
import {
  LayoutDashboard,
  BookOpen,
  Bookmark,
  MessageCircleQuestion,
  LogOut,
  Menu,
  GraduationCap,
  FileQuestion,
  User,
  Briefcase,
  Video,
  Bell,
  Settings,
  Trophy,
  CreditCard,
  ArrowLeft,
} from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { getUnreadNotificationCount } from '@/db/api';

interface StudentLayoutProps {
  children: ReactNode;
}

export function StudentLayout({ children }: StudentLayoutProps) {
  const { profile, signOut } = useAuth();
  const { t } = useLanguage();
  const { settings, websiteSettings } = useAppTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const sidebarSide = settings?.sidebar_position === 'right' ? 'right' : 'left';

  const navigationItems = [
    { name: t('nav.dashboard'), href: '/student', icon: LayoutDashboard },
    { name: t('nav.browse'), href: '/student/browse', icon: BookOpen, flag: 'enable_browse_module' },
    { name: 'Mock Tests', href: '/student/mock-tests', icon: Trophy, flag: 'enable_tests_module' },
    { name: t('nav.tests'), href: '/student/tests', icon: FileQuestion, flag: 'enable_tests_module' },
    { name: t('nav.courses'), href: '/student/courses', icon: GraduationCap, flag: 'enable_courses_module' },
    { name: 'My Courses', href: '/student/my-courses', icon: Video, flag: 'enable_courses_module' },
    { name: t('nav.formula'), href: '/student/formula-hub', icon: GraduationCap, flag: 'enable_formula_hub_module' },
    { name: 'Latest Jobs', href: '/student/jobs', icon: Briefcase, flag: 'enable_govt_jobs_module' },
    { name: 'Live Classes', href: '/student/live-classes', icon: Video, flag: 'enable_live_classes_module' },
    { name: t('nav.currentAffairs'), href: '/student/current-affairs', icon: MessageCircleQuestion, flag: 'enable_current_affairs_module' },
    { name: t('nav.socialLinks'), href: '/student/social-links', icon: User, flag: 'enable_social_links_module' },
    { name: t('nav.notifications'), href: '/student/notifications', icon: Bell, showBadge: true },
    { name: t('nav.bookmarks'), href: '/student/bookmarks', icon: Bookmark },
    { name: t('nav.doubts'), href: '/student/ask-doubt', icon: MessageCircleQuestion },
    { name: t('nav.hr'), href: '/student/hr', icon: CreditCard, role: 'co-admin' },
  ];

  useEffect(() => {
    if (profile?.id) {
      loadUnreadCount();
      // Refresh count every 30 seconds
      const interval = setInterval(loadUnreadCount, 30000);
      return () => {
        clearInterval(interval);
      };
    }
  }, [profile?.id]);

  const loadUnreadCount = async () => {
    if (!profile?.id) return;
    const count = await getUnreadNotificationCount(profile.id);
    setUnreadCount(count);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const filteredNavigation = navigationItems.filter(item => {
    // Check role if specified
    if (item.role && profile?.role !== item.role) return false;
    
    // Check feature flag
    if (!item.flag) return true;
    const val = websiteSettings[item.flag];
    return val === 'true' || val === undefined;
  });

  const isCalculatorEnabled = websiteSettings['enable_calculator_module'] === 'true' || websiteSettings['enable_calculator_module'] === undefined;

  const NavLinks = () => (
    <>
      {filteredNavigation.map((item) => {
        const isActive = location.pathname === item.href;
        return (
          <Link
            key={item.name}
            to={item.href}
            className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors relative ${
              isActive
                ? 'bg-primary text-primary-foreground font-bold'
                : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
            }`}
            onClick={() => setMobileMenuOpen(false)}
          >
            <item.icon className="h-5 w-5" />
            <span className="flex-1">{item.name}</span>
            {item.showBadge && unreadCount > 0 && (
              <Badge variant="destructive" className="h-5 min-w-5 px-1.5 text-xs">
                {unreadCount > 99 ? '99+' : unreadCount}
              </Badge>
            )}
          </Link>
        );
      })}
    </>
  );

  return (
    <div className={`flex min-h-screen w-full bg-background transition-all duration-300 ${sidebarSide === 'right' ? 'flex-row-reverse' : 'flex-row'}`}>
      <SecurityMonitor />
      <DraggableCalculator />
      {/* Desktop Sidebar */}
      <aside className={`hidden lg:block w-72 bg-sidebar shrink-0 overflow-y-auto ${sidebarSide === 'right' ? 'border-l' : 'border-r'}`}>
        <div className="flex flex-col h-full">
          <div className="p-6 border-b border-sidebar-border">
            <Link to="/student" className="flex items-center gap-3">
              {settings?.logo_url ? (
                <img src={settings.logo_url} alt="Logo" className="h-10 w-10 object-contain" />
              ) : (
                <GraduationCap className="h-10 w-10 text-primary" />
              )}
              <div className="flex-1 overflow-hidden">
                <h1 className="text-xl font-bold text-sidebar-foreground truncate" style={{ fontFamily: settings?.font_family || 'Inter' }}>
                  {settings?.brand_name || 'TRIKOL ACADEMY'}
                </h1>
                <p className="text-[10px] text-sidebar-foreground/70 uppercase tracking-wider truncate">
                  {settings?.tagline || 'STUDY STRATEGY SUCCESS'}
                </p>
              </div>
            </Link>
          </div>

          <nav className="flex-1 p-4 space-y-1">
            <NavLinks />
          </nav>

          <div className="p-4 border-t border-sidebar-border space-y-2">
            <Link 
              to="/student/profile" 
              className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-sidebar-accent transition-colors"
            >
              <Avatar className="h-10 w-10">
                <AvatarImage src={profile?.avatar_url || ''} alt={profile?.username} />
                <AvatarFallback>
                  {profile?.username ? getInitials(profile.username) : <User className="h-5 w-5" />}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-sidebar-foreground truncate">{profile?.username}</p>
                <p className="text-xs text-sidebar-foreground/70">Student</p>
              </div>
              <Settings className="h-4 w-4 text-sidebar-foreground/70" />
            </Link>
            {profile?.role === 'admin' && (
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => navigate('/admin')}
              >
                <Settings className="h-4 w-4 mr-2" />
                Admin Panel
              </Button>
            )}
            <Button
              variant="outline"
              className="w-full justify-start"
              onClick={handleSignOut}
            >
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </div>

          <div className="p-4 border-t border-sidebar-border bg-destructive/5">
            <p className="text-[10px] font-black text-destructive text-center uppercase tracking-tighter leading-tight">
              Screen recording and screenshots are strictly prohibited.
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header Bar */}
        <header className="h-16 border-b flex items-center justify-between px-6 bg-header sticky top-0 z-30 transition-colors duration-300">
          <div className="lg:hidden flex items-center gap-2">
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side={sidebarSide} className="w-72 p-0 bg-sidebar border-r-sidebar-border">
                <div className="p-6 border-b border-sidebar-border">
                  <div className="flex items-center gap-3 mb-6">
                    {settings?.logo_url ? (
                      <img src={settings.logo_url} alt="Logo" className="h-8 w-8 object-contain" />
                    ) : (
                      <GraduationCap className="h-8 w-8 text-primary" />
                    )}
                    <h1 className="text-lg font-bold text-sidebar-foreground truncate" style={{ fontFamily: settings?.font_family }}>
                      {settings?.brand_name || 'TRIKOL ACADEMY'}
                    </h1>
                  </div>
                  <NavLinks />
                  
                  <div className="mt-8 p-4 bg-destructive/5 rounded-lg border border-destructive/10">
                    <p className="text-[10px] font-black text-destructive text-center uppercase tracking-tighter leading-tight">
                      Screen recording prohibited
                    </p>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
            
            {location.pathname !== '/student' && (
              <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="h-8 w-8 hover:bg-accent/50">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            )}
            
            <h1 className="text-lg font-bold truncate max-w-[120px]">{settings?.brand_name || 'TRIKOL ACADEMY'}</h1>
          </div>
          
          <div className="hidden lg:flex items-center gap-4">
            {location.pathname !== '/student' && (
              <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="hover:bg-accent/50 h-9 w-9">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            )}
            <h1 className="text-xl font-bold text-foreground">
              {filteredNavigation.find(n => n.href === location.pathname)?.name || 'Dashboard'}
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              {isCalculatorEnabled && <HeaderCalculator />}
              <ThemeToggle />
              <LanguageToggle />
              <Button variant="ghost" size="icon" className="relative" onClick={() => navigate('/student/notifications')}>
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-destructive rounded-full" />
                )}
              </Button>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto">
          <div className="container mx-auto p-6 max-w-7xl animate-in fade-in slide-in-from-bottom-2 duration-500">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
