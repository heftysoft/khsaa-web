/**
 * React Query hooks for memberships
 * 
 * These hooks use Supabase queries via the Membership API client.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  fetchMemberships,
  fetchMembershipTiers,
  fetchMembershipTier,
  createMembership,
  cancelMembership,
  renewMembership,
  createMembershipTier,
  updateMembershipTier,
  type Membership,
  type MembershipTier
} from '@/lib/api/membership';

// Re-export types for convenience
export type { Membership, MembershipTier } from '@/lib/api/membership';

/**
 * Query key factory for memberships
 */
export const membershipKeys = {
  all: ['memberships'] as const,
  lists: () => [...membershipKeys.all, 'list'] as const,
  tiers: () => [...membershipKeys.all, 'tiers'] as const,
  tier: (id: string) => [...membershipKeys.tiers(), id] as const,
  user: () => [...membershipKeys.lists(), 'user'] as const,
};

/**
 * Fetch current user's memberships
 */
export function useMemberships() {
  return useQuery({
    queryKey: membershipKeys.user(),
    queryFn: fetchMemberships,
  });
}

/**
 * Fetch all membership tiers
 */
export function useMembershipTiers() {
  return useQuery({
    queryKey: membershipKeys.tiers(),
    queryFn: fetchMembershipTiers,
  });
}

/**
 * Fetch a single membership tier
 */
export function useMembershipTier(
  tierId: string,
  options?: { enabled?: boolean }
) {
  return useQuery({
    queryKey: membershipKeys.tier(tierId),
    queryFn: () => fetchMembershipTier(tierId),
    enabled: options?.enabled !== undefined ? options.enabled : !!tierId && tierId !== 'new',
  });
}

/**
 * Create membership mutation
 */
export function useCreateMembership() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      tierId,
      paymentMethod,
      transactionId,
      paymentDetails,
      paymentProof
    }: {
      tierId: string;
      paymentMethod: string;
      transactionId: string;
      paymentDetails?: string;
      paymentProof?: string;
    }) => createMembership(tierId, paymentMethod, transactionId, paymentDetails, paymentProof),
    onSuccess: () => {
      // Invalidate user memberships to refetch
      queryClient.invalidateQueries({ queryKey: membershipKeys.user() });
    },
  });
}

/**
 * Cancel membership mutation
 */
export function useCancelMembership() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: cancelMembership,
    onSuccess: () => {
      // Invalidate user memberships to refetch
      queryClient.invalidateQueries({ queryKey: membershipKeys.user() });
    },
  });
}

/**
 * Renew membership mutation
 */
export function useRenewMembership() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: renewMembership,
    onSuccess: () => {
      // Invalidate user memberships to refetch
      queryClient.invalidateQueries({ queryKey: membershipKeys.user() });
    },
  });
}

/**
 * Create membership tier mutation (admin only)
 */
export function useCreateMembershipTier() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createMembershipTier,
    onSuccess: () => {
      // Invalidate tiers list to refetch
      queryClient.invalidateQueries({ queryKey: membershipKeys.tiers() });
    },
  });
}

/**
 * Update membership tier mutation (admin only)
 */
export function useUpdateMembershipTier() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ tierId, data }: { tierId: string; data: Parameters<typeof updateMembershipTier>[1] }) =>
      updateMembershipTier(tierId, data),
    onSuccess: (_, variables) => {
      // Invalidate tiers list and specific tier
      queryClient.invalidateQueries({ queryKey: membershipKeys.tiers() });
      queryClient.invalidateQueries({ queryKey: membershipKeys.tier(variables.tierId) });
    },
  });
}

