// 统计数据API
import { NextRequest, NextResponse } from 'next/server'
import { getUserStats } from '@/db/stats-repo'
import { formatErrorResponse } from '@/lib/errors'

// 标记为动态路由
export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const userId = searchParams.get('userId') || 'user-1'

    const stats = await getUserStats(userId)

    return NextResponse.json({
      success: true,
      data: stats,
    })
  } catch (error) {
    console.error('获取统计数据失败:', error)
    return NextResponse.json(formatErrorResponse(error), { status: 500 })
  }
}

