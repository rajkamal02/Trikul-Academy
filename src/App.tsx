import { createBrowserRouter, RouterProvider, Outlet } from 'react-router-dom';
import IntersectObserver from '@/components/common/IntersectObserver';
import { Chatbot } from '@/components/common/Chatbot';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { NotFoundPage } from '@/pages/NotFoundPage';

import routes from './routes';

import { ThemeProvider as AppThemeProvider } from '@/contexts/ThemeContext';
import { CalculatorProvider } from '@/contexts/CalculatorContext';
import { RouteGuard } from '@/components/common/RouteGuard';
import { Toaster } from '@/components/ui/toaster';

// Root layout component
const RootLayout = () => {
  return (
    <RouteGuard>
      <IntersectObserver />
      <div className="flex flex-col min-h-screen">
        <main className="flex-grow">
          <Outlet />
        </main>
      </div>
      <Chatbot />
      <Toaster />
    </RouteGuard>
  );
};

// Create router configuration with root layout and error handling
const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <ErrorBoundary />,
    children: [
      ...routes.map(route => ({
        path: route.path,
        element: route.element,
        errorElement: <ErrorBoundary />,
      })),
      // Catch-all 404 route
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
]);

const App = () => {
  return (
    <AppThemeProvider>
      <CalculatorProvider>
        <RouterProvider router={router} />
      </CalculatorProvider>
    </AppThemeProvider>
  );
};

export default App;
