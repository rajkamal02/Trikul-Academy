import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

interface RouteGuardProps {
  children: React.ReactNode;
}

// Please add the pages that can be accessed without logging in to PUBLIC_ROUTES.
const PUBLIC_ROUTES = ['/login', '/signup', '/403', '/404'];

function matchPublicRoute(path: string, patterns: string[]) {
  return patterns.some(pattern => {
    if (pattern.includes('*')) {
      const regex = new RegExp('^' + pattern.replace('*', '.*') + '$');
      return regex.test(path);
    }
    return path === pattern;
  });
}

export function RouteGuard({ children }: RouteGuardProps) {
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (loading) return;

    const isPublic = matchPublicRoute(location.pathname, PUBLIC_ROUTES);

    // Not logged in - redirect to login
    if (!user && !isPublic) {
      navigate('/login', { state: { from: location.pathname }, replace: true });
      return;
    }

    // Logged in - check role-based access
    if (user && profile) {
      const isAdminRoute = location.pathname.startsWith('/admin');
      const isStudentRoute = location.pathname.startsWith('/student');

      // Admin or Co-admin trying to access student routes - redirect to admin dashboard
      if ((profile.role === 'admin' || profile.role === 'co-admin') && isStudentRoute) {
        navigate('/admin', { replace: true });
        return;
      }

      // Student trying to access admin routes - redirect to student dashboard
      if (profile.role === 'student' && isAdminRoute) {
        navigate('/student', { replace: true });
        return;
      }

      // Root path - redirect based on role
      if (location.pathname === '/') {
        const targetPath = (profile.role === 'admin' || profile.role === 'co-admin') ? '/admin' : '/student';
        navigate(targetPath, { replace: true });
        return;
      }
    }
  }, [user, profile, loading, location.pathname, navigate]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return <>{children}</>;
}