/**
 * Memberships query utilities for Supabase
 * 
 * These functions replace the Next.js API routes for memberships
 */

import { supabase } from '../client'
import { handleSupabaseError } from '../errors'

// Type definitions (will be replaced with generated types)
export interface MembershipTier {
  id: string
  name: string
  type: string
  period: string
  amount: number
  description: string | null
  benefits: string[]
  created_at: string
  updated_at: string
}

export interface Membership {
  id: string
  user_id: string
  tier_id: string
  start_date: string
  end_date: string | null
  status: string
  amount: number
  payment_method: string | null
  transaction_id: string | null
  payment_details: string | null
  payment_proof: string | null
  created_at: string
  updated_at: string
  tier?: MembershipTier
}

/**
 * Fetch all membership tiers
 * 
 * @returns Array of membership tiers
 */
export async function getMembershipTiers(): Promise<MembershipTier[]> {
  const { data, error } = await supabase
    .from('membership_tiers')
    .select('*')
    .order('amount', { ascending: true })

  if (error) {
    handleSupabaseError(error)
  }

  return (data || []) as MembershipTier[]
}

/**
 * Fetch a single membership tier by ID
 * 
 * @param tierId - Tier ID
 * @returns Membership tier
 */
export async function getMembershipTier(tierId: string): Promise<MembershipTier> {
  const { data, error } = await supabase
    .from('membership_tiers')
    .select('*')
    .eq('id', tierId)
    .single()

  if (error) {
    handleSupabaseError(error)
  }

  if (!data) {
    throw new Error('Membership tier not found')
  }

  return data as MembershipTier
}

/**
 * Create a new membership tier (admin only)
 * 
 * @param tierData - Tier data
 * @returns Created membership tier
 */
export async function createMembershipTier(
  tierData: {
    name: string
    type: string
    period: string
    amount: number
    description?: string | null
    benefits?: string[]
  }
): Promise<MembershipTier> {
  const { data, error } = await supabase
    .from('membership_tiers')
    .insert({
      name: tierData.name,
      type: tierData.type,
      period: tierData.period,
      amount: tierData.amount,
      description: tierData.description || null,
      benefits: tierData.benefits || [],
    })
    .select()
    .single()

  if (error) {
    handleSupabaseError(error)
  }

  if (!data) {
    throw new Error('Failed to create membership tier')
  }

  return data as MembershipTier
}

/**
 * Update a membership tier (admin only)
 * 
 * @param tierId - Tier ID
 * @param tierData - Updated tier data
 * @returns Updated membership tier
 */
export async function updateMembershipTier(
  tierId: string,
  tierData: {
    name?: string
    type?: string
    period?: string
    amount?: number
    description?: string | null
    benefits?: string[]
  }
): Promise<MembershipTier> {
  const { data, error } = await supabase
    .from('membership_tiers')
    .update({
      ...(tierData.name !== undefined && { name: tierData.name }),
      ...(tierData.type !== undefined && { type: tierData.type }),
      ...(tierData.period !== undefined && { period: tierData.period }),
      ...(tierData.amount !== undefined && { amount: tierData.amount }),
      ...(tierData.description !== undefined && { description: tierData.description }),
      ...(tierData.benefits !== undefined && { benefits: tierData.benefits }),
    })
    .eq('id', tierId)
    .select()
    .single()

  if (error) {
    handleSupabaseError(error)
  }

  if (!data) {
    throw new Error('Failed to update membership tier')
  }

  return data as MembershipTier
}

/**
 * Fetch current user's memberships
 * 
 * @returns Array of user's memberships
 */
export async function getUserMemberships(): Promise<Membership[]> {
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('User must be authenticated')
  }

  const { data, error } = await supabase
    .from('memberships')
    .select(`
      *,
      tier:membership_tiers(*)
    `)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (error) {
    handleSupabaseError(error)
  }

  return (data || []) as Membership[]
}

/**
 * Fetch all memberships (admin only)
 * 
 * @returns Array of all memberships
 */
export async function getAllMemberships(): Promise<Membership[]> {
  const { data, error } = await supabase
    .from('memberships')
    .select(`
      *,
      tier:membership_tiers(*)
    `)
    .order('created_at', { ascending: false })

  if (error) {
    handleSupabaseError(error)
  }

  return (data || []) as Membership[]
}

/**
 * Create a new membership
 * 
 * @param tierId - Membership tier ID
 * @param paymentMethod - Payment method
 * @param transactionId - Transaction ID
 * @param paymentDetails - Payment details
 * @param paymentProof - Payment proof URL
 * @returns Created membership
 */
export async function createMembership(
  tierId: string,
  paymentMethod: string,
  transactionId: string,
  paymentDetails?: string,
  paymentProof?: string
): Promise<Membership> {
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('User must be authenticated to create membership')
  }

  // Get tier details
  const tier = await getMembershipTier(tierId)

  // Calculate end date based on period
  const startDate = new Date()
  let endDate: Date | null = null

  if (tier.period === 'WEEKLY') {
    endDate = new Date(startDate.getTime() + 7 * 24 * 60 * 60 * 1000)
  } else if (tier.period === 'MONTHLY') {
    endDate = new Date(startDate.getTime() + 30 * 24 * 60 * 60 * 1000)
  } else if (tier.period === 'YEARLY') {
    endDate = new Date(startDate.getTime() + 365 * 24 * 60 * 60 * 1000)
  } else if (tier.period === 'LIFETIME') {
    endDate = null // Lifetime membership
  }

  const { data, error } = await supabase
    .from('memberships')
    .insert({
      user_id: user.id,
      tier_id: tierId,
      start_date: startDate.toISOString(),
      end_date: endDate?.toISOString() || null,
      status: 'PENDING',
      amount: tier.amount,
      payment_method: paymentMethod,
      transaction_id: transactionId,
      payment_details: paymentDetails || null,
      payment_proof: paymentProof || null
    })
    .select(`
      *,
      tier:membership_tiers(*)
    `)
    .single()

  if (error) {
    handleSupabaseError(error)
  }

  if (!data) {
    throw new Error('Failed to create membership')
  }

  return data as Membership
}

/**
 * Cancel a membership
 * 
 * @param membershipId - Membership ID
 * @returns Updated membership
 */
export async function cancelMembership(membershipId: string): Promise<Membership> {
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('User must be authenticated to cancel membership')
  }

  const { data, error } = await supabase
    .from('memberships')
    .update({ status: 'CANCELLED' })
    .eq('id', membershipId)
    .eq('user_id', user.id) // Ensure user owns the membership
    .select()
    .single()

  if (error) {
    handleSupabaseError(error)
  }

  if (!data) {
    throw new Error('Failed to cancel membership')
  }

  return data as Membership
}

/**
 * Renew a membership
 * 
 * @param membershipId - Membership ID
 * @returns Updated membership
 */
export async function renewMembership(membershipId: string): Promise<Membership> {
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('User must be authenticated to renew membership')
  }

  // Get existing membership
  const { data: existing, error: fetchError } = await supabase
    .from('memberships')
    .select(`
      *,
      tier:membership_tiers(*)
    `)
    .eq('id', membershipId)
    .eq('user_id', user.id)
    .single()

  if (fetchError) {
    handleSupabaseError(fetchError)
  }

  if (!existing) {
    throw new Error('Membership not found')
  }

  const tier = existing.tier as MembershipTier
  const startDate = new Date()
  let endDate: Date | null = null

  if (tier.period === 'WEEKLY') {
    endDate = new Date(startDate.getTime() + 7 * 24 * 60 * 60 * 1000)
  } else if (tier.period === 'MONTHLY') {
    endDate = new Date(startDate.getTime() + 30 * 24 * 60 * 60 * 1000)
  } else if (tier.period === 'YEARLY') {
    endDate = new Date(startDate.getTime() + 365 * 24 * 60 * 60 * 1000)
  } else if (tier.period === 'LIFETIME') {
    endDate = null
  }

  const { data, error } = await supabase
    .from('memberships')
    .update({
      start_date: startDate.toISOString(),
      end_date: endDate?.toISOString() || null,
      status: 'PENDING'
    })
    .eq('id', membershipId)
    .select(`
      *,
      tier:membership_tiers(*)
    `)
    .single()

  if (error) {
    handleSupabaseError(error)
  }

  if (!data) {
    throw new Error('Failed to renew membership')
  }

  return data as Membership
}

