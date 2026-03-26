/**
 * Mobile Login Component for Students
 * 
 * Features:
 * - Mobile number input with validation
 * - Optional OTP verification
 * - Clean, minimal UI
 * - Automatic redirect to profile form for first-time users
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Smartphone, ArrowRight, Loader2 } from 'lucide-react';
import { useMobileAuth } from '@/hooks/useMobileAuth';
import { toast } from 'sonner';

export function MobileLogin() {
  const navigate = useNavigate();
  const { loading, otpSent, sendOTP, verifyOTPAndLogin, loginWithMobile } = useMobileAuth();
  
  const [mobileNumber, setMobileNumber] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [step, setStep] = useState<'mobile' | 'otp'>('mobile');

  const validateMobile = (mobile: string): boolean => {
    // Indian mobile number validation (10 digits)
    const mobileRegex = /^[6-9]\d{9}$/;
    return mobileRegex.test(mobile);
  };

  const handleSendOTP = async () => {
    if (!validateMobile(mobileNumber)) {
      toast.error('Please enter a valid 10-digit mobile number');
      return;
    }

    const success = await sendOTP(mobileNumber);
    if (success) {
      if (otpSent) {
        setStep('otp');
      } else {
        // OTP disabled, proceed with direct login
        handleDirectLogin();
      }
    }
  };

  const handleDirectLogin = async () => {
    const result = await loginWithMobile(mobileNumber);
    
    if (result.success) {
      // Store user session
      localStorage.setItem('trikol_user_id', result.userId!);
      localStorage.setItem('trikol_user_role', 'student');
      localStorage.setItem('trikol_mobile', mobileNumber);

      if (result.needsProfile) {
        // First-time user, redirect to profile form
        navigate('/student/complete-profile');
      } else {
        // Existing user, go to dashboard
        navigate('/student');
      }
    } else {
      toast.error(result.error || 'Login failed');
    }
  };

  const handleVerifyOTP = async () => {
    if (otpCode.length !== 6) {
      toast.error('Please enter a valid 6-digit OTP');
      return;
    }

    const result = await verifyOTPAndLogin(mobileNumber, otpCode);
    
    if (result.success) {
      // Store user session
      localStorage.setItem('trikol_user_id', result.userId!);
      localStorage.setItem('trikol_user_role', 'student');
      localStorage.setItem('trikol_mobile', mobileNumber);

      if (result.needsProfile) {
        navigate('/student/complete-profile');
      } else {
        navigate('/student');
      }
    } else {
      toast.error(result.error || 'OTP verification failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
            <Smartphone className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="text-2xl font-bold">Student Login</CardTitle>
          <CardDescription>
            {step === 'mobile' 
              ? 'Enter your mobile number to continue' 
              : 'Enter the OTP sent to your mobile'}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {step === 'mobile' ? (
            <>
              <div className="space-y-2">
                <Label htmlFor="mobile">Mobile Number</Label>
                <Input
                  id="mobile"
                  type="tel"
                  placeholder="Enter 10-digit mobile number"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  maxLength={10}
                  className="text-lg tracking-wider"
                  disabled={loading}
                />
                <p className="text-xs text-muted-foreground">
                  Example: 9876543210
                </p>
              </div>

              <Button 
                className="w-full" 
                size="lg"
                onClick={handleSendOTP}
                disabled={loading || mobileNumber.length !== 10}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    Continue
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </>
          ) : (
            <>
              <div className="space-y-2">
                <Label htmlFor="otp">OTP Code</Label>
                <Input
                  id="otp"
                  type="text"
                  placeholder="Enter 6-digit OTP"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  maxLength={6}
                  className="text-lg tracking-widest text-center"
                  disabled={loading}
                />
                <p className="text-xs text-muted-foreground text-center">
                  OTP sent to {mobileNumber}
                </p>
              </div>

              <Button 
                className="w-full" 
                size="lg"
                onClick={handleVerifyOTP}
                disabled={loading || otpCode.length !== 6}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  'Verify & Login'
                )}
              </Button>

              <Button 
                variant="ghost" 
                className="w-full"
                onClick={() => {
                  setStep('mobile');
                  setOtpCode('');
                }}
                disabled={loading}
              >
                Change Mobile Number
              </Button>
            </>
          )}

          <div className="pt-4 border-t">
            <p className="text-xs text-center text-muted-foreground">
              By continuing, you agree to TRIKOL ACADEMY's terms and conditions
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
