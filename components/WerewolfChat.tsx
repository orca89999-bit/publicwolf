// 狼人夜间交流组件
'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'

interface ChatMessage {
  id: string
  playerId: string
  seatNumber: number
  message: string
  timestamp: number
}

interface WerewolfChatProps {
  userSeatNumber: number
  messages: ChatMessage[]
  onSendMessage: (message: string) => void
  className?: string
}

export function WerewolfChat({ 
  userSeatNumber, 
  messages, 
  onSendMessage,
  className 
}: WerewolfChatProps) {
  const [input, setInput] = useState('')

  const handleSend = () => {
    if (!input.trim()) return
    
    onSendMessage(input.trim())
    setInput('')
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className={cn('bg-red-900/10 border border-red-700/50 rounded-lg p-3', className)}>
      <h4 className="text-red-400 font-semibold mb-2 text-sm">
        💬 狼人密聊（仅队友可见）
      </h4>
      
      {/* 消息列表 */}
      <div className="bg-dark-800/50 rounded p-2 h-24 overflow-y-auto mb-2 space-y-1">
        {messages.length === 0 ? (
          <p className="text-gray-500 text-xs text-center py-2">
            暂无消息，开始讨论今晚的击杀目标吧
          </p>
        ) : (
          messages.map(msg => (
            <div 
              key={msg.id}
              className={cn(
                'text-xs py-1 px-2 rounded',
                msg.seatNumber === userSeatNumber 
                  ? 'bg-primary-600/20 text-white' 
                  : 'bg-dark-700 text-gray-300'
              )}
            >
              <span className="font-semibold text-red-400">
                {msg.seatNumber}号:
              </span>{' '}
              <span>{msg.message}</span>
            </div>
          ))
        )}
      </div>
      
      {/* 输入框 */}
      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="和队友交流..."
          maxLength={100}
          className="flex-1 bg-dark-700 text-white text-sm rounded px-2 py-1 border border-dark-600 focus:border-red-500 focus:outline-none"
        />
        <button
          onClick={handleSend}
          disabled={!input.trim()}
          className="bg-red-600 hover:bg-red-700 disabled:bg-dark-600 disabled:text-gray-500 text-white px-3 py-1 rounded text-sm transition-colors"
        >
          发送
        </button>
      </div>
    </div>
  )
}


