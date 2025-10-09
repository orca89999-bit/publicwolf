// 投票结果显示组件
'use client'

import { cn } from '@/lib/utils'
import type { Player } from '@/types/player'

interface VoteResultProps {
  votes: Record<string, string>
  players: Player[]
  eliminatedId: string | null
  onClose: () => void
}

export function VoteResult({ votes, players, eliminatedId, onClose }: VoteResultProps) {
  // 统计每个玩家的得票情况
  const voteCount: Record<string, { count: number; voters: Player[] }> = {}
  
  Object.entries(votes).forEach(([voterId, targetId]) => {
    if (!voteCount[targetId]) {
      voteCount[targetId] = { count: 0, voters: [] }
    }
    
    const voter = players.find(p => p.id === voterId)
    if (voter) {
      const weight = voter.isSheriff ? 1.5 : 1
      voteCount[targetId].count += weight
      voteCount[targetId].voters.push(voter)
    }
  })
  
  // 按得票数排序
  const sortedVotes = Object.entries(voteCount)
    .map(([playerId, data]) => ({
      player: players.find(p => p.id === playerId)!,
      count: data.count,
      voters: data.voters
    }))
    .sort((a, b) => b.count - a.count)
  
  const eliminated = eliminatedId ? players.find(p => p.id === eliminatedId) : null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="bg-dark-800 rounded-lg shadow-2xl p-6 w-full max-w-2xl border border-dark-600 max-h-[80vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">📊 投票结果</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors text-2xl"
          >
            ×
          </button>
        </div>

        {/* 出局结果 */}
        {eliminated ? (
          <div className="mb-6 bg-red-900/30 border-2 border-red-600 rounded-lg p-4">
            <div className="flex items-center justify-center gap-3">
              <div className="text-4xl">⚠️</div>
              <div>
                <p className="text-red-400 font-bold text-lg">
                  {eliminated.seatNumber}号玩家被投票出局
                </p>
                <p className="text-gray-400 text-sm">
                  获得 {voteCount[eliminated.id]?.count || 0} 票
                </p>
              </div>
            </div>
          </div>
        ) : sortedVotes.length > 0 && sortedVotes[0].count === sortedVotes[1]?.count ? (
          <div className="mb-6 bg-yellow-900/30 border-2 border-yellow-600 rounded-lg p-4">
            <div className="flex flex-col items-center gap-2">
              <div className="text-4xl">⚖️</div>
              <div className="text-center">
                <p className="text-yellow-400 font-bold text-lg">
                  平票，需要PK发言
                </p>
                <p className="text-gray-400 text-sm mt-1">
                  {sortedVotes.filter(v => v.count === sortedVotes[0].count).map(v => v.player.seatNumber + '号').join('、')} 
                  各得 {sortedVotes[0].count} 票
                </p>
                <p className="text-gray-500 text-xs mt-2">
                  （PK环节暂未实现，本轮无人出局）
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="mb-6 bg-gray-900/30 border-2 border-gray-600 rounded-lg p-4 text-center">
            <p className="text-gray-400 font-bold text-lg">
              ✨ 无人获得投票
            </p>
          </div>
        )}

        {/* 投票详情 */}
        <div className="space-y-3">
          <h3 className="text-white font-semibold mb-3">投票详情：</h3>
          
          {sortedVotes.map(({ player, count, voters }) => (
            <div
              key={player.id}
              className={cn(
                'bg-dark-700 rounded-lg p-3 border-2 transition-all',
                player.id === eliminatedId 
                  ? 'border-red-500 bg-red-900/20' 
                  : 'border-dark-600'
              )}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-white font-bold">{player.seatNumber}号玩家</span>
                  {player.id === eliminatedId && (
                    <span className="text-red-400 text-xs bg-red-900/50 px-2 py-1 rounded">
                      出局
                    </span>
                  )}
                </div>
                <span className="text-primary-400 font-bold text-lg">
                  {count} 票
                </span>
              </div>
              
              <div className="flex flex-wrap gap-2">
                {voters.map(voter => (
                  <div
                    key={voter.id}
                    className="bg-dark-600 px-2 py-1 rounded text-xs text-gray-300"
                  >
                    {voter.seatNumber}号
                    {voter.isSheriff && (
                      <span className="text-yellow-400 ml-1">👑(1.5票)</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
          
          {sortedVotes.length === 0 && (
            <div className="text-center text-gray-500 py-4">
              无人获得投票
            </div>
          )}
        </div>

        {/* 关闭按钮 */}
        <div className="mt-6">
          <button
            onClick={onClose}
            className="w-full bg-primary-600 hover:bg-primary-700 text-white py-3 rounded-lg transition-colors font-semibold"
          >
            确定
          </button>
        </div>
      </div>
    </div>
  )
}

