/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@m1/schemas', '@m1/utils'],
  experimental: {
    externalDir: true,
  },
}

module.exports = nextConfig