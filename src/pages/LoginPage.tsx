import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useAppTheme } from '@/contexts/ThemeContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { GraduationCap, Shield, ShieldCheck, Eye, EyeOff, Phone, Key, Smartphone, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type LoginRole = 'admin' | 'co-admin' | 'student';

export default function LoginPage() {
  const [selectedRole, setSelectedRole] = useState<LoginRole>('student');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [studentPassword, setStudentPassword] = useState('');
  const [otpMode, setOtpMode] = useState(false);
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showStudentPassword, setShowStudentPassword] = useState(false);
  
  const { 
    signInWithUsername, 
    signInWithMobilePassword, 
    signInWithMobileOTP, 
    signInWithIdentifier,
    verifyOTP, 
    profile 
  } = useAuth();
  
  const { settings } = useAppTheme();
  
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  const from = (location.state as { from?: string })?.from;

  // Redirect based on role after login
  useEffect(() => {
    if (profile) {
      const isSystemAdmin = profile.role === 'admin' || profile.role === 'co-admin';
      
      // If profile is admin but target is student-only route, force to admin
      let targetPath = from || '';
      if (isSystemAdmin && (targetPath === '/student' || !targetPath || targetPath === '/')) {
        targetPath = '/admin';
      } else if (!isSystemAdmin && (targetPath === '/admin' || !targetPath || targetPath === '/')) {
        targetPath = '/student';
      }
      
      navigate(targetPath as string, { replace: true });
    }
  }, [profile, from, navigate]);

  // Handle Admin/Co-admin login
  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!username || !password) {
      setError('Please enter both username and password.');
      setLoading(false);
      return;
    }

    try {
      const { error: signInError } = await signInWithUsername(username, password);

      if (signInError) {
        setError(signInError.message);
        setLoading(false);
      } else {
        toast({
          title: 'Login Successful!',
          description: 'Signed in successfully.',
        });
        setLoading(false);
      }
    } catch (err) {
      setError('Problem logging in. Please try again later.');
      setLoading(false);
    }
  };

  // Handle Student login
  const handleStudentLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!phone) {
      setError('Please enter your mobile number or username.');
      setLoading(false);
      return;
    }

    try {
      if (otpMode) {
        if (!otp) {
          const { error: otpError } = await signInWithMobileOTP(phone);
          if (otpError) {
            setError(otpError.message);
          } else {
            toast({
              title: 'OTP Sent',
              description: 'Please enter the OTP received on your mobile.',
            });
          }
        } else {
          const { error: verifyError } = await verifyOTP(phone, otp);
          if (verifyError) {
            setError(verifyError.message);
          } else {
            toast({
              title: 'Welcome!',
              description: 'Successfully signed in.',
            });
          }
        }
      } else {
        if (!studentPassword) {
          setError('Please enter your password.');
          setLoading(false);
          return;
        }
        const { error: signInError } = await signInWithIdentifier(phone, studentPassword);
        if (signInError) {
          setError(signInError.message);
        } else {
          toast({
            title: 'Welcome Back!',
            description: 'Signed in successfully.',
          });
        }
      }
    } catch (err) {
      setError('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 via-background to-secondary/10 p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            {settings?.logo_url ? (
              <img src={settings.logo_url} alt="Logo" className="h-20 w-auto object-contain" />
            ) : (
              <GraduationCap className="h-16 w-16 text-primary" />
            )}
          </div>
          <CardTitle className="text-3xl font-bold">{settings?.brand_name || 'TRIKOL ACADEMY'}</CardTitle>
          <CardDescription className="text-lg">{settings?.tagline || 'Study Strategy Success'}</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={selectedRole} onValueChange={(value) => setSelectedRole(value as LoginRole)} className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-6">
              <TabsTrigger value="student" className="flex items-center gap-1">
                <GraduationCap className="h-4 w-4" />
                <span className="hidden sm:inline">Student</span>
              </TabsTrigger>
              <TabsTrigger value="admin" className="flex items-center gap-1">
                <ShieldCheck className="h-4 w-4" />
                <span className="hidden sm:inline">Admin</span>
              </TabsTrigger>
              <TabsTrigger value="co-admin" className="flex items-center gap-1">
                <Shield className="h-4 w-4" />
                <span className="hidden sm:inline">Co-Admin</span>
              </TabsTrigger>
            </TabsList>

            {/* Student Login */}
            <TabsContent value="student">
              <form onSubmit={handleStudentLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Username or Mobile Number</Label>
                  <div className="relative">
                    <Smartphone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="phone"
                      type="text"
                      placeholder="Enter mobile number or username"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="pl-10"
                      disabled={loading}
                      autoFocus
                    />
                  </div>
                </div>

                {!otpMode ? (
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <Label htmlFor="student-password">Password</Label>
                      <button 
                        type="button" 
                        onClick={() => setOtpMode(true)}
                        className="text-xs text-primary hover:underline font-medium"
                      >
                        Login with OTP instead
                      </button>
                    </div>
                    <div className="relative">
                      <Key className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="student-password"
                        type={showStudentPassword ? 'text' : 'password'}
                        placeholder="Enter password"
                        value={studentPassword}
                        onChange={(e) => setStudentPassword(e.target.value)}
                        disabled={loading}
                        className="pl-10 pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowStudentPassword(!showStudentPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        {showStudentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <Label htmlFor="otp">OTP Code</Label>
                      <button 
                        type="button" 
                        onClick={() => setOtpMode(false)}
                        className="text-xs text-primary hover:underline font-medium"
                      >
                        Login with Password
                      </button>
                    </div>
                    <Input
                      id="otp"
                      type="text"
                      placeholder="Enter OTP"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      disabled={loading}
                    />
                  </div>
                )}

                {error && (
                  <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">
                    {error}
                  </div>
                )}

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Please wait...
                    </>
                  ) : otpMode && !otp ? (
                    'Send OTP'
                  ) : (
                    'Login'
                  )}
                </Button>

                <div className="text-center mt-4">
                  <p className="text-sm text-muted-foreground">
                    New student?{' '}
                    <Link to="/signup" className="text-primary font-bold hover:underline">
                      Create Account
                    </Link>
                  </p>
                </div>
              </form>
            </TabsContent>

            {/* Admin Login */}
            <TabsContent value="admin">
              <form onSubmit={handleAdminLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="admin-username">Username</Label>
                  <Input
                    id="admin-username"
                    type="text"
                    placeholder="Admin Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    disabled={loading}
                    autoFocus
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="admin-password">Password</Label>
                  <div className="relative">
                    <Input
                      id="admin-password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Admin Password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={loading}
                      className="pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">
                    {error}
                  </div>
                )}

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? 'Admin Logging in...' : 'Admin Login'}
                </Button>
              </form>
            </TabsContent>

            {/* Co-Admin Login */}
            <TabsContent value="co-admin">
              <form onSubmit={handleAdminLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="coadmin-username">Username</Label>
                  <Input
                    id="coadmin-username"
                    type="text"
                    placeholder="Co-Admin Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    disabled={loading}
                    autoFocus
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="coadmin-password">Password</Label>
                  <div className="relative">
                    <Input
                      id="coadmin-password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Co-Admin Password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={loading}
                      className="pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="text-sm text-destructive bg-destructive/10 p-3 rounded-md">
                    {error}
                  </div>
                )}

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? 'Co-Admin Logging in...' : 'Co-Admin Login'}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
