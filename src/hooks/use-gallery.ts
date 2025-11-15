/**
 * React Query hooks for gallery
 */

import { useQuery } from '@tanstack/react-query';
import { fetchGalleryItems, fetchAlbums, fetchAlbum } from '@/lib/api/gallery';

/**
 * Query key factory for gallery
 */
export const galleryKeys = {
  all: ['gallery'] as const,
  items: () => [...galleryKeys.all, 'items'] as const,
  albums: () => [...galleryKeys.all, 'albums'] as const,
  album: (id: string) => [...galleryKeys.all, 'album', id] as const,
};

/**
 * Fetch all gallery items
 */
export function useGalleryItems() {
  return useQuery({
    queryKey: galleryKeys.items(),
    queryFn: fetchGalleryItems,
  });
}

/**
 * Fetch all albums
 */
export function useAlbums() {
  return useQuery({
    queryKey: galleryKeys.albums(),
    queryFn: fetchAlbums,
  });
}

/**
 * Fetch single album with photos
 */
export function useAlbum(albumId: string) {
  return useQuery({
    queryKey: galleryKeys.album(albumId),
    queryFn: () => fetchAlbum(albumId),
    enabled: !!albumId,
  });
}

