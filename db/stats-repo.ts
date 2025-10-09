// 统计数据仓储 - L2层
import { prisma } from './client'

/**
 * 获取用户统计
 */
export async function getUserStats(userId: string) {
  // 本地开发模式：返回默认数据
  if (!prisma) {
    console.log('📊 [本地模式] 统计功能需要数据库支持')
    return {
      userId,
      totalGames: 0,
      wins: 0,
      losses: 0,
      winRate: 0,
      roleStats: {},
    }
  }

  let stats = await prisma.userStats.findUnique({
    where: { userId },
  })

  if (!stats) {
    // 创建初始统计
    stats = await prisma.userStats.create({
      data: {
        userId,
        totalGames: 0,
        wins: 0,
        losses: 0,
        winRate: 0,
        roleStats: {},
      },
    })
  }

  return stats
}

/**
 * 更新用户统计
 */
export async function updateUserStats(userId: string, updates: any) {
  // 本地开发模式：跳过
  if (!prisma) {
    console.log('📊 [本地模式] 统计更新跳过')
    return null
  }

  return await prisma.userStats.update({
    where: { userId },
    data: updates,
  })
}

