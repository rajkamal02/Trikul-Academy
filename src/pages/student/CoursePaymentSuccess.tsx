import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/db/supabase';

export default function CoursePaymentSuccess() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [verifying, setVerifying] = useState(true);
  const [success, setSuccess] = useState(false);
  const [message, setMessage] = useState('');
  const [courseId, setCourseId] = useState<string | null>(null);

  useEffect(() => {
    verifyPayment();
  }, []);

  const verifyPayment = async () => {
    const sessionId = searchParams.get('session_id');

    if (!sessionId) {
      setVerifying(false);
      setSuccess(false);
      setMessage('Invalid payment session');
      return;
    }

    try {
      const { data, error } = await supabase.functions.invoke('verify_course_payment', {
        body: { sessionId },
      });

      if (error) throw error;

      if (data?.data?.verified && data?.data?.enrollmentCreated) {
        setSuccess(true);
        setMessage('Payment successful! You are now enrolled in the course.');
        
        // Try to get course ID from order
        // In a real implementation, you'd fetch the order details to get the course ID
        // For now, we'll redirect to my courses page
      } else {
        setSuccess(false);
        setMessage('Payment verification failed. Please contact support.');
      }
    } catch (error) {
      console.error('Error verifying payment:', error);
      setSuccess(false);
      setMessage('Failed to verify payment. Please contact support.');
    } finally {
      setVerifying(false);
    }
  };

  if (verifying) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Loader2 className="h-12 w-12 text-primary animate-spin mb-4" />
            <p className="text-lg font-medium">Verifying your payment...</p>
            <p className="text-sm text-muted-foreground mt-2">Please wait</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="max-w-md w-full">
        <CardHeader className="text-center">
          {success ? (
            <CheckCircle className="h-16 w-16 text-success mx-auto mb-4" />
          ) : (
            <XCircle className="h-16 w-16 text-destructive mx-auto mb-4" />
          )}
          <CardTitle className="text-2xl">
            {success ? 'Payment Successful!' : 'Payment Failed'}
          </CardTitle>
          <CardDescription>{message}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {success ? (
            <>
              <p className="text-sm text-muted-foreground text-center">
                You can now access all course videos and materials.
              </p>
              <div className="flex gap-2">
                <Button className="flex-1" onClick={() => navigate('/student/my-courses')}>
                  Go to My Courses
                </Button>
                <Button variant="outline" className="flex-1" onClick={() => navigate('/student/courses')}>
                  Browse More
                </Button>
              </div>
            </>
          ) : (
            <>
              <p className="text-sm text-muted-foreground text-center">
                If you were charged, please contact support with your payment details.
              </p>
              <div className="flex gap-2">
                <Button className="flex-1" onClick={() => navigate('/student/courses')}>
                  Back to Courses
                </Button>
                <Button variant="outline" className="flex-1" onClick={() => window.location.reload()}>
                  Retry Verification
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
