// Security headers for every page (uploads add their own stricter ones in their route)
const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
]

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone', // small self-contained server for the Docker image
  poweredByHeader: false,
  experimental: {
    // Images are up to 3 MB; leave room for the other form fields
    serverActions: { bodySizeLimit: '4mb' },
    // Client router cache: pages already visited/prefetched are reused instead of asking the server again
    staleTimes: { dynamic: 60, static: 300 },
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }]
  },
}

export default nextConfig
