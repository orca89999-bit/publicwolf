// 夜间技能结算 - L2层
import type { GameState, NightAction } from '@/types/game'
import { getPlayerById } from './game-state'

export interface NightResult {
  deaths: string[] // 死亡的玩家ID
  checkResult?: { playerId: string; isWerewolf: boolean } // 预言家查验结果
  savedPlayer?: string // 被女巫救的玩家
  poisonedPlayer?: string // 被女巫毒的玩家
  protectedPlayer?: string // 被守卫保护的玩家
}

/**
 * 结算夜间行动
 * 优先级：守卫 > 狼刀 > 女巫
 */
export function resolveNight(state: GameState, actions: NightAction[]): NightResult {
  const result: NightResult = {
    deaths: [],
  }

  // 1. 守卫守护
  const guardAction = actions.find((a) => a.action === 'protect')
  if (guardAction) {
    result.protectedPlayer = guardAction.targetId
  }

  // 2. 狼人杀人
  const killAction = actions.find((a) => a.action === 'kill')
  let killedPlayer: string | null = null
  
  if (killAction) {
    killedPlayer = killAction.targetId
    
    // 如果被守卫保护，则不会死
    if (killedPlayer !== result.protectedPlayer) {
      result.deaths.push(killedPlayer)
    }
  }

  // 3. 女巫解药
  const healAction = actions.find((a) => a.action === 'heal')
  if (healAction && killedPlayer) {
    // 女巫解救
    if (healAction.targetId === killedPlayer) {
      // 如果同时被守卫守护，反而会死（守卫+女巫冲突）
      if (result.protectedPlayer === killedPlayer) {
        // 保持在deaths中
      } else {
        // 从死亡列表移除
        result.deaths = result.deaths.filter((id) => id !== killedPlayer)
        result.savedPlayer = killedPlayer
      }
    }
  }

  // 4. 女巫毒药
  const poisonAction = actions.find((a) => a.action === 'poison')
  if (poisonAction) {
    result.poisonedPlayer = poisonAction.targetId
    if (!result.deaths.includes(poisonAction.targetId)) {
      result.deaths.push(poisonAction.targetId)
    }
  }

  // 5. 预言家查验
  const checkAction = actions.find((a) => a.action === 'check')
  if (checkAction) {
    const target = getPlayerById(state, checkAction.targetId)
    if (target) {
      result.checkResult = {
        playerId: checkAction.targetId,
        isWerewolf: target.camp === 'werewolf',
      }
    }
  }

  return result
}

/**
 * 应用夜间结算结果到游戏状态
 */
export function applyNightResult(state: GameState, result: NightResult): GameState {
  let newState = { ...state }

  // 标记死亡玩家
  result.deaths.forEach((playerId) => {
    const playerIndex = newState.players.findIndex((p) => p.id === playerId)
    if (playerIndex !== -1) {
      newState.players[playerIndex] = {
        ...newState.players[playerIndex],
        isAlive: false,
      }
      
      if (!newState.deadPlayers.includes(playerId)) {
        newState.deadPlayers.push(playerId)
      }
    }
  })

  // 更新女巫状态
  if (result.savedPlayer) {
    const witchId = state.nightActions.find((a) => a.action === 'heal')?.playerId
    if (witchId && newState.playerStates[witchId]) {
      newState.playerStates[witchId].witchHasAntidote = false
    }
  }
  
  if (result.poisonedPlayer) {
    const witchId = state.nightActions.find((a) => a.action === 'poison')?.playerId
    if (witchId && newState.playerStates[witchId]) {
      newState.playerStates[witchId].witchHasPoison = false
    }
  }

  // 更新守卫状态
  if (result.protectedPlayer) {
    const guardId = state.nightActions.find((a) => a.action === 'protect')?.playerId
    if (guardId && newState.playerStates[guardId]) {
      newState.playerStates[guardId].guardLastProtected = result.protectedPlayer
    }
  }

  newState.updatedAt = Date.now()
  
  return newState
}


