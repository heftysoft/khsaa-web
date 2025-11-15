/**
 * Users query utilities for Supabase
 * 
 * These functions replace the Next.js API routes for users
 */

import { supabase } from '../client'
import { handleSupabaseError } from '../errors'

// Type definitions (will be replaced with generated types)
// Note: This interface uses camelCase to match frontend expectations
// The conversion functions handle snake_case <-> camelCase transformation
export interface Profile {
  id: string
  userId: string
  name: string | null
  fatherName: string | null
  motherName: string | null
  presentAddress: string | null
  permanentAddress: string | null
  mobileNumber: string | null
  birthday: string | null
  nationality: string | null
  religion: string | null
  sscRegNumber: string | null
  sscRollNumber: string | null
  passingYear: number | null
  occupation: string | null
  employerName: string | null
  designation: string | null
  employerAddress: string | null
  reference: string | null
  signature: string | null
  photo: string | null
  socialLinks: Record<string, any> | null
  membershipType: string
  membershipStatus: string
  role: string
  status: string
  createdAt: string
  updatedAt: string
  rejectionReason?: string | null
}

export interface AdminUser {
  id: string
  email: string
  name: string | null
  role: string
  status: string
  image: string | null
  createdAt: string
  profile: Profile | null
  membership: {
    id: string
    tierId: string
    startDate: string
    endDate: string | null
    status: string
    type: string
  } | null
}

export interface AlumniProfile {
  id: string
  email: string
  name: string | null
  createdAt: string
  profile: {
    passingYear: number | null
    occupation: string | null
    designation: string | null
    employerName: string | null
    photo: string | null
    socialLinks: {
      facebook?: string
      linkedin?: string
      twitter?: string
      instagram?: string
    } | null
    presentAddress: string | null
    mobileNumber: string | null
    membershipType: 'LIFETIME' | 'HONORABLE' | 'GENERAL' | null
  } | null
}

export interface AlumniResponse {
  alumni: AlumniProfile[]
  pagination: {
    total: number
    pages: number
    currentPage: number
    limit: number
  }
}

/**
 * Fetch current user's profile
 * 
 * @returns User profile in camelCase format for frontend
 */
export async function getCurrentUserProfile(): Promise<Profile | null> {
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return null
  }

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', user.id)
    .single()

  if (error) {
    if (error.code === 'PGRST116') {
      // Not found - user doesn't have a profile yet
      return null
    }
    handleSupabaseError(error)
  }

  if (!data) {
    return null
  }

  // Convert snake_case to camelCase for frontend
  return convertProfileToCamelCase(data as Profile) as Profile
}

/**
 * Fetch a user profile by user ID
 * 
 * @param userId - User ID
 * @returns User profile
 */
export async function getUserProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', userId)
    .single()

  if (error) {
    if (error.code === 'PGRST116') {
      return null
    }
    handleSupabaseError(error)
  }

  if (!data) {
    return null
  }

  // Convert snake_case to camelCase for frontend
  return convertProfileToCamelCase(data as Profile) as Profile
}

/**
 * Fetch all users (admin only)
 * 
 * @returns Array of user profiles
 */
export async function getAllUsers(): Promise<Profile[]> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    handleSupabaseError(error)
  }

  if (!data) {
    return []
  }

  // Convert all profiles to camelCase
  return data.map((profile: any) => convertProfileToCamelCase(profile as Profile) as Profile)
}

/**
 * Fetch all users with admin details (admin only)
 * Includes membership and profile data
 * 
 * @returns Array of admin user objects
 */
export async function getAllUsersForAdmin(): Promise<AdminUser[]> {
  // Get all profiles with their user data
  const { data: profiles, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    handleSupabaseError(error)
  }

  if (!profiles || profiles.length === 0) {
    return []
  }

  // Get all memberships with tiers
  const { data: memberships, error: membershipsError } = await supabase
    .from('memberships')
    .select(`
      *,
      membership_tiers (
        type
      )
    `)
    .order('created_at', { ascending: false })

  if (membershipsError) {
    handleSupabaseError(membershipsError)
  }

  // Group memberships by user_id and get the latest one
  const membershipsByUser = new Map<string, any>()
  if (memberships) {
    for (const membership of memberships) {
      const userId = membership.user_id
      if (!membershipsByUser.has(userId)) {
        membershipsByUser.set(userId, membership)
      }
    }
  }

  // Get user emails from auth.users (if accessible)
  // Note: This might require a database function or service role
  // For now, we'll return empty email and let the frontend handle it
  const userIds = profiles.map((p: any) => p.user_id)

  // Transform profiles to AdminUser format
  const users: AdminUser[] = profiles.map((profile: any) => {
    const convertedProfile = convertProfileToCamelCase(profile as Profile) as Profile
    const membership = membershipsByUser.get(profile.user_id)

    return {
      id: profile.user_id,
      email: '', // Email is in auth.users, not accessible via RLS - will need to be fetched separately
      name: convertedProfile.name,
      role: convertedProfile.role,
      status: convertedProfile.status,
      image: convertedProfile.photo,
      createdAt: profile.created_at,
      profile: convertedProfile,
      membership: membership ? {
        id: membership.id,
        tierId: membership.tier_id,
        startDate: membership.start_date,
        endDate: membership.end_date,
        status: membership.status,
        type: membership.membership_tiers?.type || membership.tier_type || 'GENERAL',
      } : null,
    }
  })

  return users
}

/**
 * Update user profile
 * 
 * @param updates - Profile fields to update
 * @returns Updated profile
 */
export async function updateUserProfile(updates: Partial<Profile>): Promise<Profile> {
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('User not authenticated')
  }

  // Convert camelCase to snake_case for database
  const snakeCaseUpdates = convertKeysToSnakeCase(updates)

  const { data, error } = await supabase
    .from('profiles')
    .update(snakeCaseUpdates)
    .eq('user_id', user.id)
    .select()
    .single()

  if (error) {
    handleSupabaseError(error)
  }

  if (!data) {
    throw new Error('Failed to update profile')
  }

  // Convert snake_case to camelCase for frontend
  return convertProfileToCamelCase(data as Profile) as Profile
}

/**
 * Verify a user (admin only)
 * 
 * @param userId - User ID to verify
 * @returns Updated profile
 */
export async function verifyUser(userId: string): Promise<Profile> {
  // Verify user is authenticated and is admin
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) {
    throw new Error('You must be logged in to verify users')
  }

  const { data, error } = await supabase
    .from('profiles')
    .update({ status: 'VERIFIED' })
    .eq('user_id', userId)
    .select()
    .single()

  if (error) {
    // Provide more helpful error message for RLS violations
    if (error.code === '42501' || error.message.includes('row-level security')) {
      throw new Error('Permission denied: You must be an administrator to verify users. Please ensure your account has ADMIN role.')
    }
    handleSupabaseError(error)
  }

  if (!data) {
    throw new Error('Failed to verify user')
  }

  // Convert snake_case to camelCase for frontend
  return convertProfileToCamelCase(data as Profile) as Profile
}

/**
 * Reject a user (admin only)
 * 
 * @param userId - User ID to reject
 * @param reason - Optional rejection reason
 * @returns Updated profile
 */
export async function rejectUser(userId: string, reason?: string): Promise<Profile> {
  // Verify user is authenticated
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) {
    throw new Error('You must be logged in to reject users')
  }

  const updateData: Record<string, any> = { status: 'REJECTED' }
  if (reason) {
    updateData.rejection_reason = reason
  }

  const { data, error } = await supabase
    .from('profiles')
    .update(updateData)
    .eq('user_id', userId)
    .select()
    .single()

  if (error) {
    // Provide more helpful error message for RLS violations
    if (error.code === '42501' || error.message.includes('row-level security')) {
      throw new Error('Permission denied: You must be an administrator to reject users. Please ensure your account has ADMIN role.')
    }
    handleSupabaseError(error)
  }

  if (!data) {
    throw new Error('Failed to reject user')
  }

  // Convert snake_case to camelCase for frontend
  return convertProfileToCamelCase(data as Profile) as Profile
}

/**
 * Delete a user (admin only)
 * 
 * Note: This deletes the user's profile. The auth user record
 * should be deleted separately via Supabase Auth Admin API if needed.
 * 
 * @param userId - User ID to delete
 */
export async function deleteUser(userId: string): Promise<void> {
  // Verify user is authenticated
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) {
    throw new Error('You must be logged in to delete users')
  }

  // Delete user's profile
  const { error: profileError } = await supabase
    .from('profiles')
    .delete()
    .eq('user_id', userId)

  if (profileError) {
    // Provide more helpful error message for RLS violations
    if (profileError.code === '42501' || profileError.message.includes('row-level security')) {
      throw new Error('Permission denied: You must be an administrator to delete users. Please ensure your account has ADMIN role.')
    }
    handleSupabaseError(profileError)
  }

  // Note: To delete the auth user, you would need to use Supabase Admin API
  // This is typically done server-side or via Edge Function
  // For now, we only delete the profile record
}

/**
 * Update user membership status (admin only)
 * 
 * @param userId - User ID
 * @param status - New membership status (ACTIVE, PENDING, CANCELLED)
 * @returns Updated profile
 */
export async function updateUserMembershipStatus(
  userId: string,
  status: 'ACTIVE' | 'PENDING' | 'CANCELLED'
): Promise<Profile> {
  // Verify user is authenticated
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) {
    throw new Error('You must be logged in to update user membership status')
  }

  // Update the user's membership status in their profile
  const { data, error } = await supabase
    .from('profiles')
    .update({ membership_status: status })
    .eq('user_id', userId)
    .select()
    .single()

  if (error) {
    // Provide more helpful error message for RLS violations
    if (error.code === '42501' || error.message.includes('row-level security')) {
      throw new Error('Permission denied: You must be an administrator to update user membership status. Please ensure your account has ADMIN role.')
    }
    handleSupabaseError(error)
  }

  if (!data) {
    throw new Error('Failed to update user membership status')
  }

  // Convert snake_case to camelCase for frontend
  return convertProfileToCamelCase(data as Profile) as Profile
}

/**
 * Convert camelCase string to snake_case
 * Examples: 'employerAddress' -> 'employer_address', 'sscRegNumber' -> 'ssc_reg_number'
 */
function camelToSnakeCase(str: string): string {
  // Only convert if the string contains uppercase letters (indicating camelCase)
  if (!/[A-Z]/.test(str)) {
    return str // Already in snake_case or lowercase
  }
  return str.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`)
}

/**
 * Convert snake_case string to camelCase
 * Examples: 'employer_address' -> 'employerAddress', 'ssc_reg_number' -> 'sscRegNumber'
 */
function snakeToCamelCase(str: string): string {
  return str.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase())
}

/**
 * Convert an object with camelCase keys to snake_case keys
 * Handles nested objects and arrays
 */
function convertKeysToSnakeCase<T extends Record<string, any>>(obj: T): Record<string, any> {
  const result: Record<string, any> = {}
  for (const [key, value] of Object.entries(obj)) {
    const snakeKey = camelToSnakeCase(key)
    
    // Handle nested objects (like socialLinks)
    if (value && typeof value === 'object' && !Array.isArray(value) && !(value instanceof Date)) {
      result[snakeKey] = convertKeysToSnakeCase(value)
    } else {
      result[snakeKey] = value
    }
  }
  return result
}

/**
 * Convert an object with snake_case keys to camelCase keys
 * Handles nested objects and arrays
 */
function convertKeysToCamelCase<T extends Record<string, any>>(obj: T): Record<string, any> {
  const result: Record<string, any> = {}
  for (const [key, value] of Object.entries(obj)) {
    const camelKey = snakeToCamelCase(key)
    
    // Handle nested objects
    if (value && typeof value === 'object' && !Array.isArray(value) && !(value instanceof Date)) {
      result[camelKey] = convertKeysToCamelCase(value)
    } else {
      result[camelKey] = value
    }
  }
  return result
}

/**
 * Convert database profile (snake_case) to frontend profile (camelCase)
 */
function convertProfileToCamelCase(profile: any): Profile {
  const converted = convertKeysToCamelCase(profile)
  
  // Map specific fields
  return {
    ...converted,
    userId: converted.userId || converted.user_id || profile.user_id,
    createdAt: converted.createdAt || converted.created_at || profile.created_at,
    updatedAt: converted.updatedAt || converted.updated_at || profile.updated_at,
    membershipType: converted.membershipType || converted.membership_type || profile.membership_type,
    membershipStatus: converted.membershipStatus || converted.membership_status || profile.membership_status,
  } as Profile
}

/**
 * Fetch alumni directory (public - only verified users)
 * 
 * Returns paginated list of verified alumni with their profile information.
 * This is a public endpoint that doesn't require authentication.
 * 
 * @param page - Page number (1-indexed)
 * @param limit - Number of items per page
 * @returns Alumni response with pagination info
 */
export async function getAlumni(page: number = 1, limit: number = 9): Promise<AlumniResponse> {
  try {
    // Calculate offset
    const offset = (page - 1) * limit

    // Get total count of verified alumni
    const { count, error: countError } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'VERIFIED')

    if (countError) {
      console.error('Error counting alumni:', countError)
      throw new Error(`Failed to count alumni: ${countError.message}`)
    }

    const total = count || 0
    const pages = Math.ceil(total / limit)

    // Fetch paginated verified alumni
    const { data: profiles, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('status', 'VERIFIED')
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (error) {
      console.error('Error fetching alumni:', error)
      // Provide more helpful error message
      if (error.code === '42501' || error.message.includes('row-level security')) {
        throw new Error(
          'Access denied: The alumni directory requires public read access to profiles. ' +
          'Please ensure the RLS policy allows public SELECT on profiles table for verified users.'
        )
      }
      throw new Error(`Failed to fetch alumni: ${error.message}`)
    }

    if (!profiles || profiles.length === 0) {
      return {
        alumni: [],
        pagination: {
          total,
          pages,
          currentPage: page,
          limit,
        },
      }
    }

    // Transform profiles to AlumniProfile format
    const alumni: AlumniProfile[] = profiles.map((profile: any) => {
      const converted = convertProfileToCamelCase(profile as Profile) as Profile

      // Parse social links if it's a JSON string
      let socialLinks = null
      if (profile.social_links) {
        try {
          socialLinks = typeof profile.social_links === 'string' 
            ? JSON.parse(profile.social_links) 
            : profile.social_links
        } catch {
          socialLinks = null
        }
      }

      return {
        id: profile.user_id,
        email: '', // Email is in auth.users - not accessible via RLS from client
        // TODO: Add email to profiles table or create database function to join auth.users
        name: converted.name,
        createdAt: profile.created_at,
        profile: {
          passingYear: converted.passingYear,
          occupation: converted.occupation,
          designation: converted.designation,
          employerName: converted.employerName,
          photo: converted.photo,
          socialLinks: socialLinks as AlumniProfile['profile']['socialLinks'],
          presentAddress: converted.presentAddress,
          mobileNumber: converted.mobileNumber,
          membershipType: (converted.membershipType as 'LIFETIME' | 'HONORABLE' | 'GENERAL') || null,
        },
      }
    })

    return {
      alumni,
      pagination: {
        total,
        pages,
        currentPage: page,
        limit,
      },
    }
  } catch (error) {
    console.error('Error in getAlumni:', error)
    throw error
  }
}
