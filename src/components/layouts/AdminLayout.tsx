import { ReactNode, useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAppTheme } from '@/contexts/ThemeContext';
import { getLatestCourse, updateWebsiteDesignSettings } from '@/db/api';
import type { CourseWithDetails } from '@/types/types';
import { LanguageToggle } from '@/components/common/LanguageToggle';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { HeaderCalculator } from '@/components/calculator/HeaderCalculator';
import { DraggableCalculator } from '@/components/calculator/DraggableCalculator';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  LayoutDashboard,
  BookOpen,
  Users,
  MessageSquare,
  MessageCircleQuestion,
  LogOut,
  Menu,
  GraduationCap,
  FileQuestion,
  User,
  Settings,
  CheckCircle,
  CreditCard,
  Briefcase,
  Video,
  Bell,
  Palette as PaletteIcon,
  ArrowRight,
  ArrowLeft,
  ExternalLink,
  MoveHorizontal,
  Calendar,
} from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';

interface AdminLayoutProps {
  children: ReactNode;
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const { profile, signOut } = useAuth();
  const { t } = useLanguage();
  const { settings, refreshSettings } = useAppTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [latestCourse, setLatestCourse] = useState<CourseWithDetails | null>(null);

  const sidebarSide = settings?.sidebar_position === 'right' ? 'right' : 'left';

  const toggleSidebarPosition = async () => {
    if (settings) {
      const newPosition = settings.sidebar_position === 'left' ? 'right' : 'left';
      await updateWebsiteDesignSettings({ ...settings, sidebar_position: newPosition });
      await refreshSettings();
    }
  };

  useEffect(() => {
    const fetchLatestCourse = async () => {
      const course = await getLatestCourse();
      setLatestCourse(course);
    };
    fetchLatestCourse();
  }, []);

  // Filter navigation based on role and permissions
  const allNavigation = [
    { name: t('nav.dashboard'), href: '/admin', icon: LayoutDashboard, requiresPermission: null },
    { name: t('nav.subjects'), href: '/admin/subjects', icon: BookOpen, requiresPermission: 'can_manage_subjects' },
    { name: 'Tests', href: '/admin/tests', icon: FileQuestion, requiresPermission: 'can_manage_tests' },
    { name: 'Mock Tests', href: '/admin/mock-tests', icon: LayoutDashboard, requiresPermission: 'can_manage_tests' },
    { name: 'Test Approvals', href: '/admin/test-approvals', icon: CheckCircle, requiresPermission: 'can_manage_tests' },
    { name: 'Payments', href: '/admin/payments', icon: CreditCard, requiresPermission: 'can_view_users' },
    { name: 'Courses', href: '/admin/courses', icon: GraduationCap, requiresPermission: 'can_manage_subjects' },
    { name: 'Latest Jobs', href: '/admin/jobs', icon: Briefcase, requiresPermission: 'can_manage_jobs' },
    { name: 'Live Classes', href: '/admin/live-classes', icon: Video, requiresPermission: 'can_manage_live_classes' },
    { name: 'Batches', href: '/admin/batches', icon: Users, requiresPermission: 'can_manage_live_classes' },
    { name: 'Timetable', href: '/admin/timetable', icon: Calendar, requiresPermission: 'can_manage_live_classes' },
    { name: 'Current Affairs', href: '/admin/current-affairs', icon: MessageSquare, requiresPermission: 'can_manage_current_affairs' },
    { name: 'Social Links', href: '/admin/social-links', icon: Users, requiresPermission: 'can_manage_social_links' },
    { name: 'Notifications', href: '/admin/notifications', icon: Bell, requiresPermission: 'can_manage_notifications' },
    { name: 'Appearance Settings', href: '/admin/appearance', icon: PaletteIcon, requiresPermission: null, adminOnly: true },
    { name: t('nav.formula'), href: '/admin/formula-hub', icon: GraduationCap, requiresPermission: 'can_manage_formula_hub' },
    { name: 'Font Settings', href: '/admin/font-settings', icon: Settings, requiresPermission: null, adminOnly: true, visible: false },
    { name: t('nav.users'), href: '/admin/users', icon: Users, requiresPermission: 'can_view_users' },
    { name: t('nav.doubts'), href: '/admin/doubts', icon: MessageCircleQuestion, requiresPermission: 'can_view_doubts' },
    { name: t('nav.motivational'), href: '/admin/motivational', icon: MessageSquare, requiresPermission: 'can_manage_subjects' }, // Motivational falls under general content
    { name: t('nav.hr'), href: '/admin/hr', icon: CreditCard, requiresPermission: 'can_view_users' },
  ];

  const navigation = allNavigation.filter(item => {
    // Admin sees everything
    if (profile?.role === 'admin') return true;
    
    // Admin-only items are hidden from non-admins
    if ('adminOnly' in item && item.adminOnly) {
      return false;
    }
    
    // Co-admin needs specific permission for certain items
    if (profile?.role === 'co-admin' && item.requiresPermission) {
      return profile?.permissions?.[item.requiresPermission as keyof typeof profile.permissions] === true;
    }
    
    // Show items that don't require special permission
    return !item.requiresPermission;
  });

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

  const NavLinks = () => (
    <>
      {navigation.map((item) => {
        const isActive = location.pathname === item.href;
        return (
          <Link
            key={item.name}
            to={item.href}
            className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
              isActive
                ? 'bg-primary text-primary-foreground font-bold'
                : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
            }`}
            onClick={() => setMobileMenuOpen(false)}
          >
            <item.icon className="h-5 w-5" />
            <span>{item.name}</span>
          </Link>
        );
      })}
    </>
  );

  return (
    <div className={`flex min-h-screen w-full bg-background transition-all duration-300 ${sidebarSide === 'right' ? 'flex-row-reverse' : 'flex-row'}`}>
      <DraggableCalculator />
      {/* Desktop Sidebar */}
      <aside className={`hidden lg:block w-72 bg-sidebar shrink-0 overflow-y-auto ${sidebarSide === 'right' ? 'border-l' : 'border-r'}`}>
        <div className="flex flex-col h-full">
          <div className="p-6 border-b border-sidebar-border">
            <Link to="/admin" className="flex items-center gap-3">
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

            {/* Latest Course Banner */}
            {latestCourse && (
              <div className="mt-6 p-3 rounded-lg bg-primary/10 border border-primary/20 space-y-2">
                <p className="text-[10px] font-bold text-primary uppercase tracking-tighter">Latest Course Launched</p>
                <div className="flex gap-2">
                  <div className="h-12 w-12 rounded bg-muted overflow-hidden shrink-0">
                    {latestCourse.thumbnail_url ? (
                      <img src={latestCourse.thumbnail_url} alt={latestCourse.title} className="h-full w-full object-cover" />
                    ) : (
                      <BookOpen className="h-full w-full p-2 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold truncate text-sidebar-foreground">{latestCourse.title}</p>
                    <p className="text-[10px] text-sidebar-foreground/70 truncate">{latestCourse.category?.name}</p>
                  </div>
                </div>
                <Button 
                  size="sm" 
                  className="w-full h-7 text-[10px] font-bold" 
                  onClick={() => navigate(`/admin/courses/edit/${latestCourse.id}`)}
                >
                  Edit Course
                  <ExternalLink className="ml-1 h-3 w-3" />
                </Button>
              </div>
            )}
          </div>

          <nav className="flex-1 p-4 space-y-1">
            <NavLinks />
          </nav>

          <div className="p-4 border-t border-sidebar-border space-y-2">
            <Button
              variant="outline"
              className="w-full justify-start text-[10px] h-8"
              onClick={toggleSidebarPosition}
            >
              <MoveHorizontal className="h-3 w-3 mr-2" />
              Move Menu
            </Button>
            <Link 
              to="/admin/profile" 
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
                <p className="text-xs text-sidebar-foreground/70">{profile?.role}</p>
              </div>
              <Settings className="h-4 w-4 text-sidebar-foreground/70" />
            </Link>
            <Button
              variant="outline"
              className="w-full justify-start"
              onClick={handleSignOut}
            >
              <LogOut className="h-4 w-4 mr-2" />
              {t('common.logout')}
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
            
            {location.pathname !== '/admin' && (
              <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="h-8 w-8 hover:bg-accent/50">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            )}
            
            <h1 className="text-lg font-bold truncate max-w-[120px]">{settings?.brand_name || 'TRIKOL ACADEMY'}</h1>
          </div>
          
          <div className="hidden lg:flex items-center gap-4">
            {location.pathname !== '/admin' && (
              <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="hover:bg-accent/50 h-9 w-9">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            )}
            <h1 className="text-xl font-bold text-foreground">
              {navigation.find(n => n.href === location.pathname)?.name || 'Dashboard'}
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <HeaderCalculator />
              <ThemeToggle />
              <LanguageToggle />
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-5 w-5" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-destructive rounded-full" />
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
