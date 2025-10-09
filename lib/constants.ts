// 常量定义 - L1层

export const PHASES = {
  NIGHT: 'night',
  DAY: 'day',
  SPEAK: 'speak',
  VOTE: 'vote',
} as const

export const CAMPS = {
  WEREWOLF: 'werewolf',
  VILLAGER: 'villager',
} as const

// 发言时长限制(秒)
export const TIMEOUTS = {
  SHERIFF_SPEECH: 120, // 警长发言 2分钟
  NORMAL_SPEECH: 90, // 普通发言 1分30秒
  LAST_WORDS: 90, // 遗言 1分30秒
  VOTE: 30, // 投票 30秒
  NIGHT_ACTION: 60, // 夜间行动 1分钟
} as const

// 游戏配置限制
export const GAME_LIMITS = {
  MIN_PLAYERS: 9,
  MAX_PLAYERS: 18,
  MIN_WEREWOLVES: 2,
  MAX_WEREWOLVES: 6,
} as const

// 警长投票权重
export const SHERIFF_VOTE_WEIGHT = 1.5

// Redis Key前缀
export const REDIS_KEYS = {
  GAME_STATE: (matchId: string) => `game:${matchId}:state`,
  GAME_PLAYERS: (matchId: string) => `game:${matchId}:players`,
  GAME_VOTES: (matchId: string) => `game:${matchId}:votes`,
  AI_QUEUE: (matchId: string) => `ai:queue:${matchId}`,
} as const

// Redis TTL (秒)
export const REDIS_TTL = {
  GAME_STATE: 7200, // 2小时
  GAME_VOTES: 600, // 10分钟
  AI_QUEUE: 300, // 5分钟
} as const

// AI配置
export const AI_CONFIG = {
  SPEECH_TIMEOUT: 5000, // 5秒
  VOTE_TIMEOUT: 3000, // 3秒
  MAX_RETRIES: 2,
  CONCURRENCY: 3, // 最多3个并发请求
} as const

// 错误代码
export const ERROR_CODES = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INVALID_ACTION: 'INVALID_ACTION',
  GAME_NOT_FOUND: 'GAME_NOT_FOUND',
  PLAYER_NOT_FOUND: 'PLAYER_NOT_FOUND',
  UNAUTHORIZED: 'UNAUTHORIZED',
  AI_TIMEOUT: 'AI_TIMEOUT',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
} as const


