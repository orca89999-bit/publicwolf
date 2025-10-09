// 发言气泡组件
import { cn } from '@/lib/utils'

interface SpeechBubbleProps {
  message: string
  playerName: string
  seatNumber: number
  timestamp?: number
  isUser?: boolean
  className?: string
}

export function SpeechBubble({
  message,
  playerName,
  seatNumber,
  timestamp,
  isUser = false,
  className,
}: SpeechBubbleProps) {
  return (
    <div
      className={cn(
        'flex gap-3 mb-4 animate-slide-up',
        isUser ? 'flex-row-reverse' : 'flex-row',
        className
      )}
    >
      {/* 头像和座位号 */}
      <div className="flex-shrink-0 text-center">
        <div
          className={cn(
            'w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm',
            isUser ? 'bg-primary-600 text-white' : 'bg-dark-600 text-gray-300'
          )}
        >
          {seatNumber}
        </div>
        <div className="text-xs text-gray-500 mt-1">{playerName}</div>
      </div>

      {/* 消息气泡 */}
      <div
        className={cn(
          'flex-1 max-w-md p-3 rounded-lg',
          isUser
            ? 'bg-primary-600 text-white rounded-tr-none'
            : 'bg-dark-700 text-gray-100 rounded-tl-none'
        )}
      >
        <p className="text-sm leading-relaxed">{message}</p>
        {timestamp && (
          <div className="text-xs opacity-70 mt-1">
            {new Date(timestamp).toLocaleTimeString('zh-CN')}
          </div>
        )}
      </div>
    </div>
  )
}


