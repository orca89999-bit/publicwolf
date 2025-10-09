// 健康检查API - 用于诊断部署问题
import { NextResponse } from 'next/server'
import { checkDatabaseConnection } from '@/db/client'

/**
 * 健康检查端点
 * GET /api/health
 */
export async function GET() {
  const checks = {
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
    database: {
      configured: false,
      connected: false,
      error: undefined as string | undefined,
    },
    redis: {
      configured: false,
      mode: 'local',
    },
    pusher: {
      configured: false,
    },
    coze: {
      configured: false,
    },
  }

  // 检查数据库配置
  const hasDatabaseUrl = !!process.env.DATABASE_URL || !!process.env.POSTGRES_PRISMA_URL
  checks.database.configured = hasDatabaseUrl

  if (hasDatabaseUrl) {
    const dbCheck = await checkDatabaseConnection()
    checks.database.connected = dbCheck.connected
    checks.database.error = dbCheck.error
  }

  // 检查Redis (Vercel KV)
  const hasKV = !!process.env.KV_REST_API_URL && !!process.env.KV_REST_API_TOKEN
  checks.redis.configured = hasKV
  checks.redis.mode = hasKV ? 'vercel-kv' : 'local-memory'

  // 检查Pusher
  checks.pusher.configured = !!(
    process.env.NEXT_PUBLIC_PUSHER_KEY &&
    process.env.NEXT_PUBLIC_PUSHER_CLUSTER &&
    process.env.PUSHER_APP_ID &&
    process.env.PUSHER_SECRET
  )

  // 检查Coze AI
  checks.coze.configured = !!(process.env.COZE_API_KEY && process.env.COZE_BOT_ID)

  // 计算整体健康状态
  const isHealthy =
    checks.database.connected &&
    checks.redis.configured &&
    checks.pusher.configured &&
    checks.coze.configured

  const status = isHealthy ? 200 : 503

  return NextResponse.json(
    {
      status: isHealthy ? 'healthy' : 'unhealthy',
      checks,
      warnings: getWarnings(checks),
    },
    { status }
  )
}

/**
 * 生成警告信息
 */
function getWarnings(checks: any): string[] {
  const warnings: string[] = []

  if (!checks.database.configured) {
    warnings.push('数据库未配置，使用内存模式，数据不会持久化')
  } else if (!checks.database.connected) {
    warnings.push(`数据库连接失败: ${checks.database.error}`)
    warnings.push('请检查: 1) 数据库是否已创建 2) 环境变量是否正确 3) 是否运行了 prisma db push')
  }

  if (!checks.redis.configured) {
    warnings.push('Redis (Vercel KV) 未配置，使用内存模式，实时功能可能受限')
  }

  if (!checks.pusher.configured) {
    warnings.push('Pusher未配置，实时通信功能将无法工作')
    warnings.push('需要配置: NEXT_PUBLIC_PUSHER_KEY, NEXT_PUBLIC_PUSHER_CLUSTER, PUSHER_APP_ID, PUSHER_SECRET')
  }

  if (!checks.coze.configured) {
    warnings.push('Coze AI未配置，AI玩家功能将无法工作')
    warnings.push('需要配置: COZE_API_KEY, COZE_BOT_ID')
  }

  return warnings
}

