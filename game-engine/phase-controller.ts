// 阶段控制器 - L2层
import type { GameState, Phase } from '@/types/game'
import { TIMEOUTS } from '@/lib/constants'

/**
 * 阶段控制器
 */
export class PhaseController {
  /**
   * 推进到下一阶段
   */
  advance(state: GameState): GameState {
    const currentPhase = state.phase
    let nextPhase: Phase
    let dayNumber = state.dayNumber

    switch (currentPhase) {
      case 'night':
        // 夜晚 → 白天（第一天有警长竞选）
        nextPhase = 'day'
        break

      case 'day':
        // 白天 → 发言
        nextPhase = 'speak'
        break

      case 'speak':
        // 发言 → 投票
        nextPhase = 'vote'
        break

      case 'vote':
        // 投票 → 夜晚（新的一天）
        nextPhase = 'night'
        dayNumber++
        break

      default:
        nextPhase = 'night'
    }

    return {
      ...state,
      phase: nextPhase,
      dayNumber,
      currentSpeaker: null,
      votes: {}, // 清空投票
      nightActions: nextPhase === 'night' ? [] : state.nightActions, // 新夜晚清空行动
      updatedAt: Date.now(),
    }
  }

  /**
   * 检查是否可以推进到下一阶段
   */
  canAdvance(state: GameState): boolean {
    switch (state.phase) {
      case 'night':
        // 所有夜间行动完成
        return this.allNightActionsComplete(state)

      case 'day':
        // 白天阶段自动推进
        return true

      case 'speak':
        // 所有存活玩家发言完成
        return true

      case 'vote':
        // 所有存活玩家投票完成
        return this.allVotesComplete(state)

      default:
        return false
    }
  }

  /**
   * 获取当前阶段的超时时间
   */
  getTimeout(state: GameState): number {
    if (state.phase === 'speak') {
      // 根据是否是警长调整发言时间
      const currentPlayer = state.players.find((p) => p.id === state.currentSpeaker)
      return currentPlayer?.isSheriff ? TIMEOUTS.SHERIFF_SPEECH : TIMEOUTS.NORMAL_SPEECH
    }

    if (state.phase === 'vote') {
      return TIMEOUTS.VOTE
    }

    if (state.phase === 'night') {
      return TIMEOUTS.NIGHT_ACTION
    }

    return 0
  }

  /**
   * 检查所有夜间行动是否完成
   */
  private allNightActionsComplete(state: GameState): boolean {
    // 简化版：暂时返回true
    // 完整版需要检查所有有夜间技能的角色是否都行动了
    return true
  }

  /**
   * 检查所有投票是否完成
   */
  private allVotesComplete(state: GameState): boolean {
    const alivePlayers = state.players.filter((p) => p.isAlive)
    const voteCount = Object.keys(state.votes).length
    
    return voteCount >= alivePlayers.length
  }
}

export const phaseController = new PhaseController()


