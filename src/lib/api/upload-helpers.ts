/**
 * File Upload Helper Functions
 * 
 * Convenience functions for common upload scenarios.
 * These wrap the main uploadFileToStorage function with sensible defaults.
 */

import { uploadFileToStorage, type UploadOptions } from './upload'
import { useSession } from '@/hooks/use-session'

/**
 * Upload user avatar
 * 
 * @param file - Image file
 * @param userId - User ID (optional, uses current user if not provided)
 * @returns Public URL of uploaded avatar
 */
export async function uploadAvatar(
  file: File,
  userId?: string
): Promise<string> {
  // Always get the current authenticated user's ID to ensure it matches auth.uid() in RLS
  const { supabase } = await import('@/lib/supabase/client')
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  
  if (authError || !user) {
    throw new Error('User must be authenticated to upload avatar')
  }
  
  // Use the authenticated user's ID (auth.uid()) to ensure RLS policy matches
  const authenticatedUserId = user.id
  
  // If userId is provided, verify it matches the authenticated user
  if (userId && userId !== authenticatedUserId) {
    throw new Error('Cannot upload avatar for a different user')
  }

  return uploadFileToStorage(file, {
    type: 'avatar',
    id: authenticatedUserId,
    maxSize: 2 * 1024 * 1024, // 2MB for avatars
    allowedTypes: ['image/jpeg', 'image/png', 'image/jpg', 'image/webp']
  })
}

/**
 * Upload user signature
 * 
 * @param file - Image file
 * @param userId - User ID (optional, uses current user if not provided)
 * @returns Public URL of uploaded signature
 */
export async function uploadSignature(
  file: File,
  userId?: string
): Promise<string> {
  // Always get the current authenticated user's ID to ensure it matches auth.uid() in RLS
  const { supabase } = await import('@/lib/supabase/client')
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  
  if (authError || !user) {
    throw new Error('User must be authenticated to upload signature')
  }
  
  // Use the authenticated user's ID (auth.uid()) to ensure RLS policy matches
  const authenticatedUserId = user.id
  
  // If userId is provided, verify it matches the authenticated user
  if (userId && userId !== authenticatedUserId) {
    throw new Error('Cannot upload signature for a different user')
  }

  return uploadFileToStorage(file, {
    type: 'signature',
    id: authenticatedUserId,
    maxSize: 2 * 1024 * 1024, // 2MB for signatures
    allowedTypes: ['image/jpeg', 'image/png', 'image/jpg', 'image/webp']
  })
}

/**
 * Upload event photo
 * 
 * @param file - Image file
 * @param eventId - Event ID
 * @returns Public URL of uploaded photo
 */
export async function uploadEventPhoto(
  file: File,
  eventId: string
): Promise<string> {
  return uploadFileToStorage(file, {
    type: 'event-photo',
    id: eventId,
    maxSize: 5 * 1024 * 1024, // 5MB for event photos
    allowedTypes: ['image/jpeg', 'image/png', 'image/jpg', 'image/webp']
  })
}

/**
 * Upload gallery image
 * 
 * @param file - Image file
 * @param albumId - Album ID (optional)
 * @returns Public URL of uploaded image
 */
export async function uploadGalleryImage(
  file: File,
  albumId?: string
): Promise<string> {
  return uploadFileToStorage(file, {
    type: 'gallery',
    albumId,
    maxSize: 5 * 1024 * 1024, // 5MB for gallery images
    allowedTypes: ['image/jpeg', 'image/png', 'image/jpg', 'image/webp']
  })
}

/**
 * Upload committee member photo
 * 
 * @param file - Image file
 * @param memberId - Committee member ID
 * @returns Public URL of uploaded photo
 */
export async function uploadCommitteePhoto(
  file: File,
  memberId: string
): Promise<string> {
  return uploadFileToStorage(file, {
    type: 'committee',
    id: memberId,
    maxSize: 2 * 1024 * 1024, // 2MB for committee photos
    allowedTypes: ['image/jpeg', 'image/png', 'image/jpg', 'image/webp']
  })
}

/**
 * Upload payment proof
 * 
 * @param file - Image or PDF file
 * @param userId - User ID (optional, uses current user if not provided)
 * @param paymentId - Payment ID (optional)
 * @returns Public URL of uploaded proof
 */
export async function uploadPaymentProof(
  file: File,
  userId?: string,
  paymentId?: string
): Promise<string> {
  if (!userId) {
    const { supabase } = await import('@/lib/supabase/client')
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      throw new Error('User must be authenticated to upload payment proof')
    }
    userId = user.id
  }

  const id = paymentId ? `${userId}/${paymentId}` : userId

  return uploadFileToStorage(file, {
    type: 'payment-proof',
    id,
    maxSize: 5 * 1024 * 1024, // 5MB for payment proofs
    allowedTypes: ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf']
  })
}

