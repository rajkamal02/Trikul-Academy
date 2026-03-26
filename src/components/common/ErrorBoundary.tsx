import { useRouteError, useNavigate, isRouteErrorResponse } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, Home, RefreshCw } from 'lucide-react';

export function ErrorBoundary() {
  const error = useRouteError();
  const navigate = useNavigate();

  let errorMessage = 'An unexpected error occurred';
  let errorDetails = '';
  let statusCode = 500;

  if (isRouteErrorResponse(error)) {
    statusCode = error.status;
    errorMessage = error.statusText || errorMessage;
    errorDetails = error.data?.message || '';
  } else if (error instanceof Error) {
    errorMessage = error.message;
    errorDetails = error.stack || '';
  }

  const handleGoHome = () => {
    navigate('/');
  };

  const handleReload = () => {
    window.location.reload();
  };

  const handleGoBack = () => {
    navigate(-1);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="max-w-2xl w-full">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="rounded-full bg-destructive/10 p-4">
              <AlertCircle className="h-12 w-12 text-destructive" />
            </div>
          </div>
          <CardTitle className="text-3xl font-bold">
            {statusCode === 404 ? 'Page Not Found' : 'Something Went Wrong'}
          </CardTitle>
          <CardDescription className="text-lg mt-2">
            {statusCode === 404
              ? 'The page you are looking for does not exist.'
              : errorMessage}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {errorDetails && process.env.NODE_ENV === 'development' && (
            <div className="bg-muted p-4 rounded-md">
              <p className="text-sm font-mono text-muted-foreground whitespace-pre-wrap break-all">
                {errorDetails}
              </p>
            </div>
          )}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button onClick={handleGoBack} variant="outline">
              Go Back
            </Button>
            <Button onClick={handleGoHome} variant="default">
              <Home className="mr-2 h-4 w-4" />
              Go to Dashboard
            </Button>
            <Button onClick={handleReload} variant="secondary">
              <RefreshCw className="mr-2 h-4 w-4" />
              Reload Page
            </Button>
          </div>
          {statusCode === 404 && (
            <p className="text-center text-sm text-muted-foreground mt-4">
              If you believe this is an error, please contact support.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
