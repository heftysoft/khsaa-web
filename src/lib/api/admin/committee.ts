/**
 * Committee Admin API client
 * 
 * This module uses Supabase queries instead of Next.js API routes.
 * All functions are client-side compatible for static export.
 */

import {
  getCommittees,
  getCommittee,
  createCommittee,
  updateCommittee,
  deleteCommittee,
  type CommitteeMember
} from '@/lib/supabase/queries/committees';

// Re-export types for convenience
export type { CommitteeMember } from '@/lib/supabase/queries/committees';

/**
 * Fetch all committee members
 * 
 * @returns Array of committee members
 */
export async function fetchCommittees(): Promise<CommitteeMember[]> {
  return getCommittees();
}

/**
 * Fetch a single committee member
 * 
 * @param memberId - Committee member ID
 * @returns Committee member
 */
export async function fetchCommittee(memberId: string): Promise<CommitteeMember> {
  return getCommittee(memberId);
}

/**
 * Create a new committee member (admin only)
 * 
 * @param member - Committee member data
 * @returns Created committee member
 */
export async function createCommitteeMember(
  member: Omit<CommitteeMember, 'id' | 'created_at' | 'updated_at'>
): Promise<CommitteeMember> {
  return createCommittee(member);
}

/**
 * Update a committee member (admin only)
 * 
 * @param memberId - Committee member ID
 * @param updates - Fields to update
 * @returns Updated committee member
 */
export async function updateCommitteeMember(
  memberId: string,
  updates: Partial<Omit<CommitteeMember, 'id' | 'created_at' | 'updated_at'>>
): Promise<CommitteeMember> {
  return updateCommittee(memberId, updates);
}

/**
 * Delete a committee member (admin only)
 * 
 * @param memberId - Committee member ID
 */
export async function deleteCommitteeMember(memberId: string): Promise<void> {
  return deleteCommittee(memberId);
}

