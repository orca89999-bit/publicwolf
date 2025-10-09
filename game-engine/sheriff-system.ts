// 警长系统 - L2层
import type { GameState } from '@/types/game'
import { updatePlayer } from './game-state'
import { resolveVote } from './vote-resolver'

/**
 * 警长系统
 */
export class SheriffSystem {
  /**
   * 添加竞选者
   */
  static runForSheriff(state: GameState, playerId: string): GameState {
    const player = state.players.find((p) => p.id === playerId)
    
    if (!player || !player.isAlive) {
      throw new Error('玩家不存在或已死亡')
    }

    if (state.sheriffCandidates.includes(playerId)) {
      return state // 已经在候选人列表中
    }

    return {
      ...state,
      sheriffCandidates: [...state.sheriffCandidates, playerId],
      updatedAt: Date.now(),
    }
  }

  /**
   * 退出竞选
   */
  static passSheriff(state: GameState, playerId: string): GameState {
    return {
      ...state,
      sheriffCandidates: state.sheriffCandidates.filter((id) => id !== playerId),
      updatedAt: Date.now(),
    }
  }

  /**
   * 选举警长（根据投票）
   */
  static electSheriff(state: GameState): GameState {
    const voteResult = resolveVote(state)

    if (voteResult.eliminated.length === 1) {
      // 有唯一最高票
      const sheriffId = voteResult.eliminated[0]
      
      let newState = {
        ...state,
        sheriff: sheriffId,
        sheriffCandidates: [],
        votes: {}, // 清空投票
      }

      // 更新警长标记
      newState = updatePlayer(newState, sheriffId, { isSheriff: true })
      
      return newState
    }

    // 平票或无人当选，没有警长
    return {
      ...state,
      sheriff: null,
      sheriffCandidates: [],
      votes: {},
      updatedAt: Date.now(),
    }
  }

  /**
   * 移交警徽
   */
  static transferBadge(state: GameState, fromId: string, toId: string): GameState {
    if (state.sheriff !== fromId) {
      throw new Error('只有警长可以移交警徽')
    }

    const targetPlayer = state.players.find((p) => p.id === toId && p.isAlive)
    if (!targetPlayer) {
      throw new Error('目标玩家不存在或已死亡')
    }

    let newState = updatePlayer(state, fromId, { isSheriff: false })
    newState = updatePlayer(newState, toId, { isSheriff: true })
    newState.sheriff = toId

    return newState
  }

  /**
   * 撕毁警徽
   */
  static destroyBadge(state: GameState, playerId: string): GameState {
    if (state.sheriff !== playerId) {
      throw new Error('只有警长可以撕毁警徽')
    }

    let newState = updatePlayer(state, playerId, { isSheriff: false })
    newState.sheriff = null

    return newState
  }
}


