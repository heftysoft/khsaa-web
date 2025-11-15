'use client'

/**
 * Session Provider
 * 
 * This component has been replaced by SupabaseProvider.
 * This file is kept for backward compatibility but now uses Supabase.
 * 
 * @deprecated Use SupabaseProvider from @/providers/supabase-provider instead
 */

import React from "react"
import { SupabaseProvider } from "@/providers/supabase-provider"

export function SessionProvider({
  children
}: React.PropsWithChildren) {
  // Use SupabaseProvider instead of NextAuth SessionProvider
  // Note: SupabaseProvider doesn't accept additional props like NextAuth's SessionProvider
  return <SupabaseProvider>{children}</SupabaseProvider>
}
