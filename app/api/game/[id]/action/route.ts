// 游戏操作API - L3层
import { NextRequest, NextResponse } from 'next/server'
import { getGameState, setGameState } from '@/db/redis'
import { formatErrorResponse } from '@/lib/errors'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const matchId = params.id
    const body = await request.json()
    const { type, ...payload } = body

    console.log('🎮 [Action API] 收到操作请求:', { matchId, type, payload })

    // 获取当前游戏状态
    const state = await getGameState(matchId)
    if (!state) {
      console.error('❌ [Action API] 游戏不存在:', matchId)
      return NextResponse.json(
        { success: false, error: { code: 'NOT_FOUND', message: '游戏不存在' } },
        { status: 404 }
      )
    }

    let newState = { ...state }

    switch (type) {
      case 'VOTE': {
        // 处理投票
        const { voterId, targetId } = payload
        console.log('🗳️ [Action API] 处理投票:', { voterId, targetId })
        
        newState.votes[voterId] = targetId
        
        // 保存投票记录（可选）
        try {
          const { saveVote } = await import('@/db/game-repo')
          await saveVote(matchId, {
            round: state.voteRound,
            voterId,
            targetId,
            weight: state.sheriff === voterId ? 1.5 : 1.0,
            isPublic: true,
          })
        } catch (e) {
          console.log('⚠️ [Action API] 投票记录保存跳过')
        }
        
        // 触发实时事件（可选）
        try {
          const { triggerEvent } = await import('@/realtime/pusher-server')
          const { GAME_EVENTS, getGameChannel } = await import('@/types/events')
          await triggerEvent(getGameChannel(matchId), GAME_EVENTS.VOTE_CAST, {
            voterId,
            targetId,
            weight: state.sheriff === voterId ? 1.5 : 1.0,
          })
        } catch (e) {
          console.log('⚠️ [Action API] 实时事件跳过')
        }
        
        console.log('✅ [Action API] 投票已记录')
        break
      }

      case 'SPEAK': {
        // 处理发言
        const { playerId, message } = payload
        console.log('💬 [Action API] 处理发言:', { playerId, message })
        
        const player = state.players.find(p => p.id === playerId)
        if (!player) {
          console.error('❌ [Action API] 玩家不存在')
          return NextResponse.json(
            { success: false, error: { code: 'PLAYER_NOT_FOUND', message: '玩家不存在' } },
            { status: 404 }
          )
        }
        
        // 检查是否轮到该玩家发言
        if (state.currentSpeaker !== playerId) {
          console.error('❌ [Action API] 不是该玩家的发言回合')
          return NextResponse.json(
            { success: false, error: { code: 'NOT_YOUR_TURN', message: '现在不是你的发言回合' } },
            { status: 400 }
          )
        }
        
        // 使用reducer更新状态（记录发言并切换到下一个发言者）
        const { gameReducer } = await import('@/game-engine/game-actions')
        newState = gameReducer(newState, { type: 'PLAYER_SPEAK', payload: { playerId, message } })
        
        // 保存发言记录（可选）
        try {
          const { saveEventLog } = await import('@/db/game-repo')
          await saveEventLog(matchId, {
            type: 'speak',
            phase: state.phase,
            dayNumber: state.dayNumber,
            playerId,
            data: { message },
          })
        } catch (e) {
          console.log('⚠️ [Action API] 发言记录保存跳过')
        }
        
        // 触发实时事件（可选）
        try {
          const { triggerEvent } = await import('@/realtime/pusher-server')
          const { GAME_EVENTS, getGameChannel } = await import('@/types/events')
          await triggerEvent(getGameChannel(matchId), GAME_EVENTS.PLAYER_SPOKE, {
            playerId,
            seatNumber: player.seatNumber,
            message,
            isStreaming: false,
            timestamp: Date.now(),
          })
        } catch (e) {
          console.log('⚠️ [Action API] 实时事件跳过')
        }
        
        console.log('✅ [Action API] 发言已记录，下一个发言者:', newState.currentSpeaker)
        
        // 如果所有人都发言了，自动推进到投票阶段
        if (newState.spokenPlayers.length >= newState.speakOrder.length) {
          console.log('🎯 [Action API] 所有玩家已发言，准备进入投票阶段')
        }
        
        break
      }

      case 'USE_ABILITY': {
        // 处理技能使用
        const { playerId, action, targetId } = payload
        console.log('🎯 [Action API] 处理技能:', { playerId, action, targetId })
        
        const player = state.players.find(p => p.id === playerId)
        if (!player) {
          return NextResponse.json(
            { success: false, error: { code: 'PLAYER_NOT_FOUND', message: '玩家不存在' } },
            { status: 404 }
          )
        }
        
        // 记录技能使用（除了get_wolf_kill_info和skip这种查询/跳过操作）
        if (action !== 'get_wolf_kill_info' && action !== 'skip') {
          newState.nightActions.push({
            playerId,
            action,
            targetId,
            timestamp: Date.now(),
          })
        }
        
        // 标记该角色已完成行动（包括skip）
        if (action !== 'get_wolf_kill_info' && !newState.nightCompletedRoles.includes(player.role)) {
          newState.nightCompletedRoles.push(player.role)
          console.log('✅ [Action API] 角色已完成行动:', player.role, '已完成:', newState.nightCompletedRoles)
        }
        
        // 预言家查验身份 - 立即返回结果
        let abilityResult = null
        if (action === 'check') {
          const targetPlayer = state.players.find(p => p.id === targetId)
          if (targetPlayer) {
            abilityResult = {
              action: 'check',
              targetId,
              targetSeatNumber: targetPlayer.seatNumber,
              targetName: targetPlayer.name,
              targetCamp: targetPlayer.camp,
              isWerewolf: targetPlayer.camp === 'werewolf'
            }
            console.log('🔮 [Action API] 预言家查验结果:', abilityResult)
          }
        }
        
        // 女巫获知被狼刀的玩家 - 只在女巫第一次请求技能时返回
        if (action === 'get_wolf_kill_info') {
          const wolfKillAction = state.nightActions.find(a => a.action === 'kill')
          if (wolfKillAction) {
            const targetPlayer = state.players.find(p => p.id === wolfKillAction.targetId)
            if (targetPlayer) {
              abilityResult = {
                action: 'wolf_kill_info',
                targetId: wolfKillAction.targetId,
                targetSeatNumber: targetPlayer.seatNumber,
                targetName: targetPlayer.name,
                targetCamp: targetPlayer.camp,
                isWerewolf: false
              }
              console.log('🧙‍♀️ [Action API] 女巫获知被刀玩家:', abilityResult)
            }
          } else {
            // 没有狼刀
            abilityResult = {
              action: 'wolf_kill_info',
              targetId: '',
              targetSeatNumber: 0,
              targetName: '无人',
              targetCamp: '',
              isWerewolf: false
            }
            console.log('🧙‍♀️ [Action API] 今晚狼人未刀人')
          }
        }
        
        // 保存行动记录（可选）
        try {
          const { saveEventLog } = await import('@/db/game-repo')
          await saveEventLog(matchId, {
            type: 'ability',
            phase: state.phase,
            dayNumber: state.dayNumber,
            playerId,
            targetId,
            data: { action, result: abilityResult },
          })
        } catch (e) {
          console.log('⚠️ [Action API] 技能记录保存跳过')
        }
        
        console.log('✅ [Action API] 技能使用已记录')
        
        // 检查当前夜间阶段是否所有人都已行动，自动推进到下一个夜间阶段
        if (action !== 'get_wolf_kill_info') {
          const { isNightPhaseComplete, advanceNightPhase } = await import('@/game-engine/night-sequencer')
          
          if (isNightPhaseComplete(newState)) {
            console.log('✅ [Action API] 当前夜间阶段完成，推进到下一阶段')
            newState = advanceNightPhase(newState)
            console.log('🌙 [Action API] 新的夜间阶段:', newState.nightPhase)
          }
        }
        
        // 如果有技能结果，添加到响应中
        if (abilityResult) {
          return NextResponse.json({
            success: true,
            data: newState,
            abilityResult, // 额外返回技能结果
          })
        }
        
        break
      }

      case 'ADVANCE_NIGHT_PHASE': {
        // 推进夜间子阶段并保存状态
        const { newState: updatedState } = payload
        console.log('🌙 [Action API] 保存夜间阶段推进状态')
        
        // 直接使用传入的新状态（已包含AI模拟的行动）
        newState = updatedState
        break
      }
      
      case 'JOIN_SHERIFF_ELECTION': {
        // 加入警长竞选
        const { playerId } = payload
        const player = state.players.find(p => p.id === playerId)
        console.log('👑 [Action API] 玩家加入竞选:', player?.seatNumber, '号')
        
        if (!newState.sheriffCandidates.includes(playerId)) {
          newState.sheriffCandidates = [...newState.sheriffCandidates, playerId]
          console.log('👑 [Action API] 当前候选人:', newState.sheriffCandidates.length, '人')
          console.log('👑 [Action API] 候选人列表:', newState.sheriffCandidates.map(id => state.players.find(p => p.id === id)?.seatNumber))
        } else {
          console.log('👑 [Action API] 该玩家已在候选人列表中')
        }
        break
      }
      
      case 'QUIT_SHERIFF_ELECTION': {
        // 退出警长竞选
        const { playerId } = payload
        const player = state.players.find(p => p.id === playerId)
        console.log('👑 [Action API] 玩家退出竞选:', player?.seatNumber, '号')
        
        newState.sheriffCandidates = newState.sheriffCandidates.filter(id => id !== playerId)
        console.log('👑 [Action API] 当前候选人:', newState.sheriffCandidates.length, '人')
        break
      }

      default:
        console.error('❌ [Action API] 无效的操作类型:', type)
        return NextResponse.json(
          { success: false, error: { code: 'INVALID_ACTION', message: '无效的操作类型' } },
          { status: 400 }
        )
    }

    // 更新游戏状态
    newState.updatedAt = Date.now()
    await setGameState(matchId, newState)
    
    console.log('💾 [Action API] 游戏状态已保存')

    return NextResponse.json({
      success: true,
      data: newState,
    })
  } catch (error) {
    console.error('❌ [Action API] 游戏操作失败:', error)
    return NextResponse.json(formatErrorResponse(error), { status: 400 })
  }
}

