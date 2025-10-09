// 警长竞选面板组件
'use client'

import { useState } from 'react'
import { Button } from './Button'
import { PlayerCard } from './PlayerCard'
import type { Player } from '@/types/player'
import { cn } from '@/lib/utils'

interface SheriffPanelProps {
  players: Player[]
  candidates: string[]
  userPlayer: Player
  onRun: () => void
  onPass: () => void
  onVote: (candidateId: string) => void
  hasVoted: boolean
  isCandidate: boolean
  className?: string
}

export function SheriffPanel({
  players,
  candidates,
  userPlayer: _userPlayer,
  onRun,
  onPass,
  onVote,
  hasVoted,
  isCandidate,
  className,
}: SheriffPanelProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const candidatePlayers = players.filter((p) => candidates.includes(p.id))

  return (
    <div className={cn('bg-dark-800/50 rounded-lg p-6', className)}>
      <h3 className="text-white text-xl font-bold mb-4">🏆 警长竞选</h3>

      {/* 如果还没决定是否参选 */}
      {!isCandidate && !hasVoted && candidates.length === 0 && (
        <div className="space-y-4">
          <p className="text-gray-300">是否参与警长竞选？</p>
          <div className="flex gap-3">
            <Button onClick={onRun} variant="primary" className="flex-1">
              参与竞选
            </Button>
            <Button onClick={onPass} variant="secondary" className="flex-1">
              放弃竞选
            </Button>
          </div>
        </div>
      )}

      {/* 已参选 */}
      {isCandidate && (
        <div className="text-center">
          <div className="text-green-400 text-lg font-semibold mb-2">
            ✓ 你已参与竞选
          </div>
          <p className="text-gray-400 text-sm">等待其他玩家决定...</p>
          <Button onClick={onPass} variant="ghost" size="sm" className="mt-3">
            退出竞选
          </Button>
        </div>
      )}

      {/* 候选人列表 */}
      {candidates.length > 0 && !isCandidate && (
        <div>
          <p className="text-gray-300 mb-4">候选人：</p>
          <div className="grid grid-cols-4 gap-3 mb-4">
            {candidatePlayers.map((player) => (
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

          {!hasVoted ? (
            <Button
              onClick={() => selectedId && onVote(selectedId)}
              disabled={!selectedId}
              variant="primary"
              size="lg"
              className="w-full"
            >
              投票给TA
            </Button>
          ) : (
            <div className="text-center text-green-400 font-semibold">
              ✓ 你已投票
            </div>
          )}
        </div>
      )}
    </div>
  )
}

