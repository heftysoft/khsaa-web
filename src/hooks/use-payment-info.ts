/**
 * React Query hooks for payment info
 * 
 * These hooks use Supabase queries via the Payment Info API client.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  fetchPaymentInfo,
  updatePaymentInformation,
  type PaymentInfo
} from '@/lib/api/admin/payment-info';

// Re-export types for convenience
export type { PaymentInfo } from '@/lib/api/admin/payment-info';

/**
 * Query key factory for payment info
 */
export const paymentInfoKeys = {
  all: ['paymentInfo'] as const,
  current: () => [...paymentInfoKeys.all, 'current'] as const,
};

/**
 * Fetch payment information
 */
export function usePaymentInfo() {
  return useQuery({
    queryKey: paymentInfoKeys.current(),
    queryFn: fetchPaymentInfo,
  });
}

/**
 * Update payment information mutation (admin only)
 */
export function useUpdatePaymentInfo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updatePaymentInformation,
    onSuccess: () => {
      // Invalidate payment info query to refetch
      queryClient.invalidateQueries({ queryKey: paymentInfoKeys.current() });
    },
  });
}

