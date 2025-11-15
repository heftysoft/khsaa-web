/**
 * React Query hooks for events
 * 
 * These hooks use Supabase queries via the Events API client.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  fetchEvents, 
  fetchEvent, 
  joinEvent,
  fetchAllEventPayments,
  fetchEventPayments,
  updatePaymentStatus,
  type EventFilter,
  type EventPayment
} from '@/lib/api/events';

// Re-export types for convenience
export type { EventFilter, Event, EventDetails, EventPayment } from '@/lib/api/events';

/**
 * Query key factory for events
 */
export const eventKeys = {
  all: ['events'] as const,
  lists: () => [...eventKeys.all, 'list'] as const,
  list: (filter: EventFilter) => [...eventKeys.lists(), filter] as const,
  details: () => [...eventKeys.all, 'detail'] as const,
  detail: (id: string) => [...eventKeys.details(), id] as const,
  payments: () => [...eventKeys.all, 'payments'] as const,
  paymentsList: () => [...eventKeys.payments(), 'list'] as const,
  paymentsForEvent: (eventId: string) => [...eventKeys.payments(), 'event', eventId] as const,
};

/**
 * Fetch events with filter
 */
export function useEvents(filter: EventFilter = 'upcoming') {
  return useQuery({
    queryKey: eventKeys.list(filter),
    queryFn: () => fetchEvents(filter),
  });
}

/**
 * Fetch single event
 */
export function useEvent(eventId: string) {
  return useQuery({
    queryKey: eventKeys.detail(eventId),
    queryFn: () => fetchEvent(eventId),
    enabled: !!eventId,
  });
}

/**
 * Join event mutation
 */
export function useJoinEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: joinEvent,
    onSuccess: (_, eventId) => {
      // Invalidate event queries to refetch updated data
      queryClient.invalidateQueries({ queryKey: eventKeys.detail(eventId) });
      queryClient.invalidateQueries({ queryKey: eventKeys.lists() });
    },
  });
}

/**
 * Fetch all event payments (admin only)
 */
export function useAllEventPayments() {
  return useQuery({
    queryKey: eventKeys.paymentsList(),
    queryFn: fetchAllEventPayments,
  });
}

/**
 * Fetch payments for a specific event
 */
export function useEventPayments(eventId: string) {
  return useQuery({
    queryKey: eventKeys.paymentsForEvent(eventId),
    queryFn: () => fetchEventPayments(eventId),
    enabled: !!eventId,
  });
}

/**
 * Update payment status mutation (admin only)
 */
export function useUpdatePaymentStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ paymentId, status }: { paymentId: string; status: 'APPROVED' | 'REJECTED' }) =>
      updatePaymentStatus(paymentId, status),
    onSuccess: (data) => {
      // Invalidate payment queries to refetch updated data
      queryClient.invalidateQueries({ queryKey: eventKeys.paymentsList() });
      queryClient.invalidateQueries({ queryKey: eventKeys.paymentsForEvent(data.event_id) });
    },
  });
}

