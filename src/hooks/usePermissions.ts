/**
 * Permissions Hook
 * 
 * Provides RBAC functionality for checking feature permissions
 * Admin has full access, students have restricted access based on settings
 */

import { useState, useEffect } from 'react';
import { supabase } from '@/db/supabase';
import { useAuth } from '@/contexts/AuthContext';

interface FeaturePermission {
  feature_key: string;
  feature_name: string;
  is_enabled_for_students: boolean;
}

export function usePermissions() {
  const { user, profile } = useAuth();
  const [permissions, setPermissions] = useState<FeaturePermission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPermissions();
  }, []);

  const loadPermissions = async () => {
    try {
      const { data, error } = await supabase
        .from('feature_permissions')
        .select('*')
        .order('feature_name');

      if (error) throw error;

      setPermissions(data || []);
    } catch (error) {
      console.error('Error loading permissions:', error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Check if user has permission to access a feature
   * Admin always has access, students depend on feature settings
   */
  const hasPermission = (featureKey: string): boolean => {
    // Admin has full access
    if (profile?.role === 'admin') {
      return true;
    }

    // Check if feature is enabled for students
    const permission = permissions.find(p => p.feature_key === featureKey);
    return permission?.is_enabled_for_students ?? false;
  };

  /**
   * Get all enabled features for current user
   */
  const getEnabledFeatures = (): string[] => {
    if (profile?.role === 'admin') {
      return permissions.map(p => p.feature_key);
    }

    return permissions
      .filter(p => p.is_enabled_for_students)
      .map(p => p.feature_key);
  };

  /**
   * Check if user is admin
   */
  const isAdmin = (): boolean => {
    return profile?.role === 'admin';
  };

  /**
   * Check if user is student
   */
  const isStudent = (): boolean => {
    return profile?.role === 'student';
  };

  return {
    permissions,
    loading,
    hasPermission,
    getEnabledFeatures,
    isAdmin,
    isStudent,
    refreshPermissions: loadPermissions,
  };
}
