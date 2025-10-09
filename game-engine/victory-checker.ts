// 胜负判定逻辑 - L2层
import type { GameState } from '@/types/game'
import type { Camp } from '@/types/role'
import {
  getAliveWerewolves,
  getAliveVillagerRoles,
  getAliveDivineRoles,
} from './game-state'

/**
 * 检查游戏是否结束及获胜方
 */
export function checkVictory(state: GameState): Camp | null {
  const aliveWerewolves = getAliveWerewolves(state)
  const aliveVillagers = getAliveVillagerRoles(state)
  const aliveDivines = getAliveDivineRoles(state)

  // 狼人全灭 → 好人胜
  if (aliveWerewolves.length === 0) {
    return 'villager'
  }

  // 平民全灭 → 狼人胜
  if (aliveVillagers.length === 0) {
    return 'werewolf'
  }

  // 神职全灭 → 狼人胜
  if (aliveDivines.length === 0) {
    return 'werewolf'
  }

  // 游戏继续
  return null
}

/**
 * 检查是否需要判定胜负
 */
export function shouldCheckVictory(state: GameState): boolean {
  // 在以下情况检查胜负：
  // 1. 夜晚结束时
  // 2. 投票结束时
  // 3. 猎人/狼王开枪后
  
  return state.phase === 'night' || state.phase === 'vote'
}


