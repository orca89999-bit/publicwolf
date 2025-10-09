// 玩家卡片组件
import { Avatar } from './Avatar'
import { cn } from '@/lib/utils'
import type { Player } from '@/types/player'

interface PlayerCardProps {
  player: Player
  isCurrentSpeaker?: boolean
  onClick?: () => void
  className?: string
}

export function PlayerCard({
  player,
  isCurrentSpeaker = false,
  onClick,
  className,
}: PlayerCardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        'flex flex-col items-center gap-2 p-3 rounded-lg transition-all',
        isCurrentSpeaker && 'ring-2 ring-primary-500 bg-primary-500/10',
        onClick && 'cursor-pointer hover:bg-dark-700',
        className
      )}
    >
      <Avatar
        name={player.name}
        seed={player.seatNumber}
        src={player.avatar}
        isAlive={player.isAlive}
        isSheriff={player.isSheriff}
        size="md"
      />
      
      <div className="text-center">
        <div className="text-white font-medium">{player.seatNumber}号</div>
        <div className="text-gray-400 text-sm">{player.name}</div>
      </div>
    </div>
  )
}

