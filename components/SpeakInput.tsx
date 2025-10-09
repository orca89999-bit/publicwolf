// 发言输入组件
'use client'

import { useState } from 'react'
import { Button } from './Button'
import { cn } from '@/lib/utils'

interface SpeakInputProps {
  onSpeak: (message: string) => void
  disabled?: boolean
  maxLength?: number
  placeholder?: string
  className?: string
}

export function SpeakInput({
  onSpeak,
  disabled = false,
  maxLength = 500,
  placeholder = '输入你的发言...',
  className,
}: SpeakInputProps) {
  const [message, setMessage] = useState('')

  const handleSubmit = () => {
    if (message.trim()) {
      onSpeak(message.trim())
      setMessage('')
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <div className={cn('bg-dark-800/50 rounded-lg p-4', className)}>
      <div className="mb-2 flex items-center justify-between">
        <label className="text-white font-semibold">你的发言</label>
        <span className="text-gray-400 text-sm">
          {message.length}/{maxLength}
        </span>
      </div>

      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value.slice(0, maxLength))}
        onKeyPress={handleKeyPress}
        disabled={disabled}
        placeholder={placeholder}
        className="w-full bg-dark-700 text-white rounded-lg px-4 py-3 resize-none focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:opacity-50"
        rows={3}
      />

      <div className="mt-3 flex justify-end">
        <Button
          onClick={handleSubmit}
          disabled={disabled || !message.trim()}
          variant="primary"
        >
          发送
        </Button>
      </div>
    </div>
  )
}


