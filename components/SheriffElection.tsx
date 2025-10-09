// 警长竞选组件
'use client'

import { useState } from 'react'
import { Button } from './Button'
import { PlayerCard } from './PlayerCard'
import type { Player } from '@/types/player'
import { cn } from '@/lib/utils'

interface SheriffElectionProps {
  players: Player[]
  userPlayer: Player
  onJoinElection: () => void
  onQuitElection: () => void
  onVoteForSheriff: (candidateId: string) => void
  hasJoinedElection: boolean
  hasVoted: boolean
  candidates: string[]
  className?: string
}

export function SheriffElection({
  players,
  userPlayer,
  onJoinElection,
  onQuitElection,
  onVoteForSheriff,
  hasJoinedElection,
  hasVoted,
  candidates,
  className
}: SheriffElectionProps) {
  const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null)
  
  const candidatePlayers = players.filter(p => candidates.includes(p.id))
  const isCandidate = candidates.includes(userPlayer.id)

  // 如果已经投票了
  if (hasVoted) {
    return (
      <div className={cn('bg-dark-800/50 rounded-lg p-6 text-center', className)}>
        <div className="text-green-400 text-lg font-semibold mb-2">✓ 你已投票</div>
        <p className="text-gray-400 text-sm">等待其他玩家投票...</p>
      </div>
    )
  }
  
  // 如果是候选人，不能投票
  if (isCandidate) {
    return (
      <div className={cn('bg-dark-800/50 rounded-lg p-6', className)}>
        <div className="text-center mb-4">
          <div className="text-4xl mb-3">👑</div>
          <h3 className="text-white font-bold text-xl mb-2">你正在竞选警长</h3>
          <p className="text-gray-400 text-sm">等待其他玩家投票...</p>
        </div>
        
        <button
          onClick={onQuitElection}
          className="w-full bg-red-700 hover:bg-red-600 text-white py-2 rounded-lg transition-colors text-sm mt-4"
        >
          退出竞选
        </button>
      </div>
    )
  }
  
  // 竞选界面（无论是否有候选人都显示，让用户可以加入）
  if (!hasJoinedElection && !hasVoted) {
    return (
      <div className={cn('bg-dark-800/50 rounded-lg p-6', className)}>
        <div className="text-center mb-4">
          <div className="text-4xl mb-3">👑</div>
          <h3 className="text-white font-bold text-xl mb-3">警长竞选</h3>
          <p className="text-gray-400 text-sm mb-2">
            是否参与警长竞选？
          </p>
          {candidates.length > 0 && (
            <p className="text-gray-500 text-xs">
              当前已有 {candidates.length} 位玩家参与竞选
            </p>
          )}
        </div>
        
        <div className="space-y-3">
          <Button
            onClick={onJoinElection}
            variant="primary"
            size="lg"
            className="w-full"
          >
            参与竞选
          </Button>
          <button
            onClick={() => {
              console.log('👑 用户选择放弃竞选')
            }}
            className="w-full bg-dark-700 hover:bg-dark-600 text-gray-300 py-2 rounded-lg transition-colors text-sm"
          >
            放弃竞选
          </button>
        </div>
      </div>
    )
  }

  // 投票选择警长
  return (
    <div className={cn('bg-dark-800/50 rounded-lg p-6', className)}>
      <h3 className="text-white text-xl font-bold mb-4">
        👑 投票选择警长
      </h3>
      
      <p className="text-gray-400 text-sm mb-4">
        当前有 {candidatePlayers.length} 位玩家参与竞选
      </p>

      <div className="grid grid-cols-4 gap-4 mb-6">
        {candidatePlayers.map((player) => (
          <div
            key={player.id}
            onClick={() => setSelectedCandidateId(player.id)}
            className={cn(
              'cursor-pointer transition-all',
              selectedCandidateId === player.id && 'ring-2 ring-yellow-500'
            )}
          >
            <PlayerCard player={player} />
          </div>
        ))}
      </div>

      <Button
        onClick={() => {
          if (selectedCandidateId) {
            onVoteForSheriff(selectedCandidateId)
          }
        }}
        disabled={!selectedCandidateId}
        variant="primary"
        size="lg"
        className="w-full"
      >
        {selectedCandidateId ? '确认投票' : '请选择候选人'}
      </Button>
    </div>
  )
}

