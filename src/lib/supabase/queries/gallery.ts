/**
 * Gallery query utilities for Supabase
 * 
 * These functions replace the Next.js API routes for gallery
 */

import { supabase } from '../client'
import { handleSupabaseError } from '../errors'

// Type definitions (will be replaced with generated types)
export interface Album {
  id: string
  title: string
  description: string | null
  created_at: string
  updated_at: string
  photos?: GalleryItem[]
}

export interface GalleryItem {
  id: string
  title: string
  image: string
  category: string
  order: number
  album_id: string | null
  created_at: string
  updated_at: string
  album?: Album
}

/**
 * Fetch all gallery items
 * 
 * @param albumId - Optional album ID to filter by
 * @returns Array of gallery items
 */
export async function getGalleryItems(albumId?: string): Promise<GalleryItem[]> {
  let query = supabase
    .from('gallery')
    .select(`
      *,
      album:albums(*)
    `)
    .order('order', { ascending: true })
    .order('created_at', { ascending: false })

  if (albumId) {
    query = query.eq('album_id', albumId)
  }

  const { data, error } = await query

  if (error) {
    handleSupabaseError(error)
  }

  return (data || []) as GalleryItem[]
}

/**
 * Fetch all albums
 * 
 * @returns Array of albums
 */
export async function getAlbums(): Promise<Album[]> {
  const { data, error } = await supabase
    .from('albums')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    handleSupabaseError(error)
  }

  return (data || []) as Album[]
}

/**
 * Fetch a single album by ID with photos
 * 
 * @param albumId - Album ID
 * @returns Album with photos
 */
export async function getAlbum(albumId: string): Promise<Album> {
  const { data, error } = await supabase
    .from('albums')
    .select(`
      *,
      photos:gallery(*)
    `)
    .eq('id', albumId)
    .single()

  if (error) {
    handleSupabaseError(error)
  }

  if (!data) {
    throw new Error('Album not found')
  }

  return data as Album
}

/**
 * Fetch gallery items by category
 * 
 * @param category - Category name
 * @returns Array of gallery items in the category
 */
export async function getGalleryItemsByCategory(
  category: string
): Promise<GalleryItem[]> {
  const { data, error } = await supabase
    .from('gallery')
    .select(`
      *,
      album:albums(*)
    `)
    .eq('category', category)
    .order('order', { ascending: true })
    .order('created_at', { ascending: false })

  if (error) {
    handleSupabaseError(error)
  }

  return (data || []) as GalleryItem[]
}

