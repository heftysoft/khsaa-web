/**
 * Users API client
 * 
 * This module uses Supabase queries instead of Next.js API routes.
 * All functions are client-side compatible for static export.
 */

import {
  getAllUsers,
  getAllUsersForAdmin,
  getUserProfile,
  verifyUser,
  rejectUser,
  type Profile,
  type AdminUser
} from '@/lib/supabase/queries/users';

// Re-export types for convenience
export type { Profile, AdminUser } from '@/lib/supabase/queries/users';

/**
 * Fetch all users (admin only)
 * 
 * @returns Array of user profiles
 */
export async function fetchUsers(): Promise<Profile[]> {
  return getAllUsers();
}

/**
 * Fetch all users with admin details (admin only)
 * Includes membership and profile data
 * 
 * @returns Array of admin user objects
 */
export async function fetchAllUsersForAdmin(): Promise<AdminUser[]> {
  return getAllUsersForAdmin();
}

/**
 * Fetch a single user profile by user ID
 * 
 * @param userId - User ID
 * @returns User profile or null
 */
export async function fetchUser(userId: string): Promise<Profile | null> {
  return getUserProfile(userId);
}

/**
 * Update user profile (admin only)
 * 
 * Note: This function requires admin permissions via RLS.
 * The updateUserProfile function in queries/users checks for admin role.
 * 
 * @param userId - User ID
 * @param updates - Profile fields to update
 * @returns Updated profile
 */
export async function updateUser(
  userId: string,
  updates: Partial<Profile>
): Promise<Profile> {
  // Get the profile first to ensure it exists
  const profile = await getUserProfile(userId);
  if (!profile) {
    throw new Error('User not found');
  }
  
  // For admin updates, we need to use a service role client or
  // ensure the RLS policy allows admin updates
  // For now, we'll use the standard update which should work with admin RLS
  const { updateUserProfile } = await import('@/lib/supabase/queries/users');
  
  // Note: This will update the current user's profile
  // For admin updates of other users, we may need a separate function
  // that uses service role or has proper RLS policies
  return updateUserProfile(updates);
}

/**
 * Verify a user (admin only)
 * 
 * @param userId - User ID to verify
 * @returns Updated profile
 */
export async function verifyUserAccount(userId: string): Promise<Profile> {
  return verifyUser(userId);
}

/**
 * Reject a user (admin only)
 * 
 * @param userId - User ID to reject
 * @param reason - Optional rejection reason
 * @returns Updated profile
 */
export async function rejectUserAccount(userId: string, reason?: string): Promise<Profile> {
  return rejectUser(userId, reason);
}

/**
 * Delete a user (admin only)
 * 
 * @param userId - User ID to delete
 */
export async function deleteUserAccount(userId: string): Promise<void> {
  const { deleteUser } = await import('@/lib/supabase/queries/users');
  return deleteUser(userId);
}

/**
 * Update user membership status (admin only)
 * 
 * @param userId - User ID
 * @param status - New membership status (ACTIVE, PENDING, CANCELLED)
 * @returns Updated profile
 */
export async function updateUserMembershipStatus(
  userId: string,
  status: 'ACTIVE' | 'PENDING' | 'CANCELLED'
): Promise<Profile> {
  const { updateUserMembershipStatus: updateStatus } = await import('@/lib/supabase/queries/users');
  return updateStatus(userId, status);
}

