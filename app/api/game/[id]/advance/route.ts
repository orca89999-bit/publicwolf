// 推进游戏阶段API - L3层
import { NextRequest, NextResponse } from 'next/server'
import { getGameState, setGameState } from '@/db/redis'
import { formatErrorResponse } from '@/lib/errors'
import { gameReducer } from '@/game-engine/game-actions'
import { generateSpeech } from '@/ai/ai-speaker'
import { decideVote } from '@/ai/ai-voter'
import { batchRequests } from '@/ai/ai-queue'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    console.log('🔄 [API] 收到阶段推进请求, matchId:', params.id)
    
    const matchId = params.id
    
    // 第一次读取状态
    let state = await getGameState(matchId)

    if (!state) {
      console.error('❌ [API] 游戏状态不存在:', matchId)
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: '游戏不存在' } },
        { status: 404 }
      )
    }

    // 如果是警长竞选阶段，等待100ms后重新读取，确保获取最新状态
    if (state.phase === 'sheriff_election') {
      console.log('👑 [API] 警长竞选阶段，等待100ms后重新读取状态')
      await new Promise(resolve => setTimeout(resolve, 100))
      state = await getGameState(matchId) || state
    }
    
    console.log('📊 [API] 当前游戏状态:', {
      phase: state.phase,
      dayNumber: state.dayNumber,
      sheriff: state.sheriff,
      sheriffCandidates: state.sheriffCandidates?.length || 0,
      candidatesList: state.sheriffCandidates?.map(id => state.players.find(p => p.id === id)?.seatNumber) || [],
      alivePlayers: state.players.filter(p => p.isAlive).length,
    })

    // 推进到下一阶段
    let newState = gameReducer(state, { type: 'NEXT_PHASE', payload: {} })
    
    console.log('✅ [API] 阶段推进成功:', state.phase, '→', newState.phase)
    console.log('   新状态候选人数:', newState.sheriffCandidates?.length || 0)

    // 保存状态
    await setGameState(matchId, newState)
    console.log('💾 [API] 游戏状态已保存')

    // 触发Pusher事件（如果配置了）
    try {
      const { triggerEvent } = await import('@/realtime/pusher-server')
      const { GAME_EVENTS, getGameChannel } = await import('@/types/events')
      
      const channel = getGameChannel(matchId)
      await triggerEvent(channel, GAME_EVENTS.PHASE_CHANGED, {
        phase: newState.phase,
        dayNumber: newState.dayNumber,
        timeout: getPhaseTimeout(newState.phase),
      })
      console.log('📡 [API] Pusher事件已触发')
    } catch (e) {
      console.log('⚠️ [API] Pusher未配置，跳过实时事件')
    }

    // 保存事件日志（可选）
    try {
      const { saveEventLog } = await import('@/db/game-repo')
      await saveEventLog(matchId, {
        type: 'phase',
        phase: newState.phase,
        dayNumber: newState.dayNumber,
        data: {},
      })
    } catch (e) {
      console.log('⚠️ [API] 事件日志保存跳过')
    }

    // 如果游戏结束
    if (newState.winner) {
      console.log('🏆 [API] 游戏结束，获胜方:', newState.winner)
      try {
        const { updateMatchStatus } = await import('@/db/game-repo')
        await updateMatchStatus(matchId, 'finished', newState.winner)
      } catch (e) {
        console.log('⚠️ [API] 数据库更新跳过')
      }
    }

    return NextResponse.json({
      success: true,
      data: newState,
    })
  } catch (error) {
    console.error('❌ [API] 推进阶段失败:', error)
    return NextResponse.json(formatErrorResponse(error), { status: 400 })
  }
}

// 获取阶段超时时间
function getPhaseTimeout(phase: string): number {
  const timeouts: Record<string, number> = {
    night: 60,
    day: 30,
    speak: 90,
    vote: 30,
  }
  return timeouts[phase] || 30
}

// 触发AI行动
async function triggerAiActions(matchId: string, state: any) {
  const aiPlayers = state.players.filter((p: any) => p.isAi && p.isAlive)

  if (state.phase === 'speak') {
    // AI发言
    const speeches = await batchRequests(
      aiPlayers.map((player: any) => () => generateSpeech(state, player))
    )

    // 发送AI发言到前端
    for (let i = 0; i < aiPlayers.length; i++) {
      const speech = speeches[i]
      if (speech) {
        await fetch(`${process.env.NEXT_PUBLIC_SITE_URL}/api/game/${matchId}/action`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'SPEAK',
            playerId: aiPlayers[i].id,
            message: speech,
          }),
        })
      }
    }
  } else if (state.phase === 'vote') {
    // AI投票
    const votes = await batchRequests(
      aiPlayers.map((player: any) => () => decideVote(state, player))
    )

    // 提交AI投票
    for (let i = 0; i < aiPlayers.length; i++) {
      const targetId = votes[i]
      if (targetId) {
        await fetch(`${process.env.NEXT_PUBLIC_SITE_URL}/api/game/${matchId}/action`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'VOTE',
            voterId: aiPlayers[i].id,
            targetId,
          }),
        })
      }
    }
  }
}

