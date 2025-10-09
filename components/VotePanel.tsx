// 投票面板组件
'use client'

import { useState } from 'react'
import { PlayerCard } from './PlayerCard'
import { Button } from './Button'
import type { Player } from '@/types/player'
import { cn } from '@/lib/utils'

interface VotePanelProps {
  players: Player[]
  currentUserId: string
  hasVoted: boolean
  onVote: (targetId: string) => void
  className?: string
}

export function VotePanel({
  players,
  currentUserId,
  hasVoted,
  onVote,
  className,
}: VotePanelProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const alivePlayers = players.filter((p) => p.isAlive && p.id !== currentUserId)

  const handleConfirmVote = () => {
    if (selectedId) {
      onVote(selectedId)
    }
  }

  if (hasVoted) {
    return (
      <div className={cn('bg-dark-800/50 rounded-lg p-6 text-center', className)}>
        <div className="text-green-400 text-lg font-semibold">✓ 你已投票</div>
        <p className="text-gray-400 text-sm mt-2">等待其他玩家投票...</p>
      </div>
    )
  }

  return (
    <div className={cn('bg-dark-800/50 rounded-lg p-6', className)}>
      <h3 className="text-white text-xl font-bold mb-4">请选择要投票出局的玩家</h3>
      
      <div className="grid grid-cols-4 gap-4 mb-6">
        {alivePlayers.map((player) => (
          <div
            key={player.id}
            onClick={() => setSelectedId(player.id)}
            className={cn(
              'cursor-pointer transition-all',
              selectedId === player.id && 'ring-2 ring-primary-500'
            )}
          >
            <PlayerCard player={player} />
          </div>
        ))}
      </div>

      <Button
        onClick={handleConfirmVote}
        disabled={!selectedId}
        variant="primary"
        size="lg"
        className="w-full"
      >
        {selectedId ? '确认投票' : '请选择玩家'}
      </Button>
    </div>
  )
}


