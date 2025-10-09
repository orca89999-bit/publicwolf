// 游戏结束弹窗组件
'use client'

import { Button } from './Button'
import { PlayerCard } from './PlayerCard'
import type { Player } from '@/types/player'
import { cn } from '@/lib/utils'

interface GameEndModalProps {
  winner: 'werewolf' | 'villager'
  survivors: Player[]
  allPlayers: Player[]
  duration: number
  onClose: () => void
  onViewHistory: () => void
  onPlayAgain: () => void
}

export function GameEndModal({
  winner,
  survivors,
  allPlayers,
  duration,
  onClose,
  onViewHistory,
  onPlayAgain,
}: GameEndModalProps) {
  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${minutes}分${secs}秒`
  }

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 animate-fade-in">
      <div className="bg-dark-800 rounded-lg p-8 max-w-4xl w-full mx-4 animate-slide-up">
        {/* 标题 */}
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">
            {winner === 'werewolf' ? '🐺' : '👥'}
          </div>
          <h2 className="text-4xl font-bold text-white mb-2">
            {winner === 'werewolf' ? '狼人阵营获胜！' : '好人阵营获胜！'}
          </h2>
          <p className="text-gray-400">游戏时长: {formatDuration(duration)}</p>
        </div>

        {/* 存活玩家 */}
        <div className="mb-8">
          <h3 className="text-white font-semibold mb-4">存活玩家</h3>
          <div className="grid grid-cols-6 gap-4">
            {survivors.map((player) => (
              <PlayerCard key={player.id} player={player} />
            ))}
          </div>
        </div>

        {/* 所有玩家身份 */}
        <div className="mb-8">
          <h3 className="text-white font-semibold mb-4">全部玩家身份</h3>
          <div className="grid grid-cols-3 gap-3">
            {allPlayers.map((player) => (
              <div
                key={player.id}
                className={cn(
                  'bg-dark-700/50 rounded-lg p-3 flex items-center gap-3',
                  !player.isAlive && 'opacity-60'
                )}
              >
                <div className="w-10 h-10 rounded-full bg-primary-600 flex items-center justify-center text-white font-bold">
                  {player.seatNumber}
                </div>
                <div className="flex-1">
                  <div className="text-white text-sm">{player.name}</div>
                  <div className="text-gray-400 text-xs">{player.role}</div>
                </div>
                {!player.isAlive && <span className="text-xs">💀</span>}
              </div>
            ))}
          </div>
        </div>

        {/* 操作按钮 */}
        <div className="flex gap-4">
          <Button onClick={onPlayAgain} variant="primary" size="lg" className="flex-1">
            再来一局
          </Button>
          <Button onClick={onViewHistory} variant="secondary" size="lg" className="flex-1">
            查看详情
          </Button>
          <Button onClick={onClose} variant="ghost" size="lg">
            关闭
          </Button>
        </div>
      </div>
    </div>
  )
}


