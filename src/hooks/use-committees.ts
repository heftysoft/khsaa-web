/**
 * React Query hooks for committees
 * 
 * These hooks use Supabase queries via the Committee API client.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  fetchCommittees,
  fetchCommittee,
  createCommitteeMember,
  updateCommitteeMember,
  deleteCommitteeMember,
  type CommitteeMember
} from '@/lib/api/admin/committee';

// Re-export types for convenience
export type { CommitteeMember } from '@/lib/api/admin/committee';

/**
 * Query key factory for committees
 */
export const committeeKeys = {
  all: ['committees'] as const,
  lists: () => [...committeeKeys.all, 'list'] as const,
  details: () => [...committeeKeys.all, 'detail'] as const,
  detail: (id: string) => [...committeeKeys.details(), id] as const,
};

/**
 * Fetch all committee members
 */
export function useCommittees() {
  return useQuery({
    queryKey: committeeKeys.lists(),
    queryFn: fetchCommittees,
  });
}

/**
 * Fetch a single committee member
 */
export function useCommittee(memberId: string) {
  return useQuery({
    queryKey: committeeKeys.detail(memberId),
    queryFn: () => fetchCommittee(memberId),
    enabled: !!memberId,
  });
}

/**
 * Create committee member mutation (admin only)
 */
export function useCreateCommittee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createCommitteeMember,
    onSuccess: () => {
      // Invalidate committees list to refetch
      queryClient.invalidateQueries({ queryKey: committeeKeys.lists() });
    },
  });
}

/**
 * Update committee member mutation (admin only)
 */
export function useUpdateCommittee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ memberId, updates }: { memberId: string; updates: Partial<Omit<CommitteeMember, 'id' | 'created_at' | 'updated_at'>> }) =>
      updateCommitteeMember(memberId, updates),
    onSuccess: (_, variables) => {
      // Invalidate committees queries to refetch
      queryClient.invalidateQueries({ queryKey: committeeKeys.detail(variables.memberId) });
      queryClient.invalidateQueries({ queryKey: committeeKeys.lists() });
    },
  });
}

/**
 * Delete committee member mutation (admin only)
 */
export function useDeleteCommittee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteCommitteeMember,
    onSuccess: () => {
      // Invalidate committees list to refetch
      queryClient.invalidateQueries({ queryKey: committeeKeys.lists() });
    },
  });
}

