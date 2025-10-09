// Prisma客户端单例 - L2层
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// 检查是否有数据库配置
const isDatabaseConfigured = !!process.env.DATABASE_URL || !!process.env.POSTGRES_PRISMA_URL

export const prisma = isDatabaseConfigured
  ? (globalForPrisma.prisma ??
    new PrismaClient({
      log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
    }))
  : null as any // 本地开发模式

if (process.env.NODE_ENV !== 'production' && prisma) {
  globalForPrisma.prisma = prisma
}

// 提示开发者
if (!isDatabaseConfigured) {
  console.warn('⚠️  数据库未配置，使用内存模式（数据不会持久化）')
}

/**
 * 检查数据库连接
 */
export async function checkDatabaseConnection(): Promise<{ connected: boolean; error?: string }> {
  if (!prisma) {
    return { connected: false, error: 'Database not configured' }
  }
  
  try {
    await prisma.$queryRaw`SELECT 1`
    return { connected: true }
  } catch (error) {
    console.error('数据库连接检查失败:', error)
    return { 
      connected: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }
  }
}

