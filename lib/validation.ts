// Zod验证schemas - L1层
import { z } from 'zod'
import { GAME_LIMITS } from './constants'

// 游戏配置验证
export const GameConfigSchema = z.object({
  playerCount: z
    .number()
    .int()
    .min(GAME_LIMITS.MIN_PLAYERS, `最少${GAME_LIMITS.MIN_PLAYERS}人`)
    .max(GAME_LIMITS.MAX_PLAYERS, `最多${GAME_LIMITS.MAX_PLAYERS}人`),
  
  roles: z.record(z.number().int().min(0)),
  
  enableSheriff: z.boolean().default(true),
  enableLastWords: z.boolean().default(true),
}).refine(
  (data) => {
    // 验证角色数量总和等于玩家数量
    const totalRoles = Object.values(data.roles).reduce((sum, count) => sum + count, 0)
    return totalRoles === data.playerCount
  },
  { message: '角色数量总和必须等于玩家数量' }
).refine(
  (data) => {
    // 验证至少有2个狼人
    const werewolfCount = (data.roles.werewolf || 0) + 
                          (data.roles.wolf_king || 0) + 
                          (data.roles.white_wolf_king || 0)
    return werewolfCount >= GAME_LIMITS.MIN_WEREWOLVES
  },
  { message: `至少需要${GAME_LIMITS.MIN_WEREWOLVES}个狼人` }
)

// 投票验证
export const VoteSchema = z.object({
  voterId: z.string().min(1),
  targetId: z.string().min(1),
})

// 发言验证
export const SpeakSchema = z.object({
  playerId: z.string().min(1),
  message: z.string().min(1).max(500, '发言不能超过500字'),
})

// 夜间行动验证
export const NightActionSchema = z.object({
  playerId: z.string().min(1),
  action: z.enum(['kill', 'check', 'heal', 'poison', 'protect']),
  targetId: z.string().min(1),
})

// 警长操作验证
export const SheriffActionSchema = z.object({
  action: z.enum(['run', 'pass', 'transfer', 'destroy']),
  playerId: z.string().min(1),
  targetId: z.string().optional(),
})

// 创建游戏请求验证
export const CreateGameRequestSchema = z.object({
  config: GameConfigSchema,
  userId: z.string().optional(),
})

// 历史对局筛选验证
export const MatchFiltersSchema = z.object({
  userId: z.string().optional(),
  result: z.enum(['werewolf', 'villager']).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  role: z.string().optional(),
  limit: z.number().int().min(1).max(100).default(20),
  offset: z.number().int().min(0).default(0),
})


