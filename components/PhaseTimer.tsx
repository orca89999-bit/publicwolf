// 阶段计时器显示组件
'use client'

interface PhaseTimerProps {
  timeLeft: number
  progress: number
  className?: string
}

export function PhaseTimer({ timeLeft, progress, className = '' }: PhaseTimerProps) {
  const minutes = Math.floor(timeLeft / 60)
  const seconds = timeLeft % 60

  // 根据剩余时间改变颜色
  const getColor = () => {
    if (timeLeft <= 10) return 'text-red-400'
    if (timeLeft <= 30) return 'text-yellow-400'
    return 'text-green-400'
  }

  return (
    <div className={`flex flex-col items-center ${className}`}>
      <div className={`text-3xl font-bold ${getColor()}`}>
        {minutes}:{seconds.toString().padStart(2, '0')}
      </div>
      
      {/* 进度条 */}
      <div className="w-full h-2 bg-dark-600 rounded-full mt-2 overflow-hidden">
        <div
          className="h-full transition-all duration-1000 ease-linear bg-gradient-to-r from-primary-500 to-primary-600"
          style={{ width: `${progress}%` }}
        />
      </div>
      
      {timeLeft <= 10 && (
        <div className="text-sm text-red-400 mt-1 animate-pulse">
          即将结束...
        </div>
      )}
    </div>
  )
}


