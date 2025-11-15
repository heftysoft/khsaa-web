/**
 * File Upload API client
 * 
 * This module provides file upload functionality using Supabase Storage.
 * It replaces the old `/api/upload` endpoint that used SFTP.
 * 
 * All uploads are client-side compatible for static export.
 */

import { uploadFile, STORAGE_BUCKETS } from '@/lib/supabase/storage'

/**
 * Upload a file to Supabase Storage
 * 
 * This function determines the appropriate bucket based on the file type
 * and uploads the file with proper organization.
 * 
 * @param file - File to upload
 * @param options - Upload options
 * @returns Public URL of the uploaded file
 * @throws Error if upload fails
 * 
 * @example
 * ```ts
 * const file = event.target.files[0]
 * const url = await uploadFileToStorage(file, {
 *   type: 'event-photo',
 *   eventId: 'event-123'
 * })
 * ```
 */
export interface UploadOptions {
  /** Type of file being uploaded */
  type: 'avatar' | 'signature' | 'event-photo' | 'gallery' | 'committee' | 'payment-proof'
  /** Optional ID for organizing files (event ID, user ID, etc.) */
  id?: string
  /** Optional album ID for gallery images */
  albumId?: string
  /** Maximum file size in bytes (default: 5MB) */
  maxSize?: number
  /** Allowed MIME types */
  allowedTypes?: string[]
  /** Upload progress callback */
  onProgress?: (progress: number) => void
}

/**
 * Generate file path based on upload type
 */
function generateFilePath(file: File, options: UploadOptions): string {
  const timestamp = Date.now()
  const sanitizedName = file.name
    .toLowerCase()
    .replace(/[^a-z0-9.]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
  
  const filename = `${timestamp}-${sanitizedName}`

  switch (options.type) {
    case 'avatar':
    case 'signature':
      return `users/${options.id || 'temp'}/${options.type}/${filename}`
    
    case 'event-photo':
      return `events/${options.id || 'temp'}/${filename}`
    
    case 'gallery':
      return `gallery/${options.albumId || 'temp'}/${filename}`
    
    case 'committee':
      return `committee/${options.id || 'temp'}/${filename}`
    
    case 'payment-proof':
      return `payments/${options.id || 'temp'}/${filename}`
    
    default:
      return `uploads/${filename}`
  }
}

/**
 * Determine bucket based on upload type
 */
function getBucketForType(type: UploadOptions['type']): string {
  // Public files go to public bucket
  if (type === 'event-photo' || type === 'gallery' || type === 'committee') {
    return STORAGE_BUCKETS.PUBLIC
  }
  
  // Private files go to private bucket
  return STORAGE_BUCKETS.PRIVATE
}

/**
 * Upload a file to Supabase Storage
 * 
 * @param file - File to upload
 * @param options - Upload options
 * @returns Public URL of the uploaded file
 */
export async function uploadFileToStorage(
  file: File,
  options: UploadOptions
): Promise<string> {
  // Validate file size
  const maxSize = options.maxSize || 5 * 1024 * 1024 // 5MB default
  if (file.size > maxSize) {
    throw new Error(`File size exceeds maximum of ${maxSize / 1024 / 1024}MB`)
  }

  // Validate file type
  const allowedTypes = options.allowedTypes || ['image/jpeg', 'image/png', 'image/jpg', 'image/webp', 'application/pdf']
  if (!allowedTypes.includes(file.type)) {
    throw new Error(`File type ${file.type} is not allowed. Allowed types: ${allowedTypes.join(', ')}`)
  }

  // Determine bucket and path
  const bucket = getBucketForType(options.type)
  const path = generateFilePath(file, options)

  // Upload file
  try {
    const url = await uploadFile(bucket, path, file, {
      maxSize,
      allowedTypes,
      onProgress: options.onProgress
    })

    return url
  } catch (error: any) {
    throw new Error(`Failed to upload file: ${error.message}`)
  }
}

/**
 * Delete a file from Supabase Storage
 * 
 * @param url - Public URL of the file to delete
 * @param type - Type of file (to determine bucket)
 */
export async function deleteFileFromStorage(
  url: string,
  type: UploadOptions['type']
): Promise<void> {
  try {
    // Extract path from URL
    // Supabase URLs are like: https://[project].supabase.co/storage/v1/object/public/[bucket]/[path]
    const urlObj = new URL(url)
    const pathParts = urlObj.pathname.split('/')
    const bucketIndex = pathParts.indexOf('public') + 1
    const bucket = pathParts[bucketIndex]
    const path = pathParts.slice(bucketIndex + 1).join('/')

    if (!bucket || !path) {
      throw new Error('Invalid file URL')
    }

    const { deleteFile } = await import('@/lib/supabase/storage')
    await deleteFile(bucket, path)
  } catch (error: any) {
    throw new Error(`Failed to delete file: ${error.message}`)
  }
}

