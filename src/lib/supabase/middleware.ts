/**
 * Supabase middleware utilities
 * 
 * For use in Next.js middleware to refresh user sessions
 */

import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import type { Database } from './types'

/**
 * Create a Supabase client for middleware usage
 * 
 * This client is configured to work with Next.js middleware
 * and handles session refresh automatically.
 * 
 * @param request - Next.js request object
 * @returns Supabase client instance
 */
export function createMiddlewareSupabaseClient(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !anonKey) {
    throw new Error('Missing Supabase environment variables')
  }

  let response = NextResponse.next({
    request: {
      headers: request.headers
    }
  })

  const supabase = createServerClient<Database>(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) =>
          request.cookies.set(name, value)
        )
        response = NextResponse.next({
          request: {
            headers: request.headers
          }
        })
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        )
      }
    }
  })

  return { supabase, response }
}

/**
 * Refresh user session in middleware
 * 
 * This should be called in your Next.js middleware to ensure
 * user sessions are kept fresh.
 * 
 * @param request - Next.js request object
 * @returns NextResponse with refreshed session
 * 
 * @example
 * ```ts
 * // middleware.ts
 * import { refreshSession } from '@/lib/supabase/middleware'
 * 
 * export async function middleware(request: NextRequest) {
 *   const { response } = await refreshSession(request)
 *   return response
 * }
 * ```
 */
export async function refreshSession(request: NextRequest) {
  const { supabase, response } = createMiddlewareSupabaseClient(request)
  await supabase.auth.getUser()
  return response
}

