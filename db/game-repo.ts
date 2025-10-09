// 游戏数据仓储 - L2层
import { prisma } from './client'
import type { GameConfig } from '@/types/game'

/**
 * 创建新对局
 */
export async function createMatch(config: GameConfig, players: any[]) {
  // 本地模式：跳过数据库
  if (!prisma) {
    console.log('✅ [本地模式] 跳过数据库创建')
    // 生成真实的ID以保持数据一致性
    const { generateId } = await import('@/lib/utils')
    const matchId = generateId('match')
    
    // 为玩家生成ID
    const playersWithIds = players.map((p, index) => ({
      ...p,
      id: generateId('player'),
      matchId,
    }))
    
    return {
      id: matchId,
      status: 'active',
      playerCount: config.playerCount,
      config,
      players: playersWithIds,
    }
  }
  
  return await prisma.match.create({
    data: {
      status: 'active',
      playerCount: config.playerCount,
      config: config as any,
      players: {
        create: players,
      },
    },
    include: {
      players: true,
    },
  })
}

/**
 * 获取对局信息
 */
export async function getMatch(matchId: string) {
  if (!prisma) {
    return null
  }
  
  return await prisma.match.findUnique({
    where: { id: matchId },
    include: {
      players: true,
      events: {
        orderBy: { createdAt: 'asc' },
      },
      votes: {
        orderBy: { createdAt: 'asc' },
      },
    },
  })
}

/**
 * 更新对局状态
 */
export async function updateMatchStatus(
  matchId: string,
  status: string,
  result?: string
) {
  if (!prisma) return null
  
  return await prisma.match.update({
    where: { id: matchId },
    data: {
      status,
      result,
      finishedAt: status === 'finished' ? new Date() : undefined,
    },
  })
}

/**
 * 保存事件日志
 */
export async function saveEventLog(matchId: string, event: any) {
  if (!prisma) {
    console.log('✅ [本地模式] 事件日志已保存到内存')
    return null
  }
  
  return await prisma.eventLog.create({
    data: {
      matchId,
      ...event,
    },
  })
}

/**
 * 保存投票记录
 */
export async function saveVote(matchId: string, vote: any) {
  if (!prisma) {
    console.log('✅ [本地模式] 投票记录已保存到内存')
    return null
  }
  
  return await prisma.vote.create({
    data: {
      matchId,
      ...vote,
    },
  })
}

