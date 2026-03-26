/**
 * Permission Utilities
 * 
 * Helper functions for RBAC (Role-Based Access Control)
 */

import { supabase } from '@/db/supabase';

/**
 * Check if a feature is enabled for students
 */
export async function isFeatureEnabled(featureKey: string): Promise<boolean> {
  try {
    const { data, error } = await supabase
      .from('feature_permissions')
      .select('is_enabled_for_students')
      .eq('feature_key', featureKey)
      .maybeSingle();

    if (error) throw error;

    return (data as any)?.is_enabled_for_students ?? false;
  } catch (error) {
    console.error(`Error checking feature ${featureKey}:`, error);
    return false;
  }
}

/**
 * Update feature permission (admin only)
 */
export async function updateFeaturePermission(
  featureKey: string,
  isEnabled: boolean
): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('feature_permissions')
      // @ts-ignore - Supabase type inference issue
      .update({ is_enabled_for_students: isEnabled })
      .eq('feature_key', featureKey);

    if (error) {
      console.error('Update error:', error);
      throw error;
    }

    return true;
  } catch (error) {
    console.error(`Error updating feature ${featureKey}:`, error);
    return false;
  }
}

/**
 * Get all feature permissions
 */
export async function getAllFeaturePermissions() {
  try {
    const { data, error } = await supabase
      .from('feature_permissions')
      .select('*')
      .order('feature_name');

    if (error) throw error;

    return data || [];
  } catch (error) {
    console.error('Error fetching permissions:', error);
    return [];
  }
}

/**
 * Check if user has admin role
 */
export async function isUserAdmin(userId: string): Promise<boolean> {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('role')
      .eq('id', userId)
      .maybeSingle();

    if (error) throw error;

    return (data as any)?.role === 'admin';
  } catch (error) {
    console.error('Error checking admin status:', error);
    return false;
  }
}

/**
 * Get system setting value
 */
export async function getSystemSetting(key: string): Promise<string | null> {
  try {
    const { data, error } = await supabase
      .from('system_settings')
      .select('setting_value')
      .eq('setting_key', key)
      .maybeSingle();

    if (error) throw error;

    return (data as any)?.setting_value ?? null;
  } catch (error) {
    console.error(`Error getting setting ${key}:`, error);
    return null;
  }
}

/**
 * Update system setting (admin only)
 */
export async function updateSystemSetting(
  key: string,
  value: string
): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('system_settings')
      // @ts-ignore - Supabase type inference issue
      .update({ setting_value: value })
      .eq('setting_key', key);

    if (error) {
      console.error('Update error:', error);
      throw error;
    }

    return true;
  } catch (error) {
    console.error(`Error updating setting ${key}:`, error);
    return false;
  }
}
