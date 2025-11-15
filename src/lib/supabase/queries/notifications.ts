/**
 * Notifications query utilities for Supabase
 * 
 * These functions replace the Next.js API routes for notifications
 */

import { supabase } from '../client'
import { handleSupabaseError } from '../errors'

// Type definitions (will be replaced with generated types)
export interface Notification {
  id: string
  user_id: string
  title: string
  message: string
  type: string
  read: boolean
  created_at: string
  updated_at: string
}

/**
 * Fetch current user's notifications
 * 
 * @param unreadOnly - If true, only fetch unread notifications
 * @returns Array of notifications
 */
export async function getUserNotifications(
  unreadOnly: boolean = false
): Promise<Notification[]> {
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('User must be authenticated to fetch notifications')
  }

  let query = supabase
    .from('notifications')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (unreadOnly) {
    query = query.eq('read', false)
  }

  const { data, error } = await query

  if (error) {
    handleSupabaseError(error)
  }

  return (data || []) as Notification[]
}

/**
 * Mark a notification as read
 * 
 * @param notificationId - Notification ID
 * @returns Updated notification
 */
export async function markNotificationAsRead(
  notificationId: string
): Promise<Notification> {
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('User must be authenticated to mark notifications as read')
  }

  const { data, error } = await supabase
    .from('notifications')
    .update({ read: true })
    .eq('id', notificationId)
    .eq('user_id', user.id) // Ensure user owns the notification
    .select()
    .single()

  if (error) {
    handleSupabaseError(error)
  }

  if (!data) {
    throw new Error('Failed to mark notification as read')
  }

  return data as Notification
}

/**
 * Mark all notifications as read
 * 
 * @returns Number of notifications updated
 */
export async function markAllNotificationsAsRead(): Promise<number> {
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('User must be authenticated to mark notifications as read')
  }

  const { count, error } = await supabase
    .from('notifications')
    .update({ read: true })
    .eq('user_id', user.id)
    .eq('read', false)
    .select('id', { count: 'exact', head: true })

  if (error) {
    handleSupabaseError(error)
  }

  return count || 0
}

/**
 * Create a notification (admin only)
 * 
 * @param userId - User ID to send notification to
 * @param title - Notification title
 * @param message - Notification message
 * @param type - Notification type
 * @returns Created notification
 */
export async function createNotification(
  userId: string,
  title: string,
  message: string,
  type: string = 'SYSTEM'
): Promise<Notification> {
  const { data, error } = await supabase
    .from('notifications')
    .insert({
      user_id: userId,
      title,
      message,
      type,
      read: false
    })
    .select()
    .single()

  if (error) {
    handleSupabaseError(error)
  }

  if (!data) {
    throw new Error('Failed to create notification')
  }

  return data as Notification
}

/**
 * Get unread notification count
 * 
 * @returns Count of unread notifications
 */
export async function getUnreadNotificationCount(): Promise<number> {
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return 0
  }

  const { count, error } = await supabase
    .from('notifications')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .eq('read', false)

  if (error) {
    handleSupabaseError(error)
  }

  return count || 0
}

