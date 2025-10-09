// 角色技能定义 - L2层
import type { GameState, NightAction } from '@/types/game'
import type { Role } from '@/types/role'
import { getPlayerById } from './game-state'

/**
 * 验证夜间行动是否有效
 */
export function validateNightAction(
  state: GameState,
  action: NightAction
): { valid: boolean; reason?: string } {
  const player = getPlayerById(state, action.playerId)
  
  if (!player) {
    return { valid: false, reason: '玩家不存在' }
  }
  
  if (!player.isAlive) {
    return { valid: false, reason: '玩家已死亡' }
  }
  
  const target = getPlayerById(state, action.targetId)
  if (!target) {
    return { valid: false, reason: '目标玩家不存在' }
  }
  
  // 根据不同行动类型验证
  switch (action.action) {
    case 'kill':
      // 狼人杀人
      if (player.camp !== 'werewolf') {
        return { valid: false, reason: '只有狼人可以杀人' }
      }
      break
      
    case 'check':
      // 预言家查验
      if (player.role !== 'seer') {
        return { valid: false, reason: '只有预言家可以查验' }
      }
      if (!target.isAlive) {
        return { valid: false, reason: '不能查验死亡玩家' }
      }
      break
      
    case 'heal':
      // 女巫解药
      if (player.role !== 'witch') {
        return { valid: false, reason: '只有女巫可以使用解药' }
      }
      const playerState = state.playerStates[player.id]
      if (!playerState?.witchHasAntidote) {
        return { valid: false, reason: '解药已使用' }
      }
      break
      
    case 'poison':
      // 女巫毒药
      if (player.role !== 'witch') {
        return { valid: false, reason: '只有女巫可以使用毒药' }
      }
      const witchState = state.playerStates[player.id]
      if (!witchState?.witchHasPoison) {
        return { valid: false, reason: '毒药已使用' }
      }
      if (!target.isAlive) {
        return { valid: false, reason: '不能毒死亡玩家' }
      }
      break
      
    case 'protect':
      // 守卫守护
      if (player.role !== 'guard') {
        return { valid: false, reason: '只有守卫可以守护' }
      }
      const guardState = state.playerStates[player.id]
      if (guardState?.guardLastProtected === target.id) {
        return { valid: false, reason: '不能连续守护同一个人' }
      }
      if (!target.isAlive) {
        return { valid: false, reason: '不能守护死亡玩家' }
      }
      break
  }
  
  return { valid: true }
}

/**
 * 获取角色的默认发言（AI降级时使用）
 */
export function getDefaultSpeech(role: Role): string {
  const defaults: Record<Role, string> = {
    werewolf: '我觉得今天投票要谨慎，先听听大家怎么说。',
    wolf_king: '我会仔细观察每个人的发言，找出可疑的人。',
    white_wolf_king: '我认为我们需要冷静分析局势。',
    seer: '我有一些信息，但现在还不方便说。',
    witch: '我会观察局势，关键时刻我会站出来。',
    hunter: '我会认真听每个人的发言，投票给最可疑的人。',
    guard: '我会尽力保护好人，大家要相信我。',
    idiot: '我是好人，我会站在好人一边。',
    villager: '我是好人，希望大家能找出狼人。',
  }
  
  return defaults[role] || '我跳过这轮发言。'
}


