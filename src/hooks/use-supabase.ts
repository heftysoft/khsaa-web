'use client'

import { supabase } from '@/lib/supabase/client'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/lib/supabase/types'

/**
 * React hook to access the Supabase client
 * 
 * This hook provides access to the singleton Supabase client instance.
 * Use this in React components instead of directly importing the client.
 * 
 * @example
 * ```tsx
 * function MyComponent() {
 *   const supabase = useSupabase()
 *   const { data } = await supabase.from('events').select()
 * }
 * ```
 * 
 * @returns Supabase client instance
 */
export function useSupabase(): SupabaseClient<Database> {
  return supabase
}

