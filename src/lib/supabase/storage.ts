import { supabase } from './client'
import { handleSupabaseError } from './errors'

/**
 * Storage bucket names
 * Based on creative phase decision: Hybrid approach - Buckets by privacy + folders by type
 */
export const STORAGE_BUCKETS = {
  PUBLIC: 'khsaa-public',
  PRIVATE: 'khsaa-private'
} as const

/**
 * File upload options
 */
export interface UploadOptions {
  /** Maximum file size in bytes (default: 5MB) */
  maxSize?: number
  /** Allowed MIME types */
  allowedTypes?: string[]
  /** Whether to show upload progress */
  onProgress?: (progress: number) => void
}

/**
 * Upload a file to Supabase Storage
 * 
 * Note: Progress tracking is limited. Supabase Storage doesn't provide
 * native progress events, so we simulate progress based on file size.
 * 
 * @param bucket - Storage bucket name
 * @param path - File path within the bucket (e.g., 'users/user-id/avatar.jpg')
 * @param file - File to upload
 * @param options - Upload options
 * @returns Public URL of the uploaded file
 * @throws SupabaseError if upload fails
 * 
 * @example
 * ```ts
 * const file = event.target.files[0]
 * const url = await uploadFile(
 *   STORAGE_BUCKETS.PUBLIC,
 *   'events/event-id/photo.jpg',
 *   file,
 *   { onProgress: (progress) => console.log(`${progress}%`) }
 * )
 * ```
 */
export async function uploadFile(
  bucket: string,
  path: string,
  file: File,
  options: UploadOptions = {}
): Promise<string> {
  const { maxSize = 5 * 1024 * 1024, allowedTypes, onProgress } = options

  // Validate file size
  if (file.size > maxSize) {
    throw new Error(`File size exceeds maximum of ${maxSize / 1024 / 1024}MB`)
  }

  // Validate file type
  if (allowedTypes && !allowedTypes.includes(file.type)) {
    throw new Error(`File type ${file.type} is not allowed`)
  }

  // Simulate progress (Supabase doesn't provide native progress events)
  // We'll show 50% during upload, then 100% on completion
  if (onProgress) {
    onProgress(50) // Show 50% during upload
  }

  // Upload file
  const { data, error } = await supabase.storage.from(bucket).upload(path, file, {
    cacheControl: '3600',
    upsert: false
  })

  if (error) {
    if (onProgress) {
      onProgress(0) // Reset on error
    }
    
    // Extract error message and status code
    const errorMessage = (error as any)?.message || String(error)
    const statusCode = (error as any)?.statusCode || (error as any)?.status
    
    // Check for 403 Forbidden (Storage RLS policy violation)
    if (statusCode === 403 || errorMessage.includes('403') || errorMessage.includes('Forbidden') || errorMessage.includes('Unauthorized')) {
      throw new Error(
        `Upload denied (403 Forbidden). Storage bucket RLS policy violation.\n\n` +
        `Bucket: ${bucket}\n` +
        `Path: ${path}\n\n` +
        `This error occurs when the storage bucket "${bucket}" doesn't have RLS policies configured\n` +
        `or the policy doesn't allow your user role to upload files.\n\n` +
        `For committee photos, you need:\n` +
        `1. ADMIN role in your profile (check: SELECT role FROM profiles WHERE user_id = auth.uid())\n` +
        `2. Storage policy that allows admins to INSERT files to the "${bucket}" bucket\n\n` +
        `To fix this:\n` +
        `1. Go to Supabase Dashboard > Storage > Policies\n` +
        `2. Select bucket "${bucket}"\n` +
        `3. Create a policy:\n` +
        `   - Policy name: "Admins can upload to ${bucket}"\n` +
        `   - Operation: INSERT\n` +
        `   - Target roles: authenticated\n` +
        `   - WITH CHECK expression:\n` +
        `     bucket_id = '${bucket}' AND\n` +
        `     EXISTS (\n` +
        `       SELECT 1 FROM profiles\n` +
        `       WHERE user_id = auth.uid() AND role = 'ADMIN'\n` +
        `     )\n\n` +
        `See: supabase/migrations/20250127000002_storage_policies.sql for complete policy definitions.`
      )
    }
    
    // Provide more specific error messages for common issues
    if (statusCode === 400 || errorMessage.includes('400') || errorMessage.includes('Bad Request')) {
      // Check for bucket not found
      if (errorMessage.includes('Bucket not found') || 
          errorMessage.includes('does not exist') ||
          errorMessage.includes('not found')) {
        throw new Error(
          `Storage bucket "${bucket}" does not exist. Please create it in your Supabase dashboard:\n` +
          `1. Go to Storage in Supabase Dashboard\n` +
          `2. Create a new bucket named "${bucket}"\n` +
          `3. Set it to ${bucket === STORAGE_BUCKETS.PUBLIC ? 'public' : 'private'} access\n` +
          `4. Configure RLS policies to allow authenticated users to upload files`
        )
      }
      
      // Check for RLS policy violation
      if (errorMessage.includes('row-level security') || 
          errorMessage.includes('RLS') ||
          errorMessage.includes('policy') ||
          errorMessage.includes('permission denied') ||
          errorMessage.includes('Unauthorized')) {
        // Extract path info for better error message
        const pathInfo = path.split('/')
        const userIdInPath = pathInfo.length > 1 ? pathInfo[1] : 'unknown'
        
        throw new Error(
          `Upload denied by Row Level Security (RLS) policy.\n\n` +
          `Bucket: ${bucket}\n` +
          `Path: ${path}\n` +
          `User ID in path: ${userIdInPath}\n\n` +
          `The RLS policy requires that the first folder in the path matches auth.uid().\n` +
          `For path structure: users/{user_id}/signature/file.jpg\n` +
          `The policy checks: (storage.foldername(name))[1] = auth.uid()\n\n` +
          `Possible issues:\n` +
          `1. The user ID in the path doesn't match the authenticated user's UUID\n` +
          `2. The RLS policy expression needs to be: ((bucket_id = '${bucket}') AND ((storage.foldername(name))[1] = (auth.uid())::text))\n` +
          `3. Make sure the policy is set for INSERT operations with WITH CHECK expression`
        )
      }
      
      // Check for duplicate file
      if (errorMessage.includes('duplicate') || errorMessage.includes('already exists')) {
        throw new Error(`File already exists at path: ${path}. Try uploading with a different filename.`)
      }
      
      // Generic 400 error with helpful message
      throw new Error(
        `Upload failed (400 Bad Request): ${errorMessage}\n` +
        `Bucket: ${bucket}\n` +
        `Path: ${path}\n` +
        `Possible causes:\n` +
        `- Bucket "${bucket}" does not exist (create it in Supabase Dashboard)\n` +
        `- RLS policies don't allow uploads (configure policies in Storage > Policies)\n` +
        `- Invalid file path or permissions`
      )
    }
    
    // Use the standard error handler for other errors
    handleSupabaseError(error)
  }

  if (!data) {
    if (onProgress) {
      onProgress(0) // Reset on error
    }
    throw new Error('Upload failed: No data returned')
  }

  // Complete progress
  if (onProgress) {
    onProgress(100)
  }

  // Get URL based on bucket type
  // For private buckets, return the path (not a URL) so we can generate signed URLs on-demand
  // For public buckets, return the public URL
  if (bucket === STORAGE_BUCKETS.PRIVATE) {
    // For private buckets, return the storage path
    // The path will be stored in the database and signed URLs will be generated on-demand
    // Format: bucket-name/path/to/file.jpg
    return `${bucket}/${path}`
  } else {
    // For public buckets, use public URL
    const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(path)
    return urlData.publicUrl
  }
}

/**
 * Delete a file from Supabase Storage
 * 
 * @param bucket - Storage bucket name
 * @param path - File path within the bucket
 * @throws SupabaseError if deletion fails
 * 
 * @example
 * ```ts
 * await deleteFile(STORAGE_BUCKETS.PUBLIC, 'events/event-id/photo.jpg')
 * ```
 */
export async function deleteFile(bucket: string, path: string): Promise<void> {
  const { error } = await supabase.storage.from(bucket).remove([path])

  if (error) {
    handleSupabaseError(error)
  }
}

/**
 * Get a URL for a file in Supabase Storage
 * 
 * For public buckets, returns a public URL.
 * For private buckets, returns a signed URL (temporary, expires in 1 hour).
 * 
 * @param bucket - Storage bucket name
 * @param path - File path within the bucket
 * @returns Public URL (for public buckets) or signed URL (for private buckets)
 * 
 * @example
 * ```ts
 * // Public bucket
 * const url = getFileUrl(STORAGE_BUCKETS.PUBLIC, 'events/event-id/photo.jpg')
 * 
 * // Private bucket (returns signed URL)
 * const url = await getFileUrl(STORAGE_BUCKETS.PRIVATE, 'users/user-id/avatar.jpg')
 * ```
 */
export async function getFileUrl(bucket: string, path: string): Promise<string> {
  if (bucket === STORAGE_BUCKETS.PRIVATE) {
    // For private buckets, generate a signed URL
    const { data, error } = await supabase.storage
      .from(bucket)
      .createSignedUrl(path, 3600) // 1 hour expiration

    if (error) {
      handleSupabaseError(error)
    }

    if (!data) {
      throw new Error('Failed to generate signed URL for private file')
    }

    return data.signedUrl
  } else {
    // For public buckets, use public URL
    const { data } = supabase.storage.from(bucket).getPublicUrl(path)
    return data.publicUrl
  }
}

/**
 * Get a signed URL for a private file
 * 
 * Signed URLs are temporary URLs that allow access to private files.
 * They expire after a specified duration.
 * 
 * @param bucket - Storage bucket name
 * @param path - File path within the bucket
 * @param expiresIn - Expiration time in seconds (default: 3600 = 1 hour)
 * @returns Signed URL
 * @throws SupabaseError if URL generation fails
 * 
 * @example
 * ```ts
 * const url = await getSignedUrl(
 *   STORAGE_BUCKETS.PRIVATE,
 *   'users/user-id/payment-proof.jpg',
 *   7200 // 2 hours
 * )
 * ```
 */
export async function getSignedUrl(
  bucket: string,
  path: string,
  expiresIn: number = 3600
): Promise<string> {
  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, expiresIn)

  if (error) {
    // Provide more specific error messages
    const errorMessage = (error as any)?.message || String(error)
    const statusCode = (error as any)?.statusCode || (error as any)?.status
    
    if (statusCode === 400 || errorMessage.includes('400') || errorMessage.includes('Bad Request')) {
      if (errorMessage.includes('not found') || errorMessage.includes('does not exist')) {
        throw new Error(
          `File not found at path: ${path}\n` +
          `Bucket: ${bucket}\n` +
          `The file may not have been uploaded successfully, or the path stored in the database is incorrect.`
        )
      }
      if (errorMessage.includes('row-level security') || errorMessage.includes('RLS') || errorMessage.includes('policy')) {
        throw new Error(
          `Access denied by RLS policy when generating signed URL.\n` +
          `Bucket: ${bucket}\n` +
          `Path: ${path}\n` +
          `Please ensure your storage bucket has RLS policies that allow authenticated users to SELECT (read) files.`
        )
      }
      throw new Error(
        `Failed to generate signed URL (400 Bad Request): ${errorMessage}\n` +
        `Bucket: ${bucket}\n` +
        `Path: ${path}\n` +
        `Possible causes:\n` +
        `- File doesn't exist at this path\n` +
        `- RLS policy doesn't allow reading this file\n` +
        `- Invalid path format`
      )
    }
    
    handleSupabaseError(error)
  }

  if (!data) {
    throw new Error('Failed to generate signed URL: No data returned')
  }

  return data.signedUrl
}

/**
 * List files in a storage bucket path
 * 
 * @param bucket - Storage bucket name
 * @param path - Folder path within the bucket
 * @returns Array of file objects
 * @throws SupabaseError if listing fails
 * 
 * @example
 * ```ts
 * const files = await listFiles(STORAGE_BUCKETS.PUBLIC, 'events/event-id')
 * ```
 */
export async function listFiles(bucket: string, path: string = '') {
  const { data, error } = await supabase.storage.from(bucket).list(path)

  if (error) {
    handleSupabaseError(error)
  }

  return data ?? []
}

