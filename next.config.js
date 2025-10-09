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
  
  // 跳过类型检查和ESLint（在CI/CD中单独运行）
  typescript: {
    ignoreBuildErrors: true,
  },
  
  eslint: {
    ignoreDuringBuilds: true,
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

