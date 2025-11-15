/**
 * Profile API client
 * 
 * This module uses Supabase queries instead of Next.js API routes.
 * All functions are client-side compatible for static export.
 */

import {
  getCurrentUserProfile,
  updateUserProfile,
  type Profile
} from '@/lib/supabase/queries/users';

// Re-export types for convenience
export type { Profile } from '@/lib/supabase/queries/users';

/**
 * Fetch current user's profile
 * 
 * @returns User profile or null
 */
export async function fetchProfile(): Promise<Profile | null> {
  return getCurrentUserProfile();
}

/**
 * Update current user's profile
 * 
 * @param updates - Profile fields to update
 * @returns Updated profile
 */
export async function updateProfile(updates: Partial<Profile>): Promise<Profile> {
  return updateUserProfile(updates);
}

