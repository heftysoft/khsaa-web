'use client'

import { useState, useEffect } from 'react'
import { getDisplayableUrl } from '@/lib/supabase/storage-helpers'

/**
 * React hook to get a displayable URL for storage files
 * 
 * This hook handles both public and private bucket files:
 * - Public bucket files: Returns the stored URL as-is
 * - Private bucket files: Generates a signed URL from the stored path
 * 
 * @param urlOrPath - Either a full URL, storage path, or bucket/path format
 * @returns The displayable URL, loading state, and error
 * 
 * @example
 * ```tsx
 * function MyComponent() {
 *   const { url, loading } = useDisplayableUrl(profile?.photo)
 *   
 *   if (loading) return <div>Loading...</div>
 *   if (!url) return <div>No image</div>
 *   
 *   return <img src={url} alt="Profile" />
 * }
 * ```
 */
export function useDisplayableUrl(urlOrPath: string | null | undefined) {
  const [url, setUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    let mounted = true

    async function fetchUrl() {
      if (!urlOrPath) {
        if (mounted) {
          setUrl(null)
          setLoading(false)
        }
        return
      }

      try {
        setLoading(true)
        setError(null)
        const displayableUrl = await getDisplayableUrl(urlOrPath)
        
        if (mounted) {
          setUrl(displayableUrl)
          setLoading(false)
        }
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err : new Error('Failed to get displayable URL'))
          setUrl(null)
          setLoading(false)
        }
      }
    }

    fetchUrl()

    return () => {
      mounted = false
    }
  }, [urlOrPath])

  return { url, loading, error }
}

