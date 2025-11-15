import { createClient } from '@supabase/supabase-js'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from './types'

let supabaseClient: SupabaseClient<Database> | null = null

/**
 * Get or create the Supabase client instance (singleton pattern)
 * 
 * This function creates a single Supabase client instance that is reused
 * throughout the application. The client is initialized lazily on first access.
 * 
 * @returns Supabase client instance
 * @throws Error if required environment variables are missing
 */
export function getSupabaseClient(): SupabaseClient<Database> {
  if (supabaseClient) {
    return supabaseClient
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !anonKey) {
    throw new Error('Missing Supabase environment variables')
  }

  supabaseClient = createClient<Database>(url, anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      storage: typeof window !== 'undefined' ? window.localStorage : undefined
    },
    global: {
      headers: {
        'x-client-info': 'khsaa-web@1.0.0'
      }
    }
  })

  return supabaseClient
}

/**
 * Direct export of the Supabase client singleton
 * 
 * Use this for direct access to the Supabase client:
 * ```ts
 * import { supabase } from '@/lib/supabase/client'
 * const { data } = await supabase.from('events').select()
 * ```
 * 
 * For React components, prefer using the `useSupabase()` hook.
 */
export const supabase = getSupabaseClient()

