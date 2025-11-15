/**
 * Notifications API client
 * 
 * This module uses Supabase queries instead of Next.js API routes.
 * All functions are client-side compatible for static export.
 */

import {
  getUserNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  createNotification,
  getUnreadNotificationCount,
  type Notification
} from '@/lib/supabase/queries/notifications';

// Re-export types for convenience
export type { Notification } from '@/lib/supabase/queries/notifications';

/**
 * Fetch current user's notifications
 * 
 * @param unreadOnly - If true, only fetch unread notifications
 * @returns Array of notifications
 */
export async function fetchNotifications(unreadOnly: boolean = false): Promise<Notification[]> {
  return getUserNotifications(unreadOnly);
}

/**
 * Mark a notification as read
 * 
 * @param notificationId - Notification ID
 * @returns Updated notification
 */
export async function markAsRead(notificationId: string): Promise<Notification> {
  return markNotificationAsRead(notificationId);
}

/**
 * Mark all notifications as read
 * 
 * @returns Number of notifications updated
 */
export async function markAllAsRead(): Promise<number> {
  return markAllNotificationsAsRead();
}

/**
 * Create a notification (admin only)
 * 
 * @param userId - User ID to send notification to
 * @param title - Notification title
 * @param message - Notification message
 * @param type - Notification type (default: 'SYSTEM')
 * @returns Created notification
 */
export async function createNotificationForUser(
  userId: string,
  title: string,
  message: string,
  type: string = 'SYSTEM'
): Promise<Notification> {
  return createNotification(userId, title, message, type);
}

/**
 * Get unread notification count
 * 
 * @returns Count of unread notifications
 */
export async function fetchUnreadCount(): Promise<number> {
  return getUnreadNotificationCount();
}

