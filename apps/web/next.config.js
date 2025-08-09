/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    ppr: false,
    reactCompiler: false,
  },
  // Enable route segment caching
  typescript: {
    ignoreBuildErrors: false,
  },
  eslint: {
    ignoreDuringBuilds: false,
  },
  // Production optimizations
  poweredByHeader: false,
  compress: true,
  // Asset optimization
  images: {
    domains: [],
    formats: ['image/webp', 'image/avif'],
  },
  // Headers for security and performance
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
        ],
      },
      {
        source: '/api/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-store, no-cache, must-revalidate, proxy-revalidate',
          },
        ],
      },
    ];
  },
  // Redirects for old routes
  async redirects() {
    return [
      {
        source: '/dashboard',
        destination: '/',
        permanent: true,
      },
    ];
  },
  // Runtime configuration
  serverRuntimeConfig: {},
  publicRuntimeConfig: {
    version: process.env.npm_package_version,
  },
  // Webpack configuration for the monorepo
  webpack: (config, { buildId, dev, isServer, defaultLoaders, webpack }) => {
    // Handle monorepo package imports
    config.resolve.alias = {
      ...config.resolve.alias,
      '@': require('path').resolve(__dirname, './'),
      '@/components': require('path').resolve(__dirname, './components'),
      '@/lib': require('path').resolve(__dirname, './lib'),
      '@/app': require('path').resolve(__dirname, './app'),
    };

    return config;
  },
};

module.exports = nextConfig;