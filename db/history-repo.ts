// 历史对局数据仓储 - L2层
import { prisma } from './client'
import type { MatchFilters } from '@/types/api'

/**
 * 获取历史对局列表
 */
export async function listMatches(filters: MatchFilters) {
  // 本地开发模式：返回空列表
  if (!prisma) {
    console.log('📋 [本地模式] 历史对局功能需要数据库支持，返回空列表')
    return {
      matches: [],
      total: 0,
      hasMore: false,
    }
  }

  const { userId, result, startDate, endDate, role, limit = 20, offset = 0 } = filters

  const where: any = {
    status: 'finished',
  }

  if (result) {
    where.result = result
  }

  if (startDate || endDate) {
    where.createdAt = {}
    if (startDate) {
      where.createdAt.gte = new Date(startDate)
    }
    if (endDate) {
      where.createdAt.lte = new Date(endDate)
    }
  }

  const matches = await prisma.match.findMany({
    where,
    include: {
      players: true,
    },
    orderBy: {
      createdAt: 'desc',
    },
    take: limit,
    skip: offset,
  })

  const total = await prisma.match.count({ where })

  return {
    matches,
    total,
    hasMore: offset + matches.length < total,
  }
}

/**
 * 获取对局详情
 */
export async function getMatchDetails(matchId: string) {
  // 本地开发模式：返回null
  if (!prisma) {
    console.log('📋 [本地模式] 对局详情功能需要数据库支持')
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

