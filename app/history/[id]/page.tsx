// 对局详情页面
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getMatchDetails } from '@/db/history-repo'
import { SpeechBubble } from '@/components/SpeechBubble'
import { PlayerCard } from '@/components/PlayerCard'

export default async function MatchDetailPage({
  params,
}: {
  params: { id: string }
}) {
  const match = await getMatchDetails(params.id)

  if (!match) {
    notFound()
  }

  const winner = match.result
  const duration = Math.floor(
    (new Date(match.finishedAt || match.createdAt).getTime() -
      new Date(match.createdAt).getTime()) /
      1000
  )

  return (
    <main className="min-h-screen bg-gradient-to-b from-dark-900 via-dark-800 to-dark-900 p-8">
      <div className="max-w-6xl mx-auto">
        {/* 返回按钮 */}
        <div className="mb-8">
          <Link href="/history" className="text-gray-400 hover:text-white transition-colors">
            ← 返回历史对局
          </Link>
        </div>

        {/* 对局信息卡片 */}
        <div className="bg-dark-800/50 backdrop-blur rounded-lg p-8 mb-6">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold text-white">对局详情</h1>
            <div
              className={`px-4 py-2 rounded-lg font-semibold ${
                winner === 'werewolf'
                  ? 'bg-red-600 text-white'
                  : 'bg-blue-600 text-white'
              }`}
            >
              {winner === 'werewolf' ? '🐺 狼人获胜' : '👥 好人获胜'}
            </div>
          </div>

          <div className="grid grid-cols-4 gap-4 text-sm">
            <div className="bg-dark-700/50 rounded-lg p-4">
              <div className="text-gray-400 mb-1">对局ID</div>
              <div className="text-white font-mono">{match.id.slice(0, 8)}...</div>
            </div>
            <div className="bg-dark-700/50 rounded-lg p-4">
              <div className="text-gray-400 mb-1">玩家人数</div>
              <div className="text-white font-semibold">{match.playerCount}人</div>
            </div>
            <div className="bg-dark-700/50 rounded-lg p-4">
              <div className="text-gray-400 mb-1">游戏时长</div>
              <div className="text-white font-semibold">{formatDuration(duration)}</div>
            </div>
            <div className="bg-dark-700/50 rounded-lg p-4">
              <div className="text-gray-400 mb-1">创建时间</div>
              <div className="text-white">
                {new Date(match.createdAt).toLocaleDateString('zh-CN')}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-6">
          {/* 左侧：玩家信息 */}
          <div className="col-span-4">
            <div className="bg-dark-800/50 backdrop-blur rounded-lg p-6">
              <h2 className="text-xl font-bold text-white mb-4">玩家身份</h2>
              <div className="space-y-3">
                {match.players
                  .sort((a, b) => a.seatNumber - b.seatNumber)
                  .map((player) => (
                    <div
                      key={player.id}
                      className="flex items-center justify-between bg-dark-700/50 rounded-lg p-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary-600 flex items-center justify-center text-white font-bold">
                          {player.seatNumber}
                        </div>
                        <div>
                          <div className="text-white font-medium">{player.name}</div>
                          <div className="text-gray-400 text-xs">{player.role}</div>
                        </div>
                      </div>
                      <div>
                        {player.isAlive ? (
                          <span className="text-green-400">存活</span>
                        ) : (
                          <span className="text-gray-500">💀 出局</span>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>

          {/* 右侧：事件时间轴 */}
          <div className="col-span-8">
            <div className="bg-dark-800/50 backdrop-blur rounded-lg p-6">
              <h2 className="text-xl font-bold text-white mb-4">事件回放</h2>
              <div className="space-y-4 max-h-[600px] overflow-y-auto">
                {match.events.length === 0 ? (
                  <div className="text-center text-gray-500 py-8">暂无事件记录</div>
                ) : (
                  match.events.map((event) => (
                    <div
                      key={event.id}
                      className="bg-dark-700/30 rounded-lg p-4 border-l-4 border-primary-600"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="text-gray-400 text-sm">
                          第{event.dayNumber}天 · {getPhaseLabel(event.phase)} · {event.type}
                        </div>
                        <div className="text-gray-500 text-xs">
                          {new Date(event.createdAt).toLocaleTimeString('zh-CN')}
                        </div>
                      </div>
                      <div className="text-white">
                        {formatEventData(event, match.players)}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

// 辅助函数
function getPhaseLabel(phase: string): string {
  const labels: Record<string, string> = {
    night: '夜晚',
    day: '白天',
    speak: '发言',
    vote: '投票',
  }
  return labels[phase] || phase
}

function formatEventData(event: any, players: any[]): string {
  const getPlayerName = (id: string) => {
    const player = players.find((p) => p.id === id)
    return player ? `${player.seatNumber}号` : '未知'
  }

  switch (event.type) {
    case 'speak':
      return event.data.message
    case 'vote':
      return `${getPlayerName(event.playerId)} 投票给 ${getPlayerName(event.targetId)}`
    case 'death':
      return `${getPlayerName(event.playerId)} 出局`
    case 'phase':
      return `进入${getPhaseLabel(event.phase)}阶段`
    default:
      return JSON.stringify(event.data)
  }
}

function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${minutes}分${secs}秒`
}


