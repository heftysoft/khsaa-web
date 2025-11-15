/**
 * React Query hooks for users (admin)
 * 
 * These hooks use Supabase queries via the Users API client.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  fetchUsers,
  fetchAllUsersForAdmin,
  fetchUser,
  verifyUserAccount,
  rejectUserAccount,
  deleteUserAccount,
  updateUserMembershipStatus,
  type Profile,
  type AdminUser
} from '@/lib/api/users';

// Re-export types for convenience
export type { Profile, AdminUser } from '@/lib/api/users';

/**
 * Query key factory for users
 */
export const userKeys = {
  all: ['users'] as const,
  lists: () => [...userKeys.all, 'list'] as const,
  admin: () => [...userKeys.all, 'admin'] as const,
  details: () => [...userKeys.all, 'detail'] as const,
  detail: (id: string) => [...userKeys.details(), id] as const,
};

/**
 * Fetch all users (admin only)
 */
export function useUsers() {
  return useQuery({
    queryKey: userKeys.lists(),
    queryFn: fetchUsers,
  });
}

/**
 * Fetch all users with admin details (admin only)
 * Includes membership and profile data
 */
export function useAllUsersForAdmin() {
  return useQuery({
    queryKey: userKeys.admin(),
    queryFn: fetchAllUsersForAdmin,
  });
}

/**
 * Fetch a single user
 */
export function useUser(userId: string) {
  return useQuery({
    queryKey: userKeys.detail(userId),
    queryFn: () => fetchUser(userId),
    enabled: !!userId,
  });
}

/**
 * Verify user mutation (admin only)
 */
export function useVerifyUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: verifyUserAccount,
    onSuccess: (data) => {
      // Invalidate user queries to refetch updated data
      queryClient.invalidateQueries({ queryKey: userKeys.detail(data.userId || data.id) });
      queryClient.invalidateQueries({ queryKey: userKeys.lists() });
      queryClient.invalidateQueries({ queryKey: userKeys.admin() });
    },
  });
}

/**
 * Reject user mutation (admin only)
 */
export function useRejectUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, reason }: { userId: string; reason?: string }) =>
      rejectUserAccount(userId, reason),
    onSuccess: (data) => {
      // Invalidate user queries to refetch updated data
      queryClient.invalidateQueries({ queryKey: userKeys.detail(data.userId || data.id) });
      queryClient.invalidateQueries({ queryKey: userKeys.lists() });
      queryClient.invalidateQueries({ queryKey: userKeys.admin() });
    },
  });
}

/**
 * Delete user mutation (admin only)
 */
export function useDeleteUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteUserAccount,
    onSuccess: (_, userId) => {
      // Invalidate user queries to refetch updated data
      queryClient.invalidateQueries({ queryKey: userKeys.detail(userId) });
      queryClient.invalidateQueries({ queryKey: userKeys.lists() });
      queryClient.invalidateQueries({ queryKey: userKeys.admin() });
    },
  });
}

/**
 * Update user membership status mutation (admin only)
 */
export function useUpdateUserMembershipStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, status }: { userId: string; status: 'ACTIVE' | 'PENDING' | 'CANCELLED' }) =>
      updateUserMembershipStatus(userId, status),
    onSuccess: (data) => {
      // Invalidate user queries to refetch updated data
      queryClient.invalidateQueries({ queryKey: userKeys.detail(data.userId || data.id) });
      queryClient.invalidateQueries({ queryKey: userKeys.lists() });
      queryClient.invalidateQueries({ queryKey: userKeys.admin() });
    },
  });
}

