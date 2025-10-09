// 实时事件类型定义 - 零依赖层(L0)
import type { Phase } from './game'
import type { Player } from './player'

// Pusher事件名称常量
export const GAME_EVENTS = {
  PHASE_CHANGED: 'phase-changed',
  TIMER_TICK: 'timer-tick',
  
  PLAYER_SPOKE: 'player-spoke',
  PLAYER_DIED: 'player-died',
  PLAYER_CONNECTED: 'player-connected',
  PLAYER_DISCONNECTED: 'player-disconnected',
  
  VOTE_CAST: 'vote-cast',
  VOTE_RESULT: 'vote-result',
  NIGHT_ACTION: 'night-action',
  SHERIFF_ELECTED: 'sheriff-elected',
  GAME_ENDED: 'game-ended',
  
  AI_THINKING: 'ai-thinking',
  AI_SPEECH_CHUNK: 'ai-speech-chunk',
  AI_SPEECH_DONE: 'ai-speech-done',
} as const

export type GameEventType = (typeof GAME_EVENTS)[keyof typeof GAME_EVENTS]

// 事件payload类型
export interface PhaseChangedEvent {
  phase: Phase
  dayNumber: number
  timeout: number // 倒计时秒数
  currentSpeaker?: string
}

export interface TimerTickEvent {
  remainingTime: number
}

export interface PlayerSpokeEvent {
  playerId: string
  seatNumber: number
  message: string
  isStreaming: boolean
  timestamp: number
}

export interface PlayerDiedEvent {
  playerId: string
  seatNumber: number
  cause: 'werewolf_kill' | 'poison' | 'vote' | 'shoot' | 'self_destruct'
  hasLastWords: boolean
}

export interface VoteCastEvent {
  voterId: string
  targetId: string
  weight: number
  isPublic: boolean
}

export interface VoteResultEvent {
  round: number
  eliminated: string[]
  tie: boolean
  pkPlayers: string[]
  voteCounts: Record<string, number>
}

export interface NightActionEvent {
  action: 'kill' | 'check' | 'heal' | 'poison' | 'protect'
  targetId?: string
  result?: unknown
  timestamp: number
}

export interface SheriffElectedEvent {
  sheriffId: string
  seatNumber: number
}

export interface GameEndedEvent {
  winner: 'werewolf' | 'villager'
  survivors: Player[]
  duration: number
}

export interface AiThinkingEvent {
  playerId: string
  action: 'speaking' | 'voting'
}

export interface AiSpeechChunkEvent {
  playerId: string
  chunk: string
  isLast: boolean
}

export interface AiSpeechDoneEvent {
  playerId: string
  fullMessage: string
}

// 频道名称生成
export function getGameChannel(matchId: string): string {
  return `private-game-${matchId}`
}

export function getLobbyChannel(): string {
  return 'presence-lobby'
}

export function getUserChannel(userId: string): string {
  return `private-user-${userId}`
}


