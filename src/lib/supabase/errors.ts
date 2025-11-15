import type { PostgrestError } from '@supabase/supabase-js'

/**
 * Custom Supabase error class with additional context
 */
export class SupabaseError extends Error {
  constructor(
    message: string,
    public code?: string,
    public details?: string,
    public hint?: string
  ) {
    super(message)
    this.name = 'SupabaseError'
  }

  /**
   * Create a SupabaseError from a PostgrestError
   */
  static fromPostgrestError(error: PostgrestError): SupabaseError {
    return new SupabaseError(
      error.message,
      error.code,
      error.details,
      error.hint
    )
  }

  /**
   * Check if error is a specific Postgres error code
   */
  isCode(code: string): boolean {
    return this.code === code
  }
}

/**
 * Handle Supabase errors and convert them to SupabaseError
 * 
 * @param error - Unknown error from Supabase operation
 * @throws SupabaseError
 */
export function handleSupabaseError(error: unknown): never {
  if (error instanceof SupabaseError) {
    throw error
  }
  
  if (error && typeof error === 'object' && 'code' in error) {
    throw SupabaseError.fromPostgrestError(error as PostgrestError)
  }
  
  throw new SupabaseError('An unknown error occurred')
}

/**
 * Check if an error is a Supabase error
 */
export function isSupabaseError(error: unknown): error is SupabaseError {
  return error instanceof SupabaseError
}

/**
 * Check if an error is a PostgrestError
 */
export function isPostgrestError(error: unknown): error is PostgrestError {
  return (
    error !== null &&
    typeof error === 'object' &&
    'code' in error &&
    'message' in error &&
    'details' in error
  )
}

