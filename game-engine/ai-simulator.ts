// AI临时模拟器（直到真实AI接入）
import type { GameState } from '@/types/game'
import type { Player } from '@/types/player'

/**
 * 模拟AI发言
 */
export function simulateAISpeech(state: GameState, player: Player): string {
  const speeches = [
    '我觉得这一局很复杂',
    '我昨晚没有异常',
    '大家注意观察发言',
    '我感觉有人在隐藏身份',
    '这轮投票要小心',
    '我相信好人能赢',
    '注意逻辑推理',
    '我支持大家的判断',
  ]
  
  return speeches[Math.floor(Math.random() * speeches.length)]
}

/**
 * 模拟AI投票
 */
export function simulateAIVote(state: GameState, player: Player): string | null {
  // 随机选择一个存活的非自己玩家
  const targets = state.players.filter(p => 
    p.isAlive && p.id !== player.id
  )
  
  if (targets.length === 0) return null
  
  const randomTarget = targets[Math.floor(Math.random() * targets.length)]
  return randomTarget.id
}


