/**
 * Committees query utilities for Supabase
 * 
 * These functions replace the Next.js API routes for committees
 */

import { supabase } from '../client'
import { handleSupabaseError } from '../errors'

// Type definitions (will be replaced with generated types)
export interface CommitteeMember {
  id: string
  name: string
  designation: string
  image: string
  order: number
  created_at: string
  updated_at: string
}

/**
 * Fetch all committee members
 * 
 * @returns Array of committee members
 */
export async function getCommittees(): Promise<CommitteeMember[]> {
  const { data, error } = await supabase
    .from('committees')
    .select('*')
    .order('order', { ascending: true })

  if (error) {
    handleSupabaseError(error)
  }

  return (data || []) as CommitteeMember[]
}

/**
 * Fetch a single committee member by ID
 * 
 * @param memberId - Committee member ID
 * @returns Committee member
 */
export async function getCommittee(memberId: string): Promise<CommitteeMember> {
  const { data, error } = await supabase
    .from('committees')
    .select('*')
    .eq('id', memberId)
    .single()

  if (error) {
    handleSupabaseError(error)
  }

  if (!data) {
    throw new Error('Committee member not found')
  }

  return data as CommitteeMember
}

/**
 * Create a new committee member (admin only)
 * 
 * @param member - Committee member data
 * @returns Created committee member
 */
export async function createCommittee(
  member: Omit<CommitteeMember, 'id' | 'created_at' | 'updated_at'>
): Promise<CommitteeMember> {
  // Verify user is authenticated
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) {
    throw new Error('You must be logged in to create committee members')
  }

  // Verify user has admin role
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('role')
    .eq('user_id', session.user.id)
    .single()

  if (profileError || !profile) {
    throw new Error('Failed to verify user permissions')
  }

  if (profile.role !== 'ADMIN') {
    throw new Error('Only administrators can create committee members')
  }

  const { data, error } = await supabase
    .from('committees')
    .insert(member)
    .select()
    .single()

  if (error) {
    // Provide more helpful error message for RLS violations
    if (error.code === '42501' || error.message.includes('row-level security')) {
      throw new Error('Permission denied: You must be an administrator to create committee members. Please ensure your account has ADMIN role.')
    }
    handleSupabaseError(error)
  }

  if (!data) {
    throw new Error('Failed to create committee member')
  }

  return data as CommitteeMember
}

/**
 * Update a committee member (admin only)
 * 
 * @param memberId - Committee member ID
 * @param updates - Fields to update
 * @returns Updated committee member
 */
export async function updateCommittee(
  memberId: string,
  updates: Partial<Omit<CommitteeMember, 'id' | 'created_at' | 'updated_at'>>
): Promise<CommitteeMember> {
  // Verify user is authenticated
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) {
    throw new Error('You must be logged in to update committee members')
  }

  const { data, error } = await supabase
    .from('committees')
    .update(updates)
    .eq('id', memberId)
    .select()
    .single()

  if (error) {
    // Provide more helpful error message for RLS violations
    if (error.code === '42501' || error.message.includes('row-level security')) {
      throw new Error('Permission denied: You must be an administrator to update committee members. Please ensure your account has ADMIN role.')
    }
    handleSupabaseError(error)
  }

  if (!data) {
    throw new Error('Failed to update committee member')
  }

  return data as CommitteeMember
}

/**
 * Delete a committee member (admin only)
 * 
 * @param memberId - Committee member ID
 */
export async function deleteCommittee(memberId: string): Promise<void> {
  // Verify user is authenticated
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) {
    throw new Error('You must be logged in to delete committee members')
  }

  const { error } = await supabase
    .from('committees')
    .delete()
    .eq('id', memberId)

  if (error) {
    // Provide more helpful error message for RLS violations
    if (error.code === '42501' || error.message.includes('row-level security')) {
      throw new Error('Permission denied: You must be an administrator to delete committee members. Please ensure your account has ADMIN role.')
    }
    handleSupabaseError(error)
  }
}

