import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  output: 'export', // Enable static export
  // Skip API routes during static export
  pageExtensions: ['tsx', 'ts', 'jsx', 'js'],
  experimental: {
    serverActions: {
      bodySizeLimit: '10mb',
    },
    viewTransition: true,
  },
  // Exclude API routes from static export
  generateBuildId: async () => {
    return 'static-export'
  },
  images: {
    unoptimized: true, // Required for static export
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'khs-aa.org',
        port: '',
        pathname: '/**/*',
        search: '',
      },
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
        port: '',
        pathname: '/**/*',
        search: '',
      },
      {
        protocol: 'https',
        hostname: 'platform-lookaside.fbsbx.com',
        port: '',
        pathname: '/**/*',
        // search: 'asid',
      },
    ],
  },
};

export default nextConfig;
