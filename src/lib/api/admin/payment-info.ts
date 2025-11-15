/**
 * Payment Info Admin API client
 * 
 * This module uses Supabase queries instead of Next.js API routes.
 * All functions are client-side compatible for static export.
 */

import {
  getPaymentInfo,
  updatePaymentInfo,
  type PaymentInfo
} from '@/lib/supabase/queries/payment-info';

// Re-export types for convenience
export type { PaymentInfo } from '@/lib/supabase/queries/payment-info';

/**
 * Fetch payment information
 * 
 * @returns Payment info or null
 */
export async function fetchPaymentInfo(): Promise<PaymentInfo | null> {
  return getPaymentInfo();
}

/**
 * Update payment information (admin only)
 * 
 * @param updates - Payment info fields to update
 * @returns Updated payment info
 */
export async function updatePaymentInformation(
  updates: Partial<Omit<PaymentInfo, 'id' | 'created_at' | 'updated_at'>>
): Promise<PaymentInfo> {
  return updatePaymentInfo(updates);
}

