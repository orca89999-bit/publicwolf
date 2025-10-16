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

      case 'AI_SPEAK': {
        // 处理AI自动发言（调用Coze API）
        const { playerId } = payload
        console.log('🤖 [Action API] AI发言请求:', { playerId })
        
        const player = state.players.find(p => p.id === playerId)
        if (!player) {
          console.error('❌ [Action API] 玩家不存在')
          return NextResponse.json(
            { success: false, error: { code: 'PLAYER_NOT_FOUND', message: '玩家不存在' } },
            { status: 404 }
          )
        }
        
        if (!player.isAi) {
          console.error('❌ [Action API] 不是AI玩家')
          return NextResponse.json(
            { success: false, error: { code: 'NOT_AI_PLAYER', message: '该玩家不是AI' } },
            { status: 400 }
          )
        }
        
        // 检查是否轮到该玩家发言
        if (state.currentSpeaker !== playerId) {
          console.error('❌ [Action API] 不是该玩家的发言回合')
          return NextResponse.json(
            { success: false, error: { code: 'NOT_YOUR_TURN', message: '现在不是该玩家的发言回合' } },
            { status: 400 }
          )
        }
        
        // 调用Coze API生成AI发言
        let aiMessage: string
        try {
          const { generateSpeech } = await import('@/ai/ai-speaker')
          console.log('🤖 正在调用Coze API生成发言...')
          aiMessage = await generateSpeech(state, player)
          console.log('✅ Coze API返回:', aiMessage)
        } catch (error) {
          console.error('❌ Coze API调用失败:', error)
          // 失败时使用默认发言
          const { getDefaultSpeech } = await import('@/game-engine/role-abilities')
          aiMessage = getDefaultSpeech(player.role)
          console.log('⚠️ 使用默认发言:', aiMessage)
        }
        
        // 使用reducer更新状态
        const { gameReducer } = await import('@/game-engine/game-actions')
        newState = gameReducer(newState, { type: 'SPEAK', payload: { playerId, message: aiMessage } })
        
        // 保存发言记录
        try {
          const { saveEventLog } = await import('@/db/game-repo')
          await saveEventLog(matchId, {
            type: 'speak',
            phase: state.phase,
            dayNumber: state.dayNumber,
            playerId,
            data: { message: aiMessage },
          })
        } catch (e) {
          console.log('⚠️ [Action API] 发言记录保存跳过')
        }
        
        // 触发实时事件
        try {
          const { triggerEvent } = await import('@/realtime/pusher-server')
          const { GAME_EVENTS, getGameChannel } = await import('@/types/events')
          await triggerEvent(getGameChannel(matchId), GAME_EVENTS.PLAYER_SPOKE, {
            playerId,
            message: aiMessage,
          })
        } catch (e) {
          console.log('⚠️ [Action API] 实时事件跳过')
        }
        
        console.log('✅ [Action API] AI发言完成')
        
        // 保存状态并返回
        await setGameState(matchId, newState)
        return NextResponse.json({
          success: true,
          data: {
            state: newState,
            message: aiMessage,  // 返回AI生成的发言内容
          },
        })
      }

      case 'SPEAK': {
        // 处理人类玩家发言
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
        newState = gameReducer(newState, { type: 'SPEAK', payload: { playerId, message } })
        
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
        
        // 用户完成行动后，模拟当前阶段的AI，然后推进一个阶段
        if (action !== 'get_wolf_kill_info' && !player.isAi) {
          const { simulateCurrentPhaseAI, advanceNightPhaseOnly } = await import('@/game-engine/night-sequencer')
          
          console.log('🤖 [Action API] 用户完成行动，模拟当前阶段AI')
          console.log('   当前nightPhase:', newState.nightPhase)
          
          // 1. 模拟当前阶段的剩余AI
          newState = simulateCurrentPhaseAI(newState)
          
          // 2. 推进到下一个阶段（只推进一个）
          newState = advanceNightPhaseOnly(newState)
          
          console.log('   推进后nightPhase:', newState.nightPhase)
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
      
      case 'ADVANCE_NIGHT_PHASE_SIMPLE': {
        // 推进夜间子阶段（简化版，服务器端计算）
        console.log('🌙 [Action API] 推进夜间子阶段')
        console.log('   当前nightPhase:', state.nightPhase)
        
        const { advanceNightPhase } = await import('@/game-engine/night-sequencer')
        // 模拟AI并推进
        newState = advanceNightPhase(state, true)
        
        console.log('   新的nightPhase:', newState.nightPhase)
        console.log('   夜间行动记录:', newState.nightActions.length, '条')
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
      
      case 'VOTE_SHERIFF': {
        // 警长投票
        const { voterId, candidateId } = payload
        console.log('👑 [Action API] 警长投票:', { voterId, candidateId })
        
        newState.sheriffVotes[voterId] = candidateId
        
        const voter = state.players.find(p => p.id === voterId)
        const candidate = state.players.find(p => p.id === candidateId)
        console.log('👑 [Action API]', voter?.seatNumber, '号投票给', candidate?.seatNumber, '号')
        console.log('👑 [Action API] 当前投票数:', Object.keys(newState.sheriffVotes).length)
        
        break
      }
      
      case 'LAST_WORDS': {
        // 处理遗言
        const { playerId, message } = payload
        console.log('💬 [Action API] 处理遗言:', { playerId, message })
        
        const player = state.players.find(p => p.id === playerId)
        if (!player) {
          console.error('❌ [Action API] 玩家不存在')
          return NextResponse.json(
            { success: false, error: { code: 'PLAYER_NOT_FOUND', message: '玩家不存在' } },
            { status: 404 }
          )
        }
        
        // 检查是否是被放逐的玩家
        if (state.eliminatedPlayer !== playerId) {
          console.error('❌ [Action API] 该玩家没有被放逐，无权留遗言')
          return NextResponse.json(
            { success: false, error: { code: 'NOT_ELIMINATED', message: '你没有被放逐，无法留遗言' } },
            { status: 400 }
          )
        }
        
        // 保存遗言记录（可选）
        try {
          const { saveEventLog } = await import('@/db/game-repo')
          await saveEventLog(matchId, {
            type: 'last_words',
            phase: state.phase,
            dayNumber: state.dayNumber,
            playerId,
            data: { message },
          })
        } catch (e) {
          console.log('⚠️ [Action API] 遗言记录保存跳过')
        }
        
        // 触发实时事件（可选）
        try {
          const { triggerEvent } = await import('@/realtime/pusher-server')
          const { GAME_EVENTS, getGameChannel } = await import('@/types/events')
          await triggerEvent(getGameChannel(matchId), GAME_EVENTS.PLAYER_SPOKE, {
            playerId,
            seatNumber: player.seatNumber,
            message: `[遗言] ${message}`,
            isStreaming: false,
            timestamp: Date.now(),
          })
        } catch (e) {
          console.log('⚠️ [Action API] 实时事件跳过')
        }
        
        console.log('✅ [Action API] 遗言已记录')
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

