// 游戏状态管理 - L2层
import type { GameState, GameConfig, NightAction } from '@/types/game'
import type { Player } from '@/types/player'
import { generateId } from '@/lib/utils'

/**
 * 创建初始游戏状态
 */
export function createInitialState(
  matchId: string,
  players: Player[],
  config: GameConfig
): GameState {
  const playerStates: Record<string, any> = {}
  
  // 初始化玩家状态
  players.forEach((player) => {
    playerStates[player.id] = {
      canVote: true,
      canSpeak: true,
    }
    
    // 女巫状态
    if (player.role === 'witch') {
      playerStates[player.id].witchHasAntidote = true
      playerStates[player.id].witchHasPoison = true
    }
  })

  return {
    matchId,
    phase: 'night',
    dayNumber: 1,
    currentSpeaker: null,
    players,
    playerStates,
    sheriff: null,
    sheriffCandidates: [],
    deadPlayers: [],
    votes: {},
    voteRound: 0,
    nightActions: [],
    config,
    winner: null,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  }
}

/**
 * 获取存活玩家
 */
export function getAlivePlayers(state: GameState): Player[] {
  return state.players.filter((p) => p.isAlive)
}

/**
 * 获取存活的狼人
 */
export function getAliveWerewolves(state: GameState): Player[] {
  return state.players.filter((p) => p.isAlive && p.camp === 'werewolf')
}

/**
 * 获取存活的好人
 */
export function getAliveVillagers(state: GameState): Player[] {
  return state.players.filter((p) => p.isAlive && p.camp === 'villager')
}

/**
 * 获取存活的神职
 */
export function getAliveDivineRoles(state: GameState): Player[] {
  const divineRoles = ['seer', 'witch', 'hunter', 'guard', 'idiot']
  return state.players.filter((p) => p.isAlive && divineRoles.includes(p.role))
}

/**
 * 获取存活的平民
 */
export function getAliveVillagerRoles(state: GameState): Player[] {
  return state.players.filter((p) => p.isAlive && p.role === 'villager')
}

/**
 * 根据ID获取玩家
 */
export function getPlayerById(state: GameState, playerId: string): Player | undefined {
  return state.players.find((p) => p.id === playerId)
}

/**
 * 根据座位号获取玩家
 */
export function getPlayerBySeat(state: GameState, seatNumber: number): Player | undefined {
  return state.players.find((p) => p.seatNumber === seatNumber)
}

/**
 * 更新玩家状态
 */
export function updatePlayer(
  state: GameState,
  playerId: string,
  updates: Partial<Player>
): GameState {
  return {
    ...state,
    players: state.players.map((p) => (p.id === playerId ? { ...p, ...updates } : p)),
    updatedAt: Date.now(),
  }
}

/**
 * 标记玩家死亡
 */
export function markPlayerDead(state: GameState, playerId: string): GameState {
  const newState = updatePlayer(state, playerId, { isAlive: false })
  
  // 如果是警长，清除警长状态
  if (newState.sheriff === playerId) {
    newState.sheriff = null
  }
  
  // 添加到死亡列表
  if (!newState.deadPlayers.includes(playerId)) {
    newState.deadPlayers.push(playerId)
  }
  
  return newState
}


