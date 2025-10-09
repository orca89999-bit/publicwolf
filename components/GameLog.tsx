// 游戏日志组件
'use client'

import { useRef, useEffect } from 'react'
import { SpeechBubble } from './SpeechBubble'
import { cn } from '@/lib/utils'

interface LogEntry {
  id: string
  type: 'speak' | 'system'
  playerId?: string
  playerName?: string
  seatNumber?: number
  message: string
  timestamp: number
  isUser?: boolean
}

interface GameLogProps {
  logs: LogEntry[]
  className?: string
}

export function GameLog({ logs, className }: GameLogProps) {
  const scrollRef = useRef<HTMLDivElement>(null)

  // 自动滚动到底部
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [logs])

  return (
    <div
      ref={scrollRef}
      className={cn(
        'bg-dark-800/50 rounded-lg p-4 overflow-y-auto',
        'scrollbar-thin scrollbar-thumb-dark-600 scrollbar-track-dark-800',
        className
      )}
    >
      {logs.length === 0 ? (
        <div className="text-center text-gray-500 py-8">
          <p>暂无发言记录</p>
        </div>
      ) : (
        <div className="space-y-2">
          {logs.map((log) => {
            if (log.type === 'system') {
              return (
                <div key={log.id} className="text-center py-2">
                  <span className="text-yellow-400 text-sm bg-dark-700/50 px-4 py-1 rounded-full">
                    {log.message}
                  </span>
                </div>
              )
            }

            return (
              <SpeechBubble
                key={log.id}
                message={log.message}
                playerName={log.playerName || '未知'}
                seatNumber={log.seatNumber || 0}
                timestamp={log.timestamp}
                isUser={log.isUser}
              />
            )
          })}
        </div>
      )}
    </div>
  )
}


