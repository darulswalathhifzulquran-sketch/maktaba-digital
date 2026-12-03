import type { NextConfig } from 'next';
const backend = (process.env.BACKEND_API_URL || process.env.NEXT_PUBLIC_API_URL || '').replace(/\/+$/, '');
const nextConfig: NextConfig = {
  // Route public PDFs through the edge proxy, rather than a Function's response
  // body limit. The existing handler remains the local-development fallback.
  async rewrites() {
    return {
      beforeFiles: backend ? [{
        source: '/api/reader-pdf/:volumeId(\\d+)',
        destination: `${backend}/public/volumes/:volumeId/pdf/`,
      }] : [],
      afterFiles: [],
      fallback: [],
    };
  },
};
export default nextConfig;
