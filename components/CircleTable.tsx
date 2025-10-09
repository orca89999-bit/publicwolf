// 圆桌布局组件
'use client'

import { PlayerCard } from './PlayerCard'
import type { Player } from '@/types/player'
import { cn } from '@/lib/utils'

interface CircleTableProps {
  players: Player[]
  currentSpeakerId?: string
  onPlayerClick?: (player: Player) => void
  className?: string
}

export function CircleTable({
  players,
  currentSpeakerId,
  onPlayerClick,
  className,
}: CircleTableProps) {
  const playerCount = players.length

  return (
    <div className={cn('relative w-full h-full min-h-[600px]', className)}>
      {/* 中央桌子 */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
        <div className="w-48 h-48 rounded-full bg-gradient-to-br from-dark-700 to-dark-800 border-4 border-dark-600 flex items-center justify-center shadow-2xl">
          <span className="text-gray-400 text-lg font-semibold">狼人杀</span>
        </div>
      </div>

      {/* 玩家围绕圆桌排列 */}
      {players.map((player, index) => {
        const angle = (index / playerCount) * 360 - 90 // -90度使第一个玩家在顶部
        const radius = 250 // 圆的半径
        
        const x = Math.cos((angle * Math.PI) / 180) * radius
        const y = Math.sin((angle * Math.PI) / 180) * radius

        return (
          <div
            key={player.id}
            className="absolute top-1/2 left-1/2"
            style={{
              transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`,
            }}
          >
            <PlayerCard
              player={player}
              isCurrentSpeaker={player.id === currentSpeakerId}
              onClick={onPlayerClick ? () => onPlayerClick(player) : undefined}
            />
          </div>
        )
      })}
    </div>
  )
}


