// 历史对局列表API
import { NextRequest, NextResponse } from 'next/server'
import { listMatches } from '@/db/history-repo'
import { formatErrorResponse } from '@/lib/errors'

// 标记为动态路由
export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    
    const filters = {
      userId: searchParams.get('userId') || undefined,
      result: searchParams.get('result') as any,
      startDate: searchParams.get('startDate') || undefined,
      endDate: searchParams.get('endDate') || undefined,
      limit: parseInt(searchParams.get('limit') || '20'),
      offset: parseInt(searchParams.get('offset') || '0'),
    }

    const result = await listMatches(filters)

    return NextResponse.json({
      success: true,
      data: result,
    })
  } catch (error) {
    console.error('获取历史对局失败:', error)
    return NextResponse.json(formatErrorResponse(error), { status: 500 })
  }
}

