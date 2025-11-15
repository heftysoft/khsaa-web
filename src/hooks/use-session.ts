'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase/client'
import type { Session } from '@supabase/supabase-js'

/**
 * React hook to access the current Supabase session
 * 
 * This hook manages the authentication session state and automatically
 * updates when the session changes (login, logout, token refresh, etc.).
 * 
 * @example
 * ```tsx
 * function MyComponent() {
 *   const { session, loading } = useSession()
 *   
 *   if (loading) return <div>Loading...</div>
 *   if (!session) return <div>Not authenticated</div>
 *   
 *   return <div>Welcome, {session.user.email}</div>
 * }
 * ```
 * 
 * @returns Object with session and loading state
 */
export function useSession() {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true

    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (mounted) {
        setSession(session)
        setLoading(false)
      }
    })

    // Listen for auth changes
    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) {
        setSession(session)
        setLoading(false)
      }
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  return { session, loading }
}

