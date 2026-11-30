/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  basePath: '/ile-aux-secrets',
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
}

export default nextConfig
