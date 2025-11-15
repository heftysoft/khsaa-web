/**
 * Gallery API client
 * 
 * This module uses Supabase queries instead of Next.js API routes.
 * All functions are client-side compatible for static export.
 */

import { 
  getGalleryItems, 
  getAlbums, 
  getAlbum,
  type Album,
  type GalleryItem 
} from '@/lib/supabase/queries/gallery';

// Re-export types for convenience
export type { Album, GalleryItem } from '@/lib/supabase/queries/gallery';

/**
 * Fetch all gallery items
 * 
 * @param albumId - Optional album ID to filter by
 * @returns Array of gallery items
 */
export async function fetchGalleryItems(albumId?: string): Promise<GalleryItem[]> {
  return getGalleryItems(albumId);
}

/**
 * Fetch all albums
 * 
 * @returns Array of albums
 */
export async function fetchAlbums(): Promise<Album[]> {
  return getAlbums();
}

/**
 * Fetch single album with photos
 * 
 * @param albumId - Album ID
 * @returns Album with photos
 */
export async function fetchAlbum(albumId: string): Promise<Album & { photos: GalleryItem[] }> {
  const album = await getAlbum(albumId);
  return {
    ...album,
    photos: album.photos || []
  };
}

