// 游戏状态管理引擎 - 纯函数
import type { GameState, Phase, GameAction } from '@/types/game'
import type { Player } from '@/types/player'

/**
 * 游戏状态reducer - 核心状态转换逻辑
 */
export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'NEXT_PHASE':
      return advancePhase(state)
    
    case 'VOTE':
      return recordVote(state, action.payload)
    
    case 'SPEAK':
      return recordSpeech(state, action.payload)
    
    case 'USE_ABILITY':
      return useAbility(state, action.payload)
    
    default:
      return state
  }
}

/**
 * 推进到下一阶段
 */
function advancePhase(state: GameState): GameState {
  const newState = { ...state, updatedAt: Date.now() }
  
  switch (state.phase) {
    case 'night':
      // 夜晚结束
      // 结算夜晚行动，记录死亡玩家
      const { players: updatedPlayers, deadIds } = resolveNightActionsWithDeadList(state)
      newState.players = updatedPlayers
      newState.deadThisNight = deadIds
      // 清空夜间行动记录
      newState.nightActions = []
      newState.nightPhase = null
      newState.nightCompletedRoles = []
      
      // 夜晚 -> 白天
      newState.phase = 'day'
      console.log('☀️ [gameReducer] 夜晚结束，进入白天')
      break
    
    case 'sheriff_election':
      // 警长竞选报名结束
      console.log('👑 [gameReducer] 警长竞选报名结束')
      console.log('   候选人数:', newState.sheriffCandidates.length)
      console.log('   候选人列表:', newState.sheriffCandidates.map(id => newState.players.find(p => p.id === id)?.seatNumber))
      
      if (newState.sheriffCandidates.length >= 1) {
        // 有候选人 -> 进入竞选发言阶段
        newState.phase = 'sheriff_speech'
        // 初始化候选人发言顺序（随机）
        const shuffledCandidates = [...newState.sheriffCandidates].sort(() => Math.random() - 0.5)
        newState.speakOrder = shuffledCandidates
        newState.spokenPlayers = []
        newState.currentSpeaker = newState.speakOrder[0] || null
        console.log('👑 [gameReducer] 进入竞选发言阶段')
        console.log('   发言顺序:', shuffledCandidates.map(id => newState.players.find(p => p.id === id)?.seatNumber))
        console.log('   第一个发言者:', newState.players.find(p => p.id === newState.currentSpeaker)?.seatNumber, '号')
      } else {
        // 无人竞选，直接进入发言阶段
        newState.phase = 'speak'
        // 初始化发言顺序（所有存活玩家）
        const alivePlayers = newState.players.filter(p => p.isAlive)
        newState.speakOrder = alivePlayers
          .sort((a, b) => a.seatNumber - b.seatNumber)
          .map(p => p.id)
        newState.spokenPlayers = []
        newState.currentSpeaker = newState.speakOrder[0] || null
        console.log('👑 [gameReducer] 无人竞选，跳过警长选举，直接进入发言阶段')
      }
      break
    
    
    case 'sheriff_vote':
      // 警长投票结束 -> 选出警长 -> 发言阶段
      console.log('👑 [gameReducer] 警长投票结束，统计投票')
      
      // 统计投票，选出警长
      const sheriffId = electSheriff(newState)
      if (sheriffId) {
        const sheriff = newState.players.find(p => p.id === sheriffId)
        console.log('👑 [gameReducer] 选出警长:', sheriff?.seatNumber, '号')
        newState.sheriff = sheriffId
        newState.players = newState.players.map(p =>
          p.id === sheriffId ? { ...p, isSheriff: true } : p
        )
      } else {
        console.log('👑 [gameReducer] 无人当选警长')
      }
      
      // 清空竞选相关数据
      newState.sheriffCandidates = []
      newState.sheriffVotes = {}
      
      // 进入发言阶段
      newState.phase = 'speak'
      const alivePlayers = newState.players.filter(p => p.isAlive)
      newState.speakOrder = alivePlayers
        .sort((a, b) => a.seatNumber - b.seatNumber)
        .map(p => p.id)
      newState.spokenPlayers = []
      newState.currentSpeaker = newState.speakOrder[0] || null
      console.log('👑 [gameReducer] 警长投票完成，进入发言阶段')
      break
    
    case 'day':
      // 白天 -> 根据情况进入警长竞选或发言阶段
      if (state.dayNumber === 1 && !state.sheriff && state.config.enableSheriff) {
        // 第1天且启用警长 -> 警长竞选报名
        newState.phase = 'sheriff_election'
        newState.sheriffCandidates = []
        newState.sheriffVotes = {}
        console.log('👑 [gameReducer] 第1天白天，进入警长竞选报名阶段')
      } else {
        // 直接进入发言阶段
        newState.phase = 'speak'
        // 初始化发言顺序（所有存活玩家）
        const alivePlayers = newState.players.filter(p => p.isAlive)
        // 简化版：按座位号顺序发言（实际应该考虑警长、随机起始等）
        newState.speakOrder = alivePlayers
          .sort((a, b) => a.seatNumber - b.seatNumber)
          .map(p => p.id)
        newState.spokenPlayers = []
        newState.currentSpeaker = newState.speakOrder[0] || null
        console.log('💬 [gameReducer] 白天结束，进入发言阶段')
      }
      // 清空死亡记录
      newState.deadThisNight = []
      break
    
    case 'sheriff_speech':
    case 'speak':
      // 检查是否所有人都发言了
      if (newState.spokenPlayers.length >= newState.speakOrder.length) {
        // 发言完毕
        if (state.phase === 'sheriff_speech') {
          // 竞选发言 -> 警长投票
          console.log('👑 [gameReducer] 竞选发言结束，进入警长投票')
          newState.phase = 'sheriff_vote'
        } else {
          // 普通发言 -> 投票阶段
          newState.phase = 'vote'
        }
        newState.currentSpeaker = null
        newState.speakOrder = []
        newState.spokenPlayers = []
      } else {
        // 还有人没发言，切换到下一个发言者
        const nextIndex = newState.spokenPlayers.length
        newState.currentSpeaker = newState.speakOrder[nextIndex] || null
        console.log('💬 [gameReducer] 切换到下一个发言者:', newState.players.find(p => p.id === newState.currentSpeaker)?.seatNumber, '号')
      }
      break
    
    case 'vote':
      // 投票 -> 结算投票结果
      const { players: playersAfterVote, eliminatedId } = resolveVoteResultWithEliminated(newState)
      newState.players = playersAfterVote
      newState.eliminatedPlayer = eliminatedId
      newState.votes = {} // 清空投票
      newState.voteRound = 0
      
      // 如果有人被放逐且启用遗言，进入遗言阶段
      if (eliminatedId && newState.config.enableLastWords) {
        newState.phase = 'last_words'
        console.log('💬 [gameReducer] 投票结束，进入遗言阶段，被放逐玩家:', eliminatedId)
      } else {
        // 否则直接进入夜晚
        newState.phase = 'night'
        newState.dayNumber += 1
        newState.nightPhase = 'werewolf'
        newState.nightCompletedRoles = []
        console.log('🌙 [gameReducer] 投票结束，无人被放逐，进入夜晚')
      }
      break
    
    case 'last_words':
      // 遗言结束 -> 夜晚（新的一天）
      newState.phase = 'night'
      newState.dayNumber += 1
      newState.nightPhase = 'werewolf'
      newState.nightCompletedRoles = []
      newState.eliminatedPlayer = null // 清空被放逐玩家记录
      console.log('🌙 [gameReducer] 遗言结束，进入第', newState.dayNumber, '天夜晚')
      break
    
    default:
      break
  }
  
  // 检查胜利条件
  newState.winner = checkWinCondition(newState)
  
  return newState
}

/**
 * 记录玩家投票
 */
function recordVote(state: GameState, payload: { voterId: string; targetId: string }): GameState {
  const { voterId, targetId } = payload
  
  // 找到投票者和目标
  const voter = state.players.find((p) => p.id === voterId)
  const target = state.players.find((p) => p.id === targetId)
  
  if (!voter || !target || !voter.isAlive || !target.isAlive) {
    return state
  }
  
  // 记录投票（使用Record结构）
  const newVotes = { ...state.votes }
  newVotes[voterId] = targetId
  
  return {
    ...state,
    votes: newVotes,
    updatedAt: Date.now(),
  }
}

/**
 * 记录玩家发言
 */
function recordSpeech(state: GameState, payload: { playerId: string; message: string }): GameState {
  const { playerId } = payload
  
  // 记录该玩家已发言
  const newSpokenPlayers = [...state.spokenPlayers]
  if (!newSpokenPlayers.includes(playerId)) {
    newSpokenPlayers.push(playerId)
  }
  
  // 获取下一个发言者
  const nextIndex = newSpokenPlayers.length
  const nextSpeaker = nextIndex < state.speakOrder.length 
    ? state.speakOrder[nextIndex] 
    : null
  
  return {
    ...state,
    spokenPlayers: newSpokenPlayers,
    currentSpeaker: nextSpeaker,
    updatedAt: Date.now(),
  }
}

/**
 * 使用技能
 */
function useAbility(state: GameState, payload: any): GameState {
  const player = state.players.find((p) => p.id === payload.playerId)
  
  if (!player || !player.isAlive) {
    return state
  }
  
  // 记录夜间行动
  const newNightActions = [...state.nightActions]
  newNightActions.push(payload)
  
  return {
    ...state,
    nightActions: newNightActions,
    updatedAt: Date.now(),
  }
}

/**
 * 杀死玩家
 */
function killPlayer(state: GameState, playerId: string): GameState {
  return {
    ...state,
    players: state.players.map((p) =>
      p.id === playerId ? { ...p, isAlive: false } : p
    ),
    deadPlayers: [...state.deadPlayers, playerId],
    updatedAt: Date.now(),
  }
}

/**
 * 结算夜晚行动（返回更新后的玩家列表和死亡玩家ID列表）
 */
function resolveNightActionsWithDeadList(state: GameState): { players: Player[]; deadIds: string[] } {
  const actions = state.nightActions || []
  let players = [...state.players]
  const deadIds: string[] = []
  
  // 简化版：找到被狼人杀害的目标
  const wolfKill = actions.find((a) => a.action === 'kill')
  
  if (wolfKill) {
    // 检查是否被守卫守护
    const guardProtect = actions.find(
      (a) => a.action === 'protect' && a.targetId === wolfKill.targetId
    )
    
    // 检查是否被女巫救活
    const witchSave = actions.find(
      (a) => a.action === 'heal' && a.targetId === wolfKill.targetId
    )
    
    // 如果没有保护也没有解药，玩家死亡
    if (!guardProtect && !witchSave) {
      players = players.map((p) =>
        p.id === wolfKill.targetId ? { ...p, isAlive: false } : p
      )
      deadIds.push(wolfKill.targetId)
    }
    
    // 守卫守护 + 女巫解药 = 死亡（特殊规则）
    if (guardProtect && witchSave) {
      players = players.map((p) =>
        p.id === wolfKill.targetId ? { ...p, isAlive: false } : p
      )
      deadIds.push(wolfKill.targetId)
    }
  }
  
  // 女巫毒杀
  const witchPoison = actions.find((a) => a.action === 'poison')
  if (witchPoison) {
    players = players.map((p) =>
      p.id === witchPoison.targetId ? { ...p, isAlive: false } : p
    )
    deadIds.push(witchPoison.targetId)
  }
  
  return { players, deadIds }
}

/**
 * 结算夜晚行动（旧版，保持兼容）
 */
function resolveNightActions(state: GameState): Player[] {
  return resolveNightActionsWithDeadList(state).players
}

/**
 * 结算投票结果（返回更新后的玩家列表和被放逐玩家ID）
 */
function resolveVoteResultWithEliminated(state: GameState): { players: Player[]; eliminatedId: string | null } {
  const votes = state.votes || {}
  const voteEntries = Object.entries(votes)
  
  if (voteEntries.length === 0) {
    return { players: state.players, eliminatedId: null }
  }
  
  // 统计票数
  const voteCount: Record<string, number> = {}
  
  voteEntries.forEach(([voterId, targetId]) => {
    const voter = state.players.find((p) => p.id === voterId)
    // 警长拥有1.5票
    const weight = voter?.isSheriff ? 1.5 : 1
    voteCount[targetId] = (voteCount[targetId] || 0) + weight
  })
  
  // 找到得票最多的玩家
  let maxVotes = 0
  let eliminatedId = ''
  
  Object.entries(voteCount).forEach(([playerId, count]) => {
    if (count > maxVotes) {
      maxVotes = count
      eliminatedId = playerId
    }
  })
  
  // 处决玩家（简化版，不处理平票）
  if (eliminatedId) {
    const updatedPlayers = state.players.map((p) =>
      p.id === eliminatedId ? { ...p, isAlive: false } : p
    )
    return { players: updatedPlayers, eliminatedId }
  }
  
  return { players: state.players, eliminatedId: null }
}

/**
 * 结算投票结果（旧版，保持兼容）
 */
function resolveVoteResult(state: GameState): Player[] {
  return resolveVoteResultWithEliminated(state).players
}

/**
 * 获取下一个发言者（已废弃，使用speakOrder）
 */
function getNextSpeaker(state: GameState): string | null {
  const nextIndex = state.spokenPlayers.length
  return nextIndex < state.speakOrder.length 
    ? state.speakOrder[nextIndex] 
    : null
}

/**
 * 选举警长
 */
function electSheriff(state: GameState): string | null {
  const votes = state.sheriffVotes || {}
  const voteCount: Record<string, number> = {}
  
  Object.entries(votes).forEach(([voterId, candidateId]) => {
    voteCount[candidateId] = (voteCount[candidateId] || 0) + 1
  })
  
  // 找到得票最多的候选人
  let maxVotes = 0
  let sheriffId = ''
  
  Object.entries(voteCount).forEach(([candidateId, count]) => {
    if (count > maxVotes) {
      maxVotes = count
      sheriffId = candidateId
    }
  })
  
  return sheriffId || null
}

/**
 * 检查胜利条件
 */
function checkWinCondition(state: GameState): 'werewolf' | 'villager' | null {
  const alivePlayers = state.players.filter((p) => p.isAlive)
  
  const werewolves = alivePlayers.filter((p) => p.camp === 'werewolf')
  const villagers = alivePlayers.filter((p) => p.camp === 'villager')
  const gods = alivePlayers.filter((p) => p.camp === 'villager' && p.role !== 'villager')
  
  // 所有狼人出局 -> 好人胜利
  if (werewolves.length === 0) {
    return 'villager'
  }
  
  // 所有平民出局 或 所有神职出局 -> 狼人胜利
  if (villagers.filter((p) => p.role === 'villager').length === 0 || gods.length === 0) {
    return 'werewolf'
  }
  
  return null
}
