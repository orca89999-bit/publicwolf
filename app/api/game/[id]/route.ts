// 获取游戏状态API - L3层
import { NextRequest, NextResponse } from 'next/server'
import { getGameState } from '@/db/redis'
import { formatErrorResponse, GameNotFoundError } from '@/lib/errors'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const matchId = params.id
    const gameState = await getGameState(matchId)

    if (!gameState) {
      throw new GameNotFoundError(matchId)
    }

    return NextResponse.json({
      success: true,
      data: gameState,
    })
  } catch (error) {
    console.error('获取游戏状态失败:', error)
    return NextResponse.json(formatErrorResponse(error), { status: 404 })
  }
}


