/**
 * Mobile-Based Authentication Hook
 * 
 * Handles student login via mobile number with optional OTP
 * First-time users are prompted to complete their profile
 */

import { useState } from 'react';
import { supabase } from '@/db/supabase';
import { toast } from 'sonner';

interface MobileAuthResult {
  success: boolean;
  userId?: string;
  needsProfile?: boolean;
  error?: string;
}

export function useMobileAuth() {
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);

  /**
   * Step 1: Send OTP to mobile number (if OTP is enabled)
   */
  const sendOTP = async (mobileNumber: string): Promise<boolean> => {
    setLoading(true);
    try {
      // Check if OTP is enabled in system settings
      const { data: settings } = await supabase
        .from('system_settings')
        .select('setting_value')
        .eq('setting_key', 'otp_enabled')
        .maybeSingle();

      const otpEnabled = (settings as any)?.setting_value === 'true';

      if (!otpEnabled) {
        // OTP not enabled, proceed with direct login
        return true;
      }

      // Generate 6-digit OTP
      const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      // Store OTP in database
      const { error } = await supabase
        .from('student_login_sessions')
        .insert([{
          mobile_number: mobileNumber,
          otp_code: otpCode,
          otp_expires_at: expiresAt.toISOString(),
          is_verified: false,
        }] as any);

      if (error) throw error;

      // TODO: Integrate SMS gateway to send OTP
      // For now, just log it (in production, use SMS service)
      console.log(`OTP for ${mobileNumber}: ${otpCode}`);
      toast.success(`OTP sent to ${mobileNumber}`);

      setOtpSent(true);
      return true;
    } catch (error) {
      console.error('Error sending OTP:', error);
      toast.error('Failed to send OTP');
      return false;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Step 2: Verify OTP and login
   */
  const verifyOTPAndLogin = async (
    mobileNumber: string,
    otpCode?: string
  ): Promise<MobileAuthResult> => {
    setLoading(true);
    try {
      // Check if OTP is enabled
      const { data: settings } = await supabase
        .from('system_settings')
        .select('setting_value')
        .eq('setting_key', 'otp_enabled')
        .maybeSingle();

      const otpEnabled = (settings as any)?.setting_value === 'true';

      if (otpEnabled && otpCode) {
        // Verify OTP
        const { data: session, error: sessionError } = await supabase
          .from('student_login_sessions')
          .select('*')
          .eq('mobile_number', mobileNumber)
          .eq('otp_code', otpCode)
          .gt('otp_expires_at', new Date().toISOString())
          .eq('is_verified', false)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        if (sessionError || !session) {
          return {
            success: false,
            error: 'Invalid or expired OTP',
          };
        }

        // Mark OTP as verified
        const { error: updateError } = await supabase
          .from('student_login_sessions')
          // @ts-ignore - Supabase type inference issue
          .update({ is_verified: true })
          .eq('id', (session as any).id);
        
        if (updateError) console.error('Error updating session:', updateError);
      }

      // Check if user exists
      let { data: user } = await supabase
        .from('users')
        .select('id, role')
        .eq('mobile_number', mobileNumber)
        .eq('role', 'student')
        .maybeSingle();

      // If user doesn't exist, create new student user
      if (!user) {
        const { data: newUser, error: createError } = await supabase
          .from('users')
          .insert([{
            mobile_number: mobileNumber,
            role: 'student',
            is_active: true,
          }] as any)
          .select('id, role')
          .single();

        if (createError) throw createError;
        user = newUser as any;
      }

      // Update last login
      if (user) {
        const userId = (user as any).id;
        const { error: updateError } = await supabase
          .from('users')
          // @ts-ignore - Supabase type inference issue
          .update({ last_login: new Date().toISOString() })
          .eq('id', userId);
        
        if (updateError) console.error('Error updating last login:', updateError);

        // Check if profile is completed
        const { data: profile } = await supabase
          .from('student_profiles')
          .select('profile_completed')
          .eq('user_id', userId)
          .maybeSingle();

        const needsProfile = !profile || !(profile as any).profile_completed;

        toast.success('Login successful!');

        return {
          success: true,
          userId: userId,
          needsProfile,
        };
      }

      return {
        success: false,
        error: 'User not found',
      };
    } catch (error) {
      console.error('Error during login:', error);
      return {
        success: false,
        error: 'Login failed. Please try again.',
      };
    } finally {
      setLoading(false);
    }
  };

  /**
   * Direct login without OTP (when OTP is disabled)
   */
  const loginWithMobile = async (mobileNumber: string): Promise<MobileAuthResult> => {
    return verifyOTPAndLogin(mobileNumber);
  };

  return {
    loading,
    otpSent,
    sendOTP,
    verifyOTPAndLogin,
    loginWithMobile,
  };
}
