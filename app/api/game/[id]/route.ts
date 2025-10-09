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
    console.log('🔍 [GET] 查询游戏状态, matchId:', matchId)
    
    const gameState = await getGameState(matchId)
    
    console.log('🔍 [GET] Redis查询结果:', gameState ? '找到' : '未找到')

    if (!gameState) {
      console.error('❌ [GET] 游戏不存在:', matchId)
      throw new GameNotFoundError(matchId)
    }

    console.log('✅ [GET] 返回游戏状态, phase:', gameState.phase, 'playerCount:', gameState.players?.length)
    
    return NextResponse.json({
      success: true,
      data: gameState,
    })
  } catch (error) {
    console.error('❌ [GET] 获取游戏状态失败:', error)
    return NextResponse.json(formatErrorResponse(error), { status: 404 })
  }
}


