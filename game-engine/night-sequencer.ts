// 夜间阶段顺序控制器
import type { GameState, NightPhase } from '@/types/game'

/**
 * 夜间技能使用顺序（优化版）
 * 阶段1 (30秒)：狼人、预言家、守卫同时行动
 * 阶段2 (10秒)：女巫单独行动（需要知道被刀结果）
 */
export const NIGHT_SEQUENCE: NightPhase[] = [
  'werewolf',  // 1. 第一阶段：狼人、预言家、守卫同时行动
  'witch',     // 2. 第二阶段：女巫单独行动
  'done'       // 3. 完成
]

// 第一阶段包含的角色（同时行动）
export const NIGHT_PHASE_1_ROLES = ['werewolf', 'wolf_king', 'white_wolf_king', 'seer', 'guard']

// 获取每个夜间阶段的时长
export function getNightPhaseTimeout(nightPhase: NightPhase | null): number {
  if (nightPhase === 'werewolf') return 30  // 第一阶段30秒
  if (nightPhase === 'witch') return 10     // 女巫阶段10秒
  return 0
}

/**
 * 推进到下一个夜间阶段
 */
export function advanceNightPhase(state: GameState): GameState {
  const currentIndex = state.nightPhase 
    ? NIGHT_SEQUENCE.indexOf(state.nightPhase)
    : -1
  
  // 第一阶段结束时，模拟AI行动（临时方案，直到AI接入）
  if (state.nightPhase === 'werewolf') {
    state = simulateAINightActions(state)
  }
  
  // 找到下一个有存活玩家的阶段
  for (let i = currentIndex + 1; i < NIGHT_SEQUENCE.length; i++) {
    const nextPhase = NIGHT_SEQUENCE[i]
    
    if (nextPhase === 'done') {
      return {
        ...state,
        nightPhase: 'done',
        updatedAt: Date.now(),
      }
    }
    
    // 检查是否有该角色的存活玩家
    if (hasRoleInGame(state, nextPhase)) {
      return {
        ...state,
        nightPhase: nextPhase,
        updatedAt: Date.now(),
      }
    }
  }
  
  // 所有阶段完成
  return {
    ...state,
    nightPhase: 'done',
    updatedAt: Date.now(),
  }
}

/**
 * 模拟AI夜间行动（临时方案）
 */
function simulateAINightActions(state: GameState): GameState {
  const newState = { ...state }
  
  // 1. 模拟狼人AI行动
  const aiWerewolves = state.players.filter(p => 
    p.isAi && 
    p.isAlive && 
    ['werewolf', 'wolf_king', 'white_wolf_king'].includes(p.role) &&
    !state.nightActions.some(a => a.playerId === p.id)
  )
  
  if (aiWerewolves.length > 0) {
    // 随机选择一个非狼人目标
    const targets = state.players.filter(p => 
      p.isAlive && 
      !['werewolf', 'wolf_king', 'white_wolf_king'].includes(p.role)
    )
    
    if (targets.length > 0) {
      const randomTarget = targets[Math.floor(Math.random() * targets.length)]
      newState.nightActions.push({
        playerId: aiWerewolves[0].id,
        action: 'kill',
        targetId: randomTarget.id,
        timestamp: Date.now(),
      })
      console.log('🤖 [AI模拟] 狼人AI选择击杀:', randomTarget.seatNumber, '号')
    }
  }
  
  // 2. 模拟预言家AI行动
  const aiSeers = state.players.filter(p => 
    p.isAi && 
    p.isAlive && 
    p.role === 'seer' &&
    !state.nightActions.some(a => a.playerId === p.id)
  )
  
  if (aiSeers.length > 0) {
    const targets = state.players.filter(p => p.isAlive && p.id !== aiSeers[0].id)
    if (targets.length > 0) {
      const randomTarget = targets[Math.floor(Math.random() * targets.length)]
      newState.nightActions.push({
        playerId: aiSeers[0].id,
        action: 'check',
        targetId: randomTarget.id,
        timestamp: Date.now(),
      })
      console.log('🤖 [AI模拟] 预言家AI查验:', randomTarget.seatNumber, '号')
    }
  }
  
  // 3. 模拟守卫AI行动
  const aiGuards = state.players.filter(p => 
    p.isAi && 
    p.isAlive && 
    p.role === 'guard' &&
    !state.nightActions.some(a => a.playerId === p.id)
  )
  
  if (aiGuards.length > 0) {
    const targets = state.players.filter(p => p.isAlive && p.id !== aiGuards[0].id)
    if (targets.length > 0) {
      const randomTarget = targets[Math.floor(Math.random() * targets.length)]
      newState.nightActions.push({
        playerId: aiGuards[0].id,
        action: 'protect',
        targetId: randomTarget.id,
        timestamp: Date.now(),
      })
      console.log('🤖 [AI模拟] 守卫AI守护:', randomTarget.seatNumber, '号')
    }
  }
  
  return newState
}

/**
 * 检查游戏中是否有某个阶段的存活玩家
 */
function hasRoleInGame(state: GameState, nightPhase: NightPhase): boolean {
  if (nightPhase === 'done') return false
  
  if (nightPhase === 'werewolf') {
    // 第一阶段：狼人、预言家、守卫任一存在即可
    return state.players.some(p => p.isAlive && NIGHT_PHASE_1_ROLES.includes(p.role))
  }
  
  if (nightPhase === 'witch') {
    // 第二阶段：女巫
    return state.players.some(p => p.isAlive && p.role === 'witch')
  }
  
  return false
}

/**
 * 标记角色已完成夜间行动
 */
export function markNightRoleCompleted(state: GameState, role: string): GameState {
  if (state.nightCompletedRoles.includes(role)) {
    return state
  }
  
  return {
    ...state,
    nightCompletedRoles: [...state.nightCompletedRoles, role],
    updatedAt: Date.now(),
  }
}

/**
 * 检查当前夜间阶段是否所有玩家都已行动或超时（不用于自动推进，仅供查询）
 */
export function isNightPhaseComplete(state: GameState): boolean {
  if (!state.nightPhase || state.nightPhase === 'done') {
    return true
  }
  
  if (state.nightPhase === 'werewolf') {
    // 第一阶段：检查狼人、预言家、守卫是否都完成
    const targetRoles = NIGHT_PHASE_1_ROLES
    const targetPlayers = state.players.filter(p => 
      p.isAlive && targetRoles.includes(p.role)
    )
    
    if (targetPlayers.length === 0) return true
    
    // 检查是否所有目标角色都已完成行动
    const allCompleted = targetPlayers.every(p => 
      state.nightCompletedRoles.includes(p.role) ||
      state.nightActions.some(a => a.playerId === p.id)
    )
    
    console.log('🌙 [isNightPhaseComplete] 第一阶段完成检查:', allCompleted, '已完成角色:', state.nightCompletedRoles)
    return allCompleted
  }
  
  if (state.nightPhase === 'witch') {
    // 第二阶段：女巫
    const witchPlayer = state.players.find(p => p.isAlive && p.role === 'witch')
    if (!witchPlayer) return true
    
    const completed = state.nightCompletedRoles.includes('witch')
    console.log('🌙 [isNightPhaseComplete] 女巫阶段完成检查:', completed)
    return completed
  }
  
  return false
}

