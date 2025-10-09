// API请求/响应类型定义 - 零依赖层(L0)
import type { GameConfig, GameState, GameAction } from './game'
import type { Player } from './player'

export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: {
    code: string
    message: string
  }
}

// 创建游戏
export interface CreateGameRequest {
  config: GameConfig
  userId?: string
}

export interface CreateGameResponse {
  matchId: string
  players: Player[]
  userSeatNumber: number
  userRole: string
}

// 游戏操作
export interface GameActionRequest {
  matchId: string
  action: GameAction
}

export interface GameActionResponse {
  success: boolean
  state: Partial<GameState>
}

// 历史对局
export interface MatchFilters {
  userId?: string
  result?: 'werewolf' | 'villager'
  startDate?: string
  endDate?: string
  role?: string
  limit?: number
  offset?: number
}

export interface MatchListResponse {
  matches: MatchSummary[]
  total: number
  hasMore: boolean
}

export interface MatchSummary {
  id: string
  playerCount: number
  result: 'werewolf' | 'villager'
  userRole: string
  userWon: boolean
  duration: number // 游戏时长(秒)
  createdAt: string
}

export interface MatchDetail {
  id: string
  config: GameConfig
  players: Player[]
  events: EventLog[]
  votes: VoteRecord[]
  result: 'werewolf' | 'villager'
  winner: string[]
  duration: number
  createdAt: string
  finishedAt: string
}

// 统计数据
export interface UserStats {
  userId: string
  totalGames: number
  wins: number
  losses: number
  winRate: number
  roleStats: Record<string, RoleStats>
  lastPlayedAt: string
}

export interface RoleStats {
  games: number
  wins: number
  winRate: number
}

export interface AiStats {
  aiAgentId: string
  totalGames: number
  wins: number
  winRate: number
}

// 事件日志
export interface EventLog {
  id: string
  matchId: string
  type: 'phase' | 'speak' | 'vote' | 'death' | 'ability' | 'sheriff'
  phase: string
  dayNumber: number
  playerId?: string
  targetId?: string
  data: Record<string, unknown>
  createdAt: string
}

// 投票记录
export interface VoteRecord {
  id: string
  matchId: string
  round: number
  voterId: string
  targetId: string
  weight: number
  createdAt: string
}


