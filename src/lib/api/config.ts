/**
 * API Configuration
 * Centralized configuration for API endpoints
 */

export const apiConfig = {
  // Use static data files instead of API routes
  useStaticData: process.env.NEXT_PUBLIC_USE_STATIC_DATA === 'true',
  
  // External API URL (for Supabase, REST API, etc.)
  externalApiUrl: process.env.NEXT_PUBLIC_EXTERNAL_API_URL,
  
  // Base URL for API calls
  get baseUrl(): string {
    if (this.externalApiUrl) {
      return this.externalApiUrl;
    }
    if (this.useStaticData) {
      return '/data'; // Static JSON files in public/data/
    }
    return '/api'; // Next.js API routes
  },
  
  // Check if we're in static export mode
  isStaticExport: process.env.NEXT_PUBLIC_STATIC_EXPORT === 'true',
};

