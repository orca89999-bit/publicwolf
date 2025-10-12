// 游戏相关类型定义 - 零依赖层(L0)
import type { Role } from './role'
import type { Player, PlayerState } from './player'

export type Phase = 'night' | 'day' | 'sheriff_election' | 'sheriff_speech' | 'sheriff_vote' | 'speak' | 'vote' | 'last_words'

export interface GameConfig {
  playerCount: number // 9-18
  roles: Record<Role, number> // 每个角色的数量
  enableSheriff: boolean // 是否启用警长
  enableLastWords: boolean // 是否启用遗言
}

export interface NightAction {
  playerId: string
  action: 'kill' | 'check' | 'heal' | 'poison' | 'protect'
  targetId: string
  timestamp: number
}

export type NightPhase = 
  | 'werewolf'   // 狼人行动
  | 'seer'       // 预言家查验
  | 'witch'      // 女巫行动
  | 'guard'      // 守卫守护
  | 'done'       // 夜晚结束

export interface GameState {
  matchId: string
  phase: Phase
  dayNumber: number
  currentSpeaker: string | null // 当前发言玩家
  speakOrder: string[] // 本轮发言顺序（玩家ID列表）
  spokenPlayers: string[] // 已发言的玩家ID列表
  
  nightPhase: NightPhase | null // 夜间当前阶段（狼人、预言家、女巫、守卫）
  nightCompletedRoles: string[] // 已完成夜间行动的角色列表
  
  players: Player[]
  playerStates: Record<string, PlayerState>
  
  sheriff: string | null // 警长ID
  sheriffCandidates: string[] // 警长候选人
  sheriffVotes: Record<string, string> // 警长选举投票 { 投票人ID: 候选人ID }
  
  deadPlayers: string[] // 死亡玩家ID列表
  deadThisNight: string[] // 本夜晚死亡的玩家ID列表
  eliminatedPlayer: string | null // 本轮投票放逐的玩家ID（用于遗言）
  votes: Record<string, string> // 投票记录 { 投票人ID: 被投票人ID }
  voteRound: number // 投票轮次
  
  nightActions: NightAction[]
  
  config: GameConfig
  winner: 'werewolf' | 'villager' | null
  
  createdAt: number
  updatedAt: number
}

export type GameAction =
  | { type: 'VOTE'; payload: { voterId: string; targetId: string } }
  | { type: 'SPEAK'; payload: { playerId: string; message: string } }
  | { type: 'USE_ABILITY'; payload: NightAction }
  | { type: 'RUN_FOR_SHERIFF'; payload: { playerId: string } }
  | { type: 'PASS_SHERIFF'; payload: { playerId: string } }
  | { type: 'TRANSFER_SHERIFF'; payload: { from: string; to: string } }
  | { type: 'DESTROY_SHERIFF'; payload: { playerId: string } }
  | { type: 'NEXT_PHASE'; payload: {} }
  | { type: 'SELF_DESTRUCT'; payload: { playerId: string; targetId?: string } }
  | { type: 'LAST_WORDS'; payload: { playerId: string; message: string } }

export interface VoteResult {
  eliminated: string[] // 被淘汰的玩家
  tie: boolean // 是否平票
  pkPlayers: string[] // 需要PK的玩家
  voteCounts: Record<string, number> // 票数统计
}

