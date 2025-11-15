/**
 * Supabase server-side client utilities
 * 
 * For use in Next.js Server Components, Server Actions, and API Routes
 * Note: This is primarily for SSR/SSG scenarios. For static export,
 * use the client-side client instead.
 */

import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import type { Database } from './types'

/**
 * Create a Supabase client for server-side usage
 * 
 * This client is configured to work with Next.js server components
 * and maintains the user's session via cookies.
 * 
 * @returns Supabase client instance
 * @throws Error if required environment variables are missing
 * 
 * @example
 * ```ts
 * // In a Server Component
 * import { createServerSupabaseClient } from '@/lib/supabase/server'
 * 
 * export default async function Page() {
 *   const supabase = createServerSupabaseClient()
 *   const { data } = await supabase.from('events').select()
 *   return <div>...</div>
 * }
 * ```
 */
export function createServerSupabaseClient() {
  const cookieStore = cookies()

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !anonKey) {
    throw new Error('Missing Supabase environment variables')
  }

  return createServerClient<Database>(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          )
        } catch {
          // The `setAll` method was called from a Server Component.
          // This can be ignored if you have middleware refreshing
          // user sessions.
        }
      }
    }
  })
}

/**
 * Get the current user's session on the server
 * 
 * @returns Session object or null
 */
export async function getServerSession() {
  const supabase = createServerSupabaseClient()
  const {
    data: { session }
  } = await supabase.auth.getSession()
  return session
}

/**
 * Get the current user on the server
 * 
 * @returns User object or null
 */
export async function getServerUser() {
  const supabase = createServerSupabaseClient()
  const {
    data: { user }
  } = await supabase.auth.getUser()
  return user
}

