'use client';

/**
 * Auth Provider
 * 
 * This provider wraps the application with Supabase authentication.
 * It replaces NextAuth's SessionProvider.
 * 
 * The SupabaseProvider manages session state and provides it to all child components.
 */

import { SupabaseProvider } from './supabase-provider';

export default function AuthProvider({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <SupabaseProvider>{children}</SupabaseProvider>;
}