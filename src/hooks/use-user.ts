'use client'

import { useSession } from './use-session'
import type { User } from '@supabase/supabase-js'

/**
 * React hook to access the current authenticated user
 * 
 * This hook provides convenient access to the current user from the session.
 * 
 * @example
 * ```tsx
 * function MyComponent() {
 *   const { user, loading } = useUser()
 *   
 *   if (loading) return <div>Loading...</div>
 *   if (!user) return <div>Not authenticated</div>
 *   
 *   return <div>Welcome, {user.email}</div>
 * }
 * ```
 * 
 * @returns Object with user and loading state
 */
export function useUser() {
  const { session, loading } = useSession()
  return {
    user: session?.user ?? null,
    loading
  }
}

