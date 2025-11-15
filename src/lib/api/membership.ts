/**
 * Membership API client
 * 
 * This module uses Supabase queries instead of Next.js API routes.
 * All functions are client-side compatible for static export.
 */

import {
  getMembershipTiers,
  getMembershipTier,
  getUserMemberships,
  getAllMemberships,
  createMembership as createMembershipQuery,
  cancelMembership as cancelMembershipQuery,
  renewMembership as renewMembershipQuery,
  createMembershipTier as createMembershipTierQuery,
  updateMembershipTier as updateMembershipTierQuery,
  type Membership,
  type MembershipTier
} from '@/lib/supabase/queries/memberships';

// Re-export types for convenience
export type { Membership, MembershipTier } from '@/lib/supabase/queries/memberships';

/**
 * Fetch all membership tiers
 * 
 * @returns Array of membership tiers
 */
export async function fetchMembershipTiers(): Promise<MembershipTier[]> {
  return getMembershipTiers();
}

/**
 * Fetch a single membership tier by ID
 * 
 * @param tierId - Tier ID
 * @returns Membership tier
 */
export async function fetchMembershipTier(tierId: string): Promise<MembershipTier> {
  return getMembershipTier(tierId);
}

/**
 * Fetch current user's memberships
 * 
 * @returns Array of user's memberships
 */
export async function fetchMemberships(): Promise<Membership[]> {
  return getUserMemberships();
}

/**
 * Fetch all memberships (admin only)
 * 
 * @returns Array of all memberships
 */
export async function fetchAllMemberships(): Promise<Membership[]> {
  return getAllMemberships();
}

/**
 * Create a new membership
 * 
 * @param tierId - Membership tier ID
 * @param paymentMethod - Payment method
 * @param transactionId - Transaction ID
 * @param paymentDetails - Payment details (optional)
 * @param paymentProof - Payment proof URL (optional)
 * @returns Created membership
 */
export async function createMembership(
  tierId: string,
  paymentMethod: string,
  transactionId: string,
  paymentDetails?: string,
  paymentProof?: string
): Promise<Membership> {
  return createMembershipQuery(tierId, paymentMethod, transactionId, paymentDetails, paymentProof);
}

/**
 * Cancel a membership
 * 
 * @param membershipId - Membership ID
 * @returns Updated membership
 */
export async function cancelMembership(membershipId: string): Promise<Membership> {
  return cancelMembershipQuery(membershipId);
}

/**
 * Renew a membership
 * 
 * @param membershipId - Membership ID
 * @returns Updated membership
 */
export async function renewMembership(membershipId: string): Promise<Membership> {
  return renewMembershipQuery(membershipId);
}

/**
 * Create a new membership tier (admin only)
 * 
 * @param data - Tier data
 * @returns Created membership tier
 */
export async function createMembershipTier(data: {
  name: string;
  type: 'GENERAL' | 'HONORABLE' | 'LIFETIME';
  period: 'WEEKLY' | 'MONTHLY' | 'YEARLY' | 'ONE_TIME';
  amount: number;
  description?: string | null;
  benefits?: string[];
}): Promise<MembershipTier> {
  return createMembershipTierQuery(data);
}

/**
 * Update a membership tier (admin only)
 * 
 * @param tierId - Tier ID
 * @param data - Updated tier data
 * @returns Updated membership tier
 */
export async function updateMembershipTier(
  tierId: string,
  data: {
    name?: string;
    type?: 'GENERAL' | 'HONORABLE' | 'LIFETIME';
    period?: 'WEEKLY' | 'MONTHLY' | 'YEARLY' | 'ONE_TIME';
    amount?: number;
    description?: string | null;
    benefits?: string[];
  }
): Promise<MembershipTier> {
  return updateMembershipTierQuery(tierId, data);
}

