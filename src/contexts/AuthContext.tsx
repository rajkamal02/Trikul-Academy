import React, { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { supabase } from '@/db/supabase';
import type { User } from '@supabase/supabase-js';
import type { Profile } from '@/types/types';

export async function getProfile(userId: string): Promise<Profile | null> {
  const { data: profile, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    console.error('Failed to get user profile:', error);
    if (error.message.includes('fetch')) {
      throw new Error('Network error when fetching profile. Check your internet connection.');
    }
    return null;
  }

  if (profile && ((profile as any).role === 'admin' || (profile as any).role === 'co-admin')) {
    const { data: permissions } = await supabase
      .from('co_admin_permissions')
      .select('*')
      .eq('co_admin_id', userId)
      .maybeSingle();
    
    if (permissions) {
      (profile as any).permissions = permissions;
    }
  }

  return (profile as unknown) as Profile;
}

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  // Admin/Co-admin login with username and password
  signInWithUsername: (username: string, password: string) => Promise<{ error: Error | null }>;
  // Student login methods
  signInWithMobilePassword: (phone: string, password: string) => Promise<{ error: Error | null }>;
  signInWithMobileOTP: (phone: string) => Promise<{ error: Error | null }>;
  signInWithIdentifier: (identifier: string, password: string) => Promise<{ error: Error | null }>;
  verifyOTP: (phone: string, token: string) => Promise<{ error: Error | null }>;
  signUpStudent: (data: {
    name: string;
    username: string;
    phone: string;
    password: string;
    state: string;
    city: string;
    address: string;
    dob: string;
  }) => Promise<{ error: Error | null }>;
  // Admin creates co-admin account
  createCoAdmin: (username: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshProfile = async () => {
    if (!user) {
      setProfile(null);
      return;
    }

    try {
      const profileData = await getProfile(user.id);
      setProfile(profileData);
    } catch (error) {
      console.error('Failed to refresh profile:', error);
    }
  };

  useEffect(() => {
    let mounted = true;

    // Check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!mounted) return;
      
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      
      if (currentUser) {
        getProfile(currentUser.id).then(data => {
          if (mounted) {
            setProfile(data);
            setLoading(false);
          }
        }).catch(err => {
          console.error('Failed to get profile:', err);
          if (mounted) {
            setProfile(null);
            setLoading(false);
          }
        });
      } else {
        setLoading(false);
      }
    }).catch(err => {
      console.error('Session error:', err);
      if (mounted) setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;

      const currentUser = session?.user ?? null;
      setUser(currentUser);
      
      if (currentUser) {
        getProfile(currentUser.id).then(data => {
          if (mounted) setProfile(data);
        }).catch(err => {
          console.error('Failed to get profile on auth change:', err);
        });
      } else {
        setProfile(null);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Admin/Co-admin login with username and password
  const signInWithUsername = async (username: string, password: string) => {
    try {
      const trimmedUsername = username.trim().toLowerCase();
      const email = `${trimmedUsername}@miaoda.com`;
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;
      return { error: null };
    } catch (error) {
      return { error: error as Error };
    }
  };

  // Student login with Mobile + Password
  const signInWithMobilePassword = async (phone: string, password: string) => {
    try {
      const email = `${phone}@miaoda.com`;
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
      return { error: null };
    } catch (error) {
      return { error: error as Error };
    }
  };

  // Student login with Identifier (Username or Mobile) + Password
  const signInWithIdentifier = async (identifier: string, password: string) => {
    try {
      const trimmedId = identifier.trim().toLowerCase();
      // Simple check: if it's 10 digits, treat as phone. Else as username.
      const isMobile = /^\d{10}$/.test(trimmedId);
      let email = "";
      
      if (isMobile) {
        email = `${trimmedId}@miaoda.com`;
      } else {
        // Find profile with this username
        const { data, error: profileError } = await supabase
          .from('profiles')
          .select('phone')
          .eq('username', identifier)
          .maybeSingle<{ phone: string }>();
          
        if (profileError || !data || !data.phone) {
          // Try lowercase as fallback
          const { data: data2, error: profileError2 } = await supabase
            .from('profiles')
            .select('phone')
            .eq('username', trimmedId)
            .maybeSingle<{ phone: string }>();
            
          if (profileError2 || !data2 || !data2.phone) {
             throw new Error('User not found. Please check your username or mobile number.');
          }
          email = `${data2.phone}@miaoda.com`;
        } else {
          email = `${data.phone}@miaoda.com`;
        }
      }
      
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
      return { error: null };
    } catch (error) {
      return { error: error as Error };
    }
  };

  // Student login with Mobile + OTP
  const signInWithMobileOTP = async (phone: string) => {
    try {
      const { error } = await supabase.auth.signInWithOtp({
        phone,
      });
      if (error) throw error;
      return { error: null };
    } catch (error) {
      return { error: error as Error };
    }
  };

  const verifyOTP = async (phone: string, token: string) => {
    try {
      const { error } = await supabase.auth.verifyOtp({
        phone,
        token,
        type: 'sms',
      });
      if (error) throw error;
      return { error: null };
    } catch (error) {
      return { error: error as Error };
    }
  };

  const signUpStudent = async (data: {
    name: string;
    username: string;
    phone: string;
    password: string;
    state: string;
    city: string;
    address: string;
    dob: string;
  }) => {
    try {
      const email = `${data.phone}@miaoda.com`;
      const { error } = await supabase.auth.signUp({
        email,
        password: data.password,
        options: {
          data: {
            username: data.username, // Now using the unique username
            full_name: data.name,
            phone: data.phone,
            role: 'student',
            state: data.state,
            city: data.city,
            address: data.address,
            dob: data.dob,
          },
        },
      });
      if (error) throw error;
      return { error: null };
    } catch (error) {
      return { error: error as Error };
    }
  };

  // Admin creates co-admin account
  const createCoAdmin = async (username: string, password: string) => {
    try {
      // Only full admin can create co-admin
      if (profile?.role !== 'admin') {
        throw new Error('Only admin can create co-admin accounts');
      }

      const { createCoAdminViaEdgeFunction } = await import('@/db/api');
      
      const defaultPermissions = {
        can_manage_subjects: true,
        can_manage_chapters: true,
        can_manage_topics: true,
        can_manage_videos: true,
        can_manage_pdfs: true,
        can_manage_tests: true,
        can_view_users: true,
        can_view_doubts: true,
        can_answer_doubts: true,
        can_manage_jobs: true,
        can_manage_current_affairs: true,
        can_manage_social_links: true,
        can_manage_live_classes: true,
        can_manage_notifications: true,
        can_manage_formula_hub: true,
      };

      const result = await createCoAdminViaEdgeFunction(
        username,
        password,
        '',
        defaultPermissions
      );

      if (result.error) throw new Error(result.error);
      return { error: null };
    } catch (error) {
      return { error: error as Error };
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        signInWithUsername,
        signInWithMobilePassword,
        signInWithMobileOTP,
        signInWithIdentifier,
        verifyOTP,
        signUpStudent,
        createCoAdmin,
        signOut,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
