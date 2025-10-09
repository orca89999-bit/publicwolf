// 玩家类型定义 - 零依赖层(L0)
import type { Role, Camp } from './role'

export interface Player {
  id: string
  seatNumber: number // 座位号 1-18
  role: Role
  camp: Camp
  isAlive: boolean
  isSheriff: boolean
  isAi: boolean
  aiAgentId?: string
  userId?: string
  name: string
  avatar?: string
}

export interface PlayerState {
  // 女巫状态
  witchHasAntidote?: boolean
  witchHasPoison?: boolean
  
  // 守卫状态
  guardLastProtected?: string // 上次守护的玩家ID
  
  // 白痴状态
  idiotRevealed?: boolean // 是否已翻牌
  
  // 其他状态
  canVote: boolean // 是否可以投票
  canSpeak: boolean // 是否可以发言
}


