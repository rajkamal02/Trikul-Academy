import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FileQuestion, Home, ArrowLeft } from 'lucide-react';

export function NotFoundPage() {
  const navigate = useNavigate();

  const handleGoHome = () => {
    navigate('/');
  };

  const handleGoBack = () => {
    navigate(-1);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="max-w-2xl w-full">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="rounded-full bg-primary/10 p-4">
              <FileQuestion className="h-16 w-16 text-primary" />
            </div>
          </div>
          <CardTitle className="text-4xl font-bold">404</CardTitle>
          <CardDescription className="text-xl mt-2">
            Page Not Found
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <p className="text-center text-muted-foreground">
            The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button onClick={handleGoBack} variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Go Back
            </Button>
            <Button onClick={handleGoHome} variant="default">
              <Home className="mr-2 h-4 w-4" />
              Go to Dashboard
            </Button>
          </div>
          <div className="text-center text-sm text-muted-foreground space-y-2">
            <p>Here are some helpful links instead:</p>
            <div className="flex flex-wrap gap-2 justify-center">
              <Button variant="link" onClick={() => navigate('/admin')}>
                Admin Dashboard
              </Button>
              <Button variant="link" onClick={() => navigate('/student')}>
                Student Dashboard
              </Button>
              <Button variant="link" onClick={() => navigate('/admin/courses')}>
                Courses
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
