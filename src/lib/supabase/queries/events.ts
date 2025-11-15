/**
 * Events query utilities for Supabase
 * 
 * These functions replace the Next.js API routes for events
 */

import { supabase } from '../client'
import { handleSupabaseError } from '../errors'
import type { Database } from '../types'

// Type definitions (will be replaced with generated types)
export interface Event {
  id: string
  title: string
  description: string
  date: string
  location: string
  capacity: number | null
  image: string
  is_paid: boolean
  price: number | null
  organizer_id: string
  membership_required: string | null
  created_at: string
  updated_at: string
  organizer?: {
    name: string | null
    email: string | null
  }
  _count?: {
    attendees: number
  }
}

export interface EventDetails extends Event {
  attendees?: Array<{
    user_id: string
    user: {
      name: string | null
      email: string | null
    }
  }>
}

export type EventFilter = 'upcoming' | 'past' | 'all'

/**
 * Fetch all events with optional filter
 * 
 * @param filter - Filter events by 'upcoming', 'past', or 'all'
 * @returns Array of events
 */
export async function getEvents(filter: EventFilter = 'upcoming'): Promise<Event[]> {
  const now = new Date().toISOString()
  
  let query = supabase
    .from('events')
    .select(`
      *,
      organizer:profiles!events_organizer_id_fkey(name, user_id)
    `)
    .order('date', { ascending: true })

  // Apply filter
  if (filter === 'upcoming') {
    query = query.gte('date', now)
  } else if (filter === 'past') {
    query = query.lt('date', now)
  }
  // 'all' doesn't need a filter

  const { data, error } = await query

  if (error) {
    handleSupabaseError(error)
  }

  // Get attendee counts
  const eventsWithCounts = await Promise.all(
    (data || []).map(async (event) => {
      const { count } = await supabase
        .from('event_attendees')
        .select('*', { count: 'exact', head: true })
        .eq('event_id', event.id)

      return {
        ...event,
        _count: {
          attendees: count || 0
        }
      }
    })
  )

  return eventsWithCounts as Event[]
}

/**
 * Fetch a single event by ID with full details
 * 
 * @param eventId - Event ID
 * @returns Event details with attendees
 */
export async function getEvent(eventId: string): Promise<EventDetails> {
  const { data, error } = await supabase
    .from('events')
    .select(`
      *,
      organizer:profiles!events_organizer_id_fkey(name, user_id)
    `)
    .eq('id', eventId)
    .single()

  if (error) {
    handleSupabaseError(error)
  }

  if (!data) {
    throw new Error('Event not found')
  }

  // Get attendees
  const { data: attendees, error: attendeesError } = await supabase
    .from('event_attendees')
    .select(`
      user_id,
      user:profiles!event_attendees_user_id_fkey(name, user_id)
    `)
    .eq('event_id', eventId)

  if (attendeesError) {
    handleSupabaseError(attendeesError)
  }

  // Get attendee count
  const { count } = await supabase
    .from('event_attendees')
    .select('*', { count: 'exact', head: true })
    .eq('event_id', eventId)

  return {
    ...data,
    _count: {
      attendees: count || 0
    },
    attendees: (attendees || []) as EventDetails['attendees']
  } as EventDetails
}

/**
 * Join an event (create event_attendees record)
 * 
 * @param eventId - Event ID
 * @param userId - User ID (optional, uses current user if not provided)
 * @returns Created attendee record
 */
export async function joinEvent(
  eventId: string,
  userId?: string
): Promise<{ event_id: string; user_id: string }> {
  // Get current user if userId not provided
  const { data: { user } } = await supabase.auth.getUser()
  const finalUserId = userId || user?.id

  if (!finalUserId) {
    throw new Error('User must be authenticated to join events')
  }

  const { data, error } = await supabase
    .from('event_attendees')
    .insert({
      event_id: eventId,
      user_id: finalUserId
    })
    .select()
    .single()

  if (error) {
    handleSupabaseError(error)
  }

  if (!data) {
    throw new Error('Failed to join event')
  }

  return data
}

/**
 * Leave an event (delete event_attendees record)
 * 
 * @param eventId - Event ID
 * @param userId - User ID (optional, uses current user if not provided)
 */
export async function leaveEvent(
  eventId: string,
  userId?: string
): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser()
  const finalUserId = userId || user?.id

  if (!finalUserId) {
    throw new Error('User must be authenticated to leave events')
  }

  const { error } = await supabase
    .from('event_attendees')
    .delete()
    .eq('event_id', eventId)
    .eq('user_id', finalUserId)

  if (error) {
    handleSupabaseError(error)
  }
}

/**
 * Check if user is attending an event
 * 
 * @param eventId - Event ID
 * @param userId - User ID (optional, uses current user if not provided)
 * @returns True if user is attending
 */
export async function isAttendingEvent(
  eventId: string,
  userId?: string
): Promise<boolean> {
  const { data: { user } } = await supabase.auth.getUser()
  const finalUserId = userId || user?.id

  if (!finalUserId) {
    return false
  }

  const { data, error } = await supabase
    .from('event_attendees')
    .select('event_id, user_id')
    .eq('event_id', eventId)
    .eq('user_id', finalUserId)
    .single()

  if (error && error.code !== 'PGRST116') {
    // PGRST116 is "not found" which is fine
    handleSupabaseError(error)
  }

  return !!data
}

// Event Payment Types
export interface EventPayment {
  id: string
  event_id: string
  user_id: string
  amount: number
  payment_method: string
  transaction_id: string
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | null
  proof: string | null
  created_at: string | null
  updated_at: string | null
  event?: {
    id: string
    title: string
  }
  user?: {
    id: string
    name: string | null
    email: string | null
  }
}

/**
 * Fetch all event payments (admin only)
 * 
 * @returns Array of event payments with event and user details
 */
export async function getAllEventPayments(): Promise<EventPayment[]> {
  // First, get all payments with event data
  const { data: paymentsData, error: paymentsError } = await supabase
    .from('event_payments')
    .select(`
      *,
      event:events(id, title)
    `)
    .order('created_at', { ascending: false })

  if (paymentsError) {
    handleSupabaseError(paymentsError)
  }

  if (!paymentsData || paymentsData.length === 0) {
    return []
  }

  // Get unique user IDs
  const userIds = [...new Set(paymentsData.map((p: any) => p.user_id))]

  // Fetch user profiles
  const { data: profilesData, error: profilesError } = await supabase
    .from('profiles')
    .select('user_id, name')
    .in('user_id', userIds)

  if (profilesError) {
    handleSupabaseError(profilesError)
  }

  // Create a map of user_id to profile
  const profilesMap = new Map(
    (profilesData || []).map((profile: any) => [profile.user_id, profile])
  )

  // Transform the data to match the expected format
  return paymentsData.map((payment: any) => {
    const profile = profilesMap.get(payment.user_id)
    return {
      id: payment.id,
      event_id: payment.event_id,
      user_id: payment.user_id,
      amount: payment.amount,
      payment_method: payment.payment_method,
      transaction_id: payment.transaction_id,
      status: payment.status,
      proof: payment.proof,
      created_at: payment.created_at,
      updated_at: payment.updated_at,
      event: payment.event ? {
        id: payment.event.id,
        title: payment.event.title
      } : undefined,
      user: profile ? {
        id: profile.user_id,
        name: profile.name,
        email: profile.user_id || '' // user_id - email needs to be fetched from auth.users separately
      } : {
        id: payment.user_id,
        name: null,
        email: payment.user_id || ''
      }
    }
  }) as EventPayment[]
}

/**
 * Fetch payments for a specific event
 * 
 * @param eventId - Event ID
 * @returns Array of event payments with user details
 */
export async function getEventPayments(eventId: string): Promise<EventPayment[]> {
  // First, get payments for the event
  const { data: paymentsData, error: paymentsError } = await supabase
    .from('event_payments')
    .select('*')
    .eq('event_id', eventId)
    .order('created_at', { ascending: false })

  if (paymentsError) {
    handleSupabaseError(paymentsError)
  }

  if (!paymentsData || paymentsData.length === 0) {
    return []
  }

  // Get unique user IDs
  const userIds = [...new Set(paymentsData.map((p: any) => p.user_id))]

  // Fetch user profiles
  const { data: profilesData, error: profilesError } = await supabase
    .from('profiles')
    .select('user_id, name')
    .in('user_id', userIds)

  if (profilesError) {
    handleSupabaseError(profilesError)
  }

  // Create a map of user_id to profile
  const profilesMap = new Map(
    (profilesData || []).map((profile: any) => [profile.user_id, profile])
  )

  // Transform the data to match the expected format
  return paymentsData.map((payment: any) => {
    const profile = profilesMap.get(payment.user_id)
    return {
      id: payment.id,
      event_id: payment.event_id,
      user_id: payment.user_id,
      amount: payment.amount,
      payment_method: payment.payment_method,
      transaction_id: payment.transaction_id,
      status: payment.status,
      proof: payment.proof,
      created_at: payment.created_at,
      updated_at: payment.updated_at,
      user: profile ? {
        id: profile.user_id,
        name: profile.name,
        email: profile.user_id || '' // user_id - email needs to be fetched from auth.users separately
      } : {
        id: payment.user_id,
        name: null,
        email: payment.user_id || ''
      }
    }
  }) as EventPayment[]
}

/**
 * Update event payment status (admin only)
 * 
 * @param paymentId - Payment ID
 * @param status - New status ('APPROVED' or 'REJECTED')
 * @returns Updated payment
 */
export async function updateEventPaymentStatus(
  paymentId: string,
  status: 'APPROVED' | 'REJECTED'
): Promise<EventPayment> {
  const { data, error } = await supabase
    .from('event_payments')
    .update({ 
      status,
      updated_at: new Date().toISOString()
    })
    .eq('id', paymentId)
    .select()
    .single()

  if (error) {
    handleSupabaseError(error)
  }

  if (!data) {
    throw new Error('Payment not found')
  }

  return data as EventPayment
}

