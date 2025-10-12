// 阶段指示器组件
import { cn } from '@/lib/utils'
import type { Phase } from '@/types/game'

interface PhaseIndicatorProps {
  phase: Phase
  dayNumber: number
  remainingTime?: number
  className?: string
}

export function PhaseIndicator({
  phase,
  dayNumber,
  remainingTime,
  className,
}: PhaseIndicatorProps) {
  const phaseConfig: Record<Phase, {
    label: string;
    icon: string;
    color: string;
    textColor: string;
  }> = {
    night: {
      label: '夜晚',
      icon: '🌙',
      color: 'from-blue-900 to-purple-900',
      textColor: 'text-blue-300',
    },
    day: {
      label: '白天',
      icon: '☀️',
      color: 'from-yellow-600 to-orange-600',
      textColor: 'text-yellow-200',
    },
    sheriff_election: {
      label: '警长竞选',
      icon: '👑',
      color: 'from-yellow-700 to-yellow-600',
      textColor: 'text-yellow-200',
    },
    sheriff_speech: {
      label: '竞选发言',
      icon: '👑',
      color: 'from-yellow-700 to-yellow-600',
      textColor: 'text-yellow-200',
    },
    sheriff_vote: {
      label: '警长投票',
      icon: '👑',
      color: 'from-yellow-700 to-yellow-600',
      textColor: 'text-yellow-200',
    },
    speak: {
      label: '发言阶段',
      icon: '💬',
      color: 'from-green-700 to-teal-700',
      textColor: 'text-green-200',
    },
    vote: {
      label: '投票阶段',
      icon: '🗳️',
      color: 'from-red-700 to-pink-700',
      textColor: 'text-red-200',
    },
    last_words: {
      label: '遗言阶段',
      icon: '💬',
      color: 'from-gray-700 to-gray-600',
      textColor: 'text-gray-200',
    },
  }

  const config = phaseConfig[phase] || phaseConfig.day

  return (
    <div className={cn('relative overflow-hidden', className)}>
      {/* 背景渐变 */}
      <div className={cn('bg-gradient-to-r p-6 rounded-lg', config.color)}>
        <div className="flex items-center justify-between">
          {/* 阶段信息 */}
          <div className="flex items-center gap-4">
            <span className="text-4xl">{config.icon}</span>
            <div>
              <h2 className={cn('text-2xl font-bold', config.textColor)}>
                第{dayNumber}天 - {config.label}
              </h2>
              {remainingTime !== undefined && (
                <p className="text-white/80 text-sm mt-1">
                  剩余时间: {Math.floor(remainingTime / 60)}:{(remainingTime % 60).toString().padStart(2, '0')}
                </p>
              )}
            </div>
          </div>

          {/* 倒计时进度条 */}
          {remainingTime !== undefined && (
            <div className="w-24 h-24 relative">
              <svg className="transform -rotate-90 w-24 h-24">
                <circle
                  cx="48"
                  cy="48"
                  r="44"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="transparent"
                  className="text-white/20"
                />
                <circle
                  cx="48"
                  cy="48"
                  r="44"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="transparent"
                  strokeDasharray={`${2 * Math.PI * 44}`}
                  strokeDashoffset={`${2 * Math.PI * 44 * (1 - remainingTime / 120)}`}
                  className="text-white transition-all duration-1000"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-white text-xl font-bold">{remainingTime}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

