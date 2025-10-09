// 数据统计页面
'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import type { UserStats } from '@/types/api'

export default function StatsPage() {
  const [stats, setStats] = useState<UserStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/stats?userId=user-1')
        const data = await response.json()
        
        if (data.success) {
          setStats(data.data)
        }
      } catch (error) {
        console.error('获取统计数据失败:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchStats()
  }, [])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-dark-900 flex items-center justify-center">
        <div className="text-white text-xl">加载中...</div>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-dark-900 via-dark-800 to-dark-900 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <Link href="/" className="text-gray-400 hover:text-white transition-colors">
            ← 返回首页
          </Link>
        </div>

        <div className="bg-dark-800/50 backdrop-blur rounded-lg p-8">
          <h1 className="text-3xl font-bold text-white mb-8">数据统计</h1>

          {!stats || stats.totalGames === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📊</div>
              <p className="text-gray-400 text-lg">暂无统计数据</p>
              <p className="text-gray-500 text-sm mt-2">完成一局游戏后，这里会显示你的战绩</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* 总体统计 */}
              <div className="grid grid-cols-4 gap-4">
                <div className="bg-dark-700/50 rounded-lg p-6 text-center">
                  <div className="text-4xl font-bold text-white mb-2">{stats.totalGames}</div>
                  <div className="text-gray-400">总场次</div>
                </div>
                <div className="bg-dark-700/50 rounded-lg p-6 text-center">
                  <div className="text-4xl font-bold text-green-400 mb-2">{stats.wins}</div>
                  <div className="text-gray-400">胜利</div>
                </div>
                <div className="bg-dark-700/50 rounded-lg p-6 text-center">
                  <div className="text-4xl font-bold text-red-400 mb-2">{stats.losses}</div>
                  <div className="text-gray-400">失败</div>
                </div>
                <div className="bg-dark-700/50 rounded-lg p-6 text-center">
                  <div className="text-4xl font-bold text-primary-400 mb-2">
                    {stats.winRate.toFixed(1)}%
                  </div>
                  <div className="text-gray-400">胜率</div>
                </div>
              </div>

              {/* 角色统计 */}
              <div className="bg-dark-700/50 rounded-lg p-6">
                <h3 className="text-white font-bold mb-4">角色胜率</h3>
                <div className="space-y-3">
                  {Object.entries(stats.roleStats).map(([role, roleStats]: [string, any]) => (
                    <div key={role} className="flex items-center justify-between">
                      <div className="text-gray-300">{role}</div>
                      <div className="flex items-center gap-4">
                        <span className="text-gray-400 text-sm">
                          {roleStats.wins}/{roleStats.games}
                        </span>
                        <span className="text-white font-semibold">
                          {roleStats.winRate.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}


