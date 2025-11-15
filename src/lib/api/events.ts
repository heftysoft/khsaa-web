/**
 * Events API client
 * 
 * This module uses Supabase queries instead of Next.js API routes.
 * All functions are client-side compatible for static export.
 */

import { 
  getEvents, 
  getEvent, 
  joinEvent as joinEventQuery,
  getAllEventPayments,
  getEventPayments,
  updateEventPaymentStatus,
  type EventFilter,
  type EventPayment
} from '@/lib/supabase/queries/events';
import type { Event, EventDetails } from '@/lib/supabase/queries/events';

// Re-export types for convenience
export type { Event, EventDetails, EventFilter, EventPayment } from '@/lib/supabase/queries/events';

/**
 * Fetch events with optional filter
 * 
 * @param filter - Filter events by 'upcoming', 'past', or 'all'
 * @returns Array of events
 */
export async function fetchEvents(filter: EventFilter = 'upcoming'): Promise<Event[]> {
  return getEvents(filter);
}

/**
 * Fetch single event by ID
 * 
 * @param eventId - Event ID
 * @returns Event details with attendees
 */
export async function fetchEvent(eventId: string): Promise<EventDetails> {
  return getEvent(eventId);
}

/**
 * Join an event
 * 
 * @param eventId - Event ID
 * @returns Success status
 */
export async function joinEvent(eventId: string): Promise<{ success: boolean; message?: string }> {
  try {
    await joinEventQuery(eventId);
    return { success: true };
  } catch (error: any) {
    return { 
      success: false, 
      message: error.message || 'Failed to join event' 
    };
  }
}

/**
 * Fetch all event payments (admin only)
 * 
 * @returns Array of event payments with event and user details
 */
export async function fetchAllEventPayments(): Promise<EventPayment[]> {
  return getAllEventPayments();
}

/**
 * Fetch payments for a specific event
 * 
 * @param eventId - Event ID
 * @returns Array of event payments with user details
 */
export async function fetchEventPayments(eventId: string): Promise<EventPayment[]> {
  return getEventPayments(eventId);
}

/**
 * Update event payment status (admin only)
 * 
 * @param paymentId - Payment ID
 * @param status - New status ('APPROVED' or 'REJECTED')
 * @returns Updated payment
 */
export async function updatePaymentStatus(
  paymentId: string,
  status: 'APPROVED' | 'REJECTED'
): Promise<EventPayment> {
  return updateEventPaymentStatus(paymentId, status);
}

