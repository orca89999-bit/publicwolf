// AI发言生成 - L2层
import { cozeClient } from './coze-client'
import { queueRequest } from './ai-queue'
import { SYSTEM_PROMPT, buildSpeechPrompt } from './ai-prompts'
import { getAgentById } from './ai-config'
import { getDefaultSpeech } from '@/game-engine/role-abilities'
import type { GameState } from '@/types/game'
import type { Player } from '@/types/player'
import type { Role } from '@/types/role'

/**
 * 生成AI发言
 */
export async function generateSpeech(
  state: GameState,
  player: Player
): Promise<string> {
  // 检查是否是AI玩家
  if (!player.isAi || !player.aiAgentId) {
    throw new Error('只能为AI玩家生成发言')
  }

  // 获取智能体配置
  const agent = getAgentById(player.aiAgentId)
  if (!agent) {
    console.error(`❌ 找不到智能体配置: ${player.aiAgentId}`)
    return getDefaultSpeech(player.role)
  }

  // 构建上下文信息
  const knownInfo = buildKnownInfo(state, player)

  // 构建提示词（包含游戏配置信息）
  const prompt = buildSpeechPrompt(
    player.role,
    player.camp,
    state.dayNumber,
    state.phase,
    knownInfo,
    state.config  // 传递游戏配置
  )

  // 调用Coze API（带超时）
  // 超时时间设置为35秒，大于Coze轮询的最大时间（30秒）
  const speech = await queueRequest(
    async () => {
      return await cozeClient.chat(agent.botId, [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: prompt },
      ])
    },
    35000 // 35秒超时（Coze轮询最多30秒 + 5秒缓冲）
  )

  // 如果超时或失败，使用默认发言
  if (!speech) {
    console.log(`AI发言超时，使用默认发言 [${player.role} - ${agent.name}]`)
    return getDefaultSpeech(player.role)
  }

  return speech
}

/**
 * 构建AI已知信息
 */
function buildKnownInfo(state: GameState, player: Player): string[] {
  const info: string[] = []

  // 基本信息
  info.push(`你是${player.seatNumber}号位`)
  info.push(`场上共${state.players.filter(p => p.isAlive).length}人存活`)

  // 死亡信息
  if (state.deadPlayers.length > 0) {
    const deadSeats = state.deadPlayers
      .map(id => state.players.find(p => p.id === id)?.seatNumber)
      .filter(Boolean)
    info.push(`已死亡：${deadSeats.join('、')}号位`)
  }

  // 警长信息
  if (state.sheriff) {
    const sheriffSeat = state.players.find(p => p.id === state.sheriff)?.seatNumber
    info.push(`警长是${sheriffSeat}号位`)
  }

  // 狼人队友信息
  if (player.camp === 'werewolf') {
    const teammates = state.players
      .filter(p => p.camp === 'werewolf' && p.id !== player.id && p.isAlive)
      .map(p => p.seatNumber)
    if (teammates.length > 0) {
      info.push(`你的队友：${teammates.join('、')}号位`)
    }
  }

  return info
}


