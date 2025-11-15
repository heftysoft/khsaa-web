'use client'

import { useQuery } from '@tanstack/react-query'
import { getAlumni, type AlumniResponse } from '@/lib/supabase/queries/users'

/**
 * React Query hook for fetching alumni with pagination
 * 
 * @param page - Page number (1-indexed)
 * @param limit - Number of items per page
 * @returns React Query result with alumni data and pagination info
 */
export function useAlumni(page: number = 1, limit: number = 9) {
  return useQuery<AlumniResponse>({
    queryKey: ['alumni', page, limit],
    queryFn: () => getAlumni(page, limit),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
  })
}

