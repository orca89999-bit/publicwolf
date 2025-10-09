// 投票处理逻辑 - L2层
import type { GameState, VoteResult } from '@/types/game'
import { SHERIFF_VOTE_WEIGHT } from '@/lib/constants'
import { getPlayerById } from './game-state'

/**
 * 解析投票结果
 */
export function resolveVote(state: GameState): VoteResult {
  const votes = state.votes
  const voteCounts: Record<string, number> = {}
  
  // 统计票数
  Object.entries(votes).forEach(([voterId, targetId]) => {
    const voter = getPlayerById(state, voterId)
    if (!voter || !voter.isAlive) return
    
    // 警长的票权重为1.5
    const weight = voter.isSheriff ? SHERIFF_VOTE_WEIGHT : 1
    
    voteCounts[targetId] = (voteCounts[targetId] || 0) + weight
  })
  
  // 找出最高票数
  const maxVotes = Math.max(...Object.values(voteCounts))
  
  if (maxVotes === 0) {
    // 没有人投票或所有票数为0
    return {
      eliminated: [],
      tie: false,
      pkPlayers: [],
      voteCounts,
    }
  }
  
  // 找出得票最多的玩家
  const topVoted = Object.entries(voteCounts)
    .filter(([_, count]) => count === maxVotes)
    .map(([playerId, _]) => playerId)
  
  if (topVoted.length === 1) {
    // 唯一最高票，出局
    return {
      eliminated: topVoted,
      tie: false,
      pkPlayers: [],
      voteCounts,
    }
  } else {
    // 平票，需要PK
    return {
      eliminated: [],
      tie: true,
      pkPlayers: topVoted,
      voteCounts,
    }
  }
}

/**
 * 处理PK后的投票
 */
export function resolvePkVote(state: GameState, pkPlayers: string[]): VoteResult {
  const votes = state.votes
  const voteCounts: Record<string, number> = {}
  
  // 统计票数（仅统计PK玩家的票）
  Object.entries(votes).forEach(([voterId, targetId]) => {
    const voter = getPlayerById(state, voterId)
    if (!voter || !voter.isAlive) return
    
    // 只统计投给PK玩家的票
    if (!pkPlayers.includes(targetId)) return
    
    const weight = voter.isSheriff ? SHERIFF_VOTE_WEIGHT : 1
    voteCounts[targetId] = (voteCounts[targetId] || 0) + weight
  })
  
  const maxVotes = Math.max(...Object.values(voteCounts))
  const topVoted = Object.entries(voteCounts)
    .filter(([_, count]) => count === maxVotes)
    .map(([playerId, _]) => playerId)
  
  if (topVoted.length === 1) {
    // PK后有唯一最高票
    return {
      eliminated: topVoted,
      tie: false,
      pkPlayers: [],
      voteCounts,
    }
  } else {
    // PK后还是平票，本轮投票无效
    return {
      eliminated: [],
      tie: true,
      pkPlayers: topVoted,
      voteCounts,
    }
  }
}


