/**
 * React Query hooks for user profile
 * 
 * These hooks use Supabase queries via the Profile API client.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  fetchProfile,
  updateProfile,
  type Profile
} from '@/lib/api/profile';

// Re-export types for convenience
export type { Profile } from '@/lib/api/profile';

/**
 * Query key factory for profile
 */
export const profileKeys = {
  all: ['profile'] as const,
  current: () => [...profileKeys.all, 'current'] as const,
};

/**
 * Fetch current user's profile
 */
export function useProfile() {
  return useQuery({
    queryKey: profileKeys.current(),
    queryFn: fetchProfile,
  });
}

/**
 * Update profile mutation
 */
export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateProfile,
    onSuccess: () => {
      // Invalidate profile query to refetch updated data
      queryClient.invalidateQueries({ queryKey: profileKeys.current() });
    },
  });
}

