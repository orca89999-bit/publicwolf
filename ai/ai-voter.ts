// AI投票决策 - L2层
import { cozeClient } from './coze-client'
import { queueRequest } from './ai-queue'
import { SYSTEM_PROMPT, buildVotePrompt } from './ai-prompts'
import { getAgentById } from './ai-config'
import { randomPick } from '@/lib/utils'
import type { GameState } from '@/types/game'
import type { Player } from '@/types/player'

/**
 * AI投票决策
 */
export async function decideVote(state: GameState, player: Player): Promise<string> {
  const alivePlayers = state.players.filter(
    (p) => p.isAlive && p.id !== player.id
  )

  if (alivePlayers.length === 0) {
    throw new Error('没有可投票的玩家')
  }

  // 检查是否是AI玩家
  if (!player.isAi || !player.aiAgentId) {
    throw new Error('只能为AI玩家生成投票决策')
  }

  // 获取智能体配置
  const agent = getAgentById(player.aiAgentId)
  if (!agent) {
    console.error(`❌ 找不到智能体配置: ${player.aiAgentId}`)
    return randomPick(alivePlayers).id
  }

  // 构建上下文
  const knownInfo = buildKnownInfo(state, player)

  // 构建提示词（包含游戏配置信息）
  const prompt = buildVotePrompt(
    player.role,
    player.camp,
    alivePlayers.map((p) => ({ id: p.id, seatNumber: p.seatNumber })),
    knownInfo,
    state.config  // 传递游戏配置
  )

  // 调用Coze API（带超时）
  // 超时时间设置为35秒，大于Coze轮询的最大时间（30秒）
  const decision = await queueRequest(
    async () => {
      return await cozeClient.chat(agent.botId, [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: prompt },
      ])
    },
    35000 // 35秒超时（Coze轮询最多30秒 + 5秒缓冲）
  )

  if (!decision) {
    // 超时降级：随机投票
    console.log(`AI投票超时，随机选择 [${player.role} - ${agent.name}]`)
    return randomPick(alivePlayers).id
  }

  // 解析AI返回的座位号
  const seatNumber = parseInt(decision.trim())
  const targetPlayer = state.players.find(
    (p) => p.seatNumber === seatNumber && p.isAlive
  )

  if (targetPlayer) {
    return targetPlayer.id
  }

  // 如果解析失败，随机选择
  console.log(`AI返回无效座位号: ${decision}，随机选择`)
  return randomPick(alivePlayers).id
}

/**
 * 构建投票上下文
 */
function buildKnownInfo(state: GameState, player: Player): string[] {
  const info: string[] = []

  // 基本信息
  info.push(`当前是第${state.dayNumber}天`)
  
  // 死亡信息
  if (state.deadPlayers.length > 0) {
    const deadSeats = state.deadPlayers
      .map((id) => state.players.find((p) => p.id === id)?.seatNumber)
      .filter(Boolean)
    info.push(`已死亡：${deadSeats.join('、')}号位`)
  }

  return info
}


