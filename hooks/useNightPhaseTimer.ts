// 夜间子阶段计时器Hook
'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { getNightPhaseTimeout } from '@/game-engine/night-sequencer'
import type { NightPhase } from '@/types/game'

interface UseNightPhaseTimerOptions {
  matchId: string
  nightPhase: NightPhase | null
  isPaused: boolean
  onTimeout: () => void
}

export function useNightPhaseTimer({ 
  matchId, 
  nightPhase,
  isPaused, 
  onTimeout 
}: UseNightPhaseTimerOptions) {
  const [timeLeft, setTimeLeft] = useState(0)
  const [isActive, setIsActive] = useState(false)
  const lastNightPhaseRef = useRef<NightPhase | null>(null)
  const hasTriggeredRef = useRef(false)

  // 重置计时器 - 只在夜间子阶段真正改变时
  useEffect(() => {
    // 如果阶段没有真正改变，不重置
    if (lastNightPhaseRef.current === nightPhase) {
      return
    }
    
    console.log(`🔄 [NightPhaseTimer] nightPhase changed: ${lastNightPhaseRef.current} → ${nightPhase}`)
    
    // 记录新阶段
    lastNightPhaseRef.current = nightPhase
    hasTriggeredRef.current = false // 重置触发标记
    
    if (!nightPhase || nightPhase === 'done') {
      setIsActive(false)
      console.log(`⏸️ [NightPhaseTimer] 停止计时器 (nightPhase: ${nightPhase})`)
      return
    }
    
    const timeout = getNightPhaseTimeout(nightPhase)
    setTimeLeft(timeout)
    setIsActive(true)
    console.log(`🌙 [NightPhaseTimer] 夜间子阶段计时器重置: ${nightPhase}, ${timeout}秒`)
  }, [nightPhase, matchId])

  // 倒计时
  useEffect(() => {
    if (!isActive || isPaused) {
      return
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        const newTime = prev - 1
        
        // 只在关键时刻打印日志
        if (newTime <= 10 || newTime % 10 === 0) {
          console.log(`⏱️ [NightPhaseTimer] 夜间${nightPhase}阶段倒计时: ${newTime}秒`)
        }
        
        if (newTime <= 0) {
          // 检查是否已经触发过
          if (!hasTriggeredRef.current) {
            hasTriggeredRef.current = true
            setIsActive(false)
            console.log('⏰ [NightPhaseTimer] 夜间子阶段超时，准备推进')
            
            setTimeout(() => {
              console.log('⏰ [NightPhaseTimer] 触发夜间阶段推进')
              onTimeout()
            }, 100)
          }
          return 0
        }
        return newTime
      })
    }, 1000)

    return () => {
      clearInterval(timer)
    }
  }, [isActive, isPaused, onTimeout, nightPhase])

  const totalTime = nightPhase ? getNightPhaseTimeout(nightPhase) : 30

  return {
    timeLeft,
    progress: (timeLeft / totalTime) * 100,
    isExpired: timeLeft === 0,
  }
}

