/**
 * Static Data Utilities
 * For static export, we can pre-generate data at build time
 */

/**
 * Fetch data from API and save as static JSON
 * This can be run at build time to generate static data files
 */
export async function generateStaticData() {
  // This would be called during build to generate static JSON files
  // Example: Fetch events, save to public/data/events.json
  // Then client can fetch from /data/events.json instead of /api/events
}

/**
 * Load static data from public directory
 * Client-side only - for static export
 */
export async function loadStaticData<T>(path: string): Promise<T> {
  // For static export, always fetch from public directory
  const response = await fetch(`/${path}`);
  if (!response.ok) {
    throw new Error(`Failed to load static data: ${path}`);
  }
  return response.json();
}

