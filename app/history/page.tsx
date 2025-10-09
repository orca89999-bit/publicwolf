// 历史对局页面
'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { MatchSummary } from '@/types/api'

export default function HistoryPage() {
  const router = useRouter()
  const [matches, setMatches] = useState<MatchSummary[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await fetch('/api/history?limit=20')
        const data = await response.json()

        if (data.success) {
          setMatches(data.data.matches.map(formatMatch))
        }
      } catch (error) {
        console.error('获取历史对局失败:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchHistory()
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
        <div className="mb-8 flex items-center justify-between">
          <Link href="/" className="text-gray-400 hover:text-white transition-colors">
            ← 返回首页
          </Link>
          <Link
            href="/stats"
            className="text-primary-400 hover:text-primary-300 transition-colors"
          >
            查看统计 →
          </Link>
        </div>

        <div className="bg-dark-800/50 backdrop-blur rounded-lg p-8">
          <h1 className="text-3xl font-bold text-white mb-6">历史对局</h1>

          {matches.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📊</div>
              <p className="text-gray-400 text-lg">暂无历史对局</p>
              <p className="text-gray-500 text-sm mt-2">完成一局游戏后，这里会显示对局记录</p>
            </div>
          ) : (
            <div className="space-y-4">
              {matches.map((match) => (
                <div
                  key={match.id}
                  onClick={() => router.push(`/history/${match.id}`)}
                  className="bg-dark-700/50 hover:bg-dark-700 rounded-lg p-6 cursor-pointer transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-6">
                      <div
                        className={`w-16 h-16 rounded-lg flex items-center justify-center text-3xl ${
                          match.result === 'werewolf' ? 'bg-red-600' : 'bg-blue-600'
                        }`}
                      >
                        {match.result === 'werewolf' ? '🐺' : '👥'}
                      </div>
                      <div>
                        <div className="text-white font-semibold mb-1">
                          {match.playerCount}人局 · {match.userRole}
                        </div>
                        <div className="text-gray-400 text-sm">
                          {new Date(match.createdAt).toLocaleString('zh-CN')}
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div
                        className={`text-lg font-semibold mb-1 ${
                          match.userWon ? 'text-green-400' : 'text-red-400'
                        }`}
                      >
                        {match.userWon ? '✓ 胜利' : '✗ 失败'}
                      </div>
                      <div className="text-gray-500 text-sm">{formatDuration(match.duration)}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  )
}

// 格式化对局数据
function formatMatch(match: any): MatchSummary {
  const userPlayer = match.players.find((p: any) => !p.isAi)
  
  return {
    id: match.id,
    playerCount: match.playerCount,
    result: match.result || 'werewolf',
    userRole: userPlayer?.role || 'villager',
    userWon: userPlayer ? userPlayer.camp === match.result : false,
    duration: match.duration || 0,
    createdAt: match.createdAt,
  }
}

function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
  return `${minutes}分钟`
}

