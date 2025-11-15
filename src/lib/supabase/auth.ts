/**
 * Supabase Authentication Utilities
 * 
 * These functions replace NextAuth authentication methods
 */

import { supabase } from './client'
import { handleSupabaseError } from './errors'
import type { AuthError } from '@supabase/supabase-js'

/**
 * Sign in with email and password
 * 
 * @param email - User email
 * @param password - User password
 * @returns User session
 * @throws Error if authentication fails
 */
export async function signInWithPassword(
  email: string,
  password: string
) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  })

  if (error) {
    // Convert Supabase auth errors to user-friendly messages
    if (error.message.includes('Invalid login credentials')) {
      throw new Error('Invalid email or password')
    }
    if (error.message.includes('Email not confirmed')) {
      throw new Error('Please verify your email before signing in')
    }
    handleSupabaseError(error)
  }

  return data
}

/**
 * Sign up with email and password
 * 
 * @param email - User email
 * @param password - User password
 * @param name - User name (optional, will be stored in metadata)
 * @returns User session
 * @throws Error if registration fails
 */
export async function signUpWithPassword(
  email: string,
  password: string,
  name?: string
) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        name: name || email.split('@')[0] // Use email prefix if name not provided
      },
      emailRedirectTo: `${window.location.origin}/dashboard`
    }
  })

  if (error) {
    // Convert Supabase auth errors to user-friendly messages
    if (error.message.includes('User already registered')) {
      throw new Error('An account with this email already exists')
    }
    if (error.message.includes('Password')) {
      throw new Error('Password must be at least 6 characters')
    }
    handleSupabaseError(error)
  }

  return data
}

/**
 * Sign in with OAuth provider (Google, Facebook, etc.)
 * 
 * @param provider - OAuth provider name ('google', 'facebook')
 * @param redirectTo - URL to redirect to after OAuth (defaults to dashboard)
 * @returns OAuth redirect URL
 */
export async function signInWithOAuth(
  provider: 'google' | 'facebook',
  redirectTo?: string
) {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: redirectTo || `${window.location.origin}/dashboard`,
      queryParams: {
        access_type: 'offline',
        prompt: 'consent'
      }
    }
  })

  if (error) {
    handleSupabaseError(error)
  }

  return data
}

/**
 * Sign out current user
 * 
 * @returns Promise that resolves when sign out is complete
 */
export async function signOut() {
  const { error } = await supabase.auth.signOut()

  if (error) {
    handleSupabaseError(error)
  }
}

/**
 * Reset password (send password reset email)
 * 
 * @param email - User email
 * @returns Promise that resolves when email is sent
 */
export async function resetPassword(email: string) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`
  })

  if (error) {
    if (error.message.includes('not found')) {
      throw new Error('No account found with this email')
    }
    handleSupabaseError(error)
  }
}

/**
 * Update user password
 * 
 * @param newPassword - New password
 * @returns Promise that resolves when password is updated
 */
export async function updatePassword(newPassword: string) {
  const { error } = await supabase.auth.updateUser({
    password: newPassword
  })

  if (error) {
    if (error.message.includes('same')) {
      throw new Error('New password must be different from current password')
    }
    handleSupabaseError(error)
  }
}

/**
 * Get current user
 * 
 * @returns Current user or null
 */
export async function getCurrentUser() {
  const { data: { user }, error } = await supabase.auth.getUser()

  if (error) {
    // Not authenticated is not an error
    if (error.message.includes('JWT')) {
      return null
    }
    handleSupabaseError(error)
  }

  return user
}

/**
 * Check if user is authenticated
 * 
 * @returns True if user is authenticated
 */
export async function isAuthenticated(): Promise<boolean> {
  const user = await getCurrentUser()
  return !!user
}

