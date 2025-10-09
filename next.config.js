/** @type {import('next').NextConfig} */
const nextConfig = {
  // 使用Turbopack（更快的bundler）
  experimental: {
    turbo: {
      // Turbopack配置
    },
    // 优化包导入
    optimizePackageImports: ['@/components', '@/lib', 'lucide-react'],
  },
  
  // 开发时跳过类型检查（单独运行）
  typescript: {
    ignoreBuildErrors: process.env.NODE_ENV === 'development',
  },
  
  // 开发时跳过ESLint
  eslint: {
    ignoreDuringBuilds: process.env.NODE_ENV === 'development',
  },
  
  // 图片优化配置
  images: {
    domains: ['localhost'],
    formats: ['image/avif', 'image/webp'],
  },
  
  // 减少编译范围
  webpack: (config, { dev }) => {
    if (dev) {
      config.watchOptions = {
        poll: 1000,
        aggregateTimeout: 300,
      }
    }
    return config
  },
}

module.exports = nextConfig

