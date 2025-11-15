/**
 * Storage Helper Functions
 * 
 * Utility functions for working with Supabase Storage URLs,
 * especially for handling private bucket files that need signed URLs.
 */

import { getFileUrl, getSignedUrl, STORAGE_BUCKETS } from './storage'

/**
 * Get a displayable URL for a file
 * 
 * This function handles both public and private bucket files:
 * - Public bucket files: Returns the stored URL as-is
 * - Private bucket files: Generates a signed URL from the stored path
 * 
 * @param urlOrPath - Either a full URL, storage path, or bucket/path format
 * @returns A URL that can be used to display the file
 */
export async function getDisplayableUrl(
  urlOrPath: string | null | undefined
): Promise<string | null> {
  if (!urlOrPath) {
    return null
  }

  // If it's already a full URL (starts with http), handle it
  if (urlOrPath.startsWith('http')) {
    // Check if it's a malformed private bucket URL using public endpoint
    if (urlOrPath.includes('/storage/v1/object/public/khsaa-private')) {
      // Extract the path and generate a signed URL
      const pathMatch = urlOrPath.match(/khsaa-private\/(.+)$/)
      if (pathMatch) {
        const path = pathMatch[1]
        return await getSignedUrl(STORAGE_BUCKETS.PRIVATE, path)
      }
    }
    
    // If it's a valid public URL or already a signed URL, return as-is
    if (urlOrPath.includes('/storage/v1/object/public/') && !urlOrPath.includes('khsaa-private')) {
      return urlOrPath
    }
    
    // If it's already a signed URL (has token parameter), return as-is
    if (urlOrPath.includes('?token=')) {
      return urlOrPath
    }
  }

  // Check if it's in the format "bucket-name/path/to/file"
  if (urlOrPath.startsWith(`${STORAGE_BUCKETS.PRIVATE}/`)) {
    // Extract the path (remove bucket prefix)
    const path = urlOrPath.replace(`${STORAGE_BUCKETS.PRIVATE}/`, '')
    
    // Verify the path format is correct (should not start with /)
    const cleanPath = path.startsWith('/') ? path.slice(1) : path
    
    try {
      return await getSignedUrl(STORAGE_BUCKETS.PRIVATE, cleanPath)
    } catch (error) {
      // If it's a file not found error, return null instead of throwing
      // This allows components to handle missing images gracefully
      const errorMessage = error instanceof Error ? error.message : String(error)
      if (errorMessage.includes('not found') || errorMessage.includes('does not exist') || errorMessage.includes('400')) {
        console.warn(`File not found or inaccessible: ${cleanPath}`, error)
        return null // Return null so components can show placeholder
      }
      
      // Re-throw other errors with additional context
      if (error instanceof Error) {
        throw new Error(
          `Failed to get displayable URL for private file:\n${error.message}\n` +
          `Stored path: ${urlOrPath}\n` +
          `Extracted path: ${cleanPath}`
        )
      }
      throw error
    }
  }

  if (urlOrPath.startsWith(`${STORAGE_BUCKETS.PUBLIC}/`)) {
    // Extract the path (remove bucket prefix)
    const path = urlOrPath.replace(`${STORAGE_BUCKETS.PUBLIC}/`, '')
    return await getFileUrl(STORAGE_BUCKETS.PUBLIC, path)
  }

  // If it's just a path, infer bucket from path structure
  if (urlOrPath.startsWith('users/') || urlOrPath.startsWith('payments/')) {
    return await getSignedUrl(STORAGE_BUCKETS.PRIVATE, urlOrPath)
  }

  // Default to public bucket
  return await getFileUrl(STORAGE_BUCKETS.PUBLIC, urlOrPath)
}

/**
 * Check if a URL is from a private bucket
 */
export function isPrivateBucketUrl(url: string): boolean {
  return url.includes('khsaa-private') || url.includes(STORAGE_BUCKETS.PRIVATE)
}

/**
 * Extract the storage path from a full URL
 */
export function extractStoragePath(url: string): string | null {
  // Match patterns like:
  // - /storage/v1/object/public/bucket-name/path/to/file.jpg
  // - /storage/v1/object/sign/bucket-name/path/to/file.jpg
  const match = url.match(/\/storage\/v1\/object\/(?:public|sign)\/[^/]+\/(.+)$/)
  return match ? match[1] : null
}

