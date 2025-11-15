/**
 * Payment Info query utilities for Supabase
 * 
 * These functions replace the Next.js API routes for payment info
 */

import { supabase } from '../client'
import { handleSupabaseError } from '../errors'

// Type definitions (will be replaced with generated types)
export interface PaymentInfo {
  id: string
  bank_info: string | null
  bkash_info: string | null
  nagad_info: string | null
  rocket_info: string | null
  created_at: string
  updated_at: string
}

/**
 * Fetch payment information (singleton)
 * 
 * @returns Payment info or null if not found
 */
export async function getPaymentInfo(): Promise<PaymentInfo | null> {
  // Get the singleton record - there should only be one payment_info record
  // Using limit(1) and handling the case where no record exists
  const { data, error } = await supabase
    .from('payment_info')
    .select('*')
    .limit(1)

  if (error) {
    handleSupabaseError(error)
  }

  // Return the first record if it exists, otherwise null
  if (data && data.length > 0) {
    return data[0] as PaymentInfo
  }

  return null
}

/**
 * Update payment information (admin only)
 * 
 * @param updates - Payment info fields to update
 * @returns Updated payment info
 */
export async function updatePaymentInfo(
  updates: Partial<Omit<PaymentInfo, 'id' | 'created_at' | 'updated_at'>>
): Promise<PaymentInfo> {
  // First, check if a record exists
  const existing = await getPaymentInfo()

  if (existing) {
    // Update existing record
    const { data: updateData, error: updateError } = await supabase
      .from('payment_info')
      .update(updates)
      .eq('id', existing.id)
      .select()
      .single()

    if (updateError) {
      handleSupabaseError(updateError)
    }

    if (!updateData) {
      throw new Error('Failed to update payment info')
    }

    return updateData as PaymentInfo
  } else {
    // Create new record if it doesn't exist
    // Generate a UUID for the id if needed, or use '1' as singleton
    const { data: createData, error: createError } = await supabase
      .from('payment_info')
      .insert({
        ...updates
      })
      .select()
      .single()

    if (createError) {
      handleSupabaseError(createError)
    }

    if (!createData) {
      throw new Error('Failed to create payment info')
    }

    return createData as PaymentInfo
  }
}


