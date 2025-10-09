// 阶段计时器Hook
'use client'

import { useEffect, useState, useCallback } from 'react'

interface UsePhaseTimerOptions {
  matchId: string
  phase: string
  isPaused: boolean
  currentSpeaker?: string | null // 当前发言者ID
  onTimeout: () => void
  onSpeakerTimeout?: () => void // 单个发言者超时回调
}

export function usePhaseTimer({ 
  matchId, 
  phase, 
  isPaused, 
  currentSpeaker,
  onTimeout,
  onSpeakerTimeout 
}: UsePhaseTimerOptions) {
  const [timeLeft, setTimeLeft] = useState(0)
  const [isActive, setIsActive] = useState(false)

  // 获取阶段超时时间
  const getPhaseTimeout = useCallback((phase: string): number => {
    const timeouts: Record<string, number> = {
      night: 40,        // 夜晚40秒（30秒第一阶段 + 10秒女巫阶段）
      day: 10,          // 白天公告10秒
      sheriff_election: 15, // 警长竞选报名15秒（延长给AI更多时间）
      sheriff_speech: 90,   // 候选人竞选发言90秒（每人）
      sheriff_vote: 20,     // 警长投票20秒
      speak: 90,        // 单个玩家发言90秒
      vote: 30,         // 投票30秒
    }
    return timeouts[phase] || 30
  }, [])

  // 重置计时器 - 阶段切换时或当前发言者变化时
  useEffect(() => {
    const timeout = getPhaseTimeout(phase)
    setTimeLeft(timeout)
    setIsActive(true)
    console.log(`⏱️ [Timer] 计时器重置: ${phase}阶段, ${timeout}秒, 发言者: ${currentSpeaker}`)
  }, [phase, matchId, currentSpeaker, getPhaseTimeout])

  // 倒计时
  useEffect(() => {
    if (!isActive || isPaused) {
      return
    }

    if (timeLeft <= 0) {
      setIsActive(false)
      // 发言阶段超时，跳过当前发言者
      if (phase === 'speak' && onSpeakerTimeout) {
        console.log('⏰ [Timer] 发言者超时，跳过到下一位')
        onSpeakerTimeout()
      } else {
        console.log('⏰ [Timer] 阶段超时，触发阶段推进')
        onTimeout()
      }
      return
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        const newTime = prev - 1
        
        // 只在关键时刻打印日志
        if (newTime <= 10 || newTime % 10 === 0) {
          console.log(`⏱️ [Timer] ${phase}阶段倒计时: ${newTime}秒`)
        }
        
        if (newTime <= 0) {
          setIsActive(false)
          setTimeout(() => {
            // 发言阶段超时，跳过当前发言者
            if (phase === 'speak' && onSpeakerTimeout) {
              console.log('⏰ [Timer] 发言者超时，跳过到下一位')
              onSpeakerTimeout()
            } else {
              console.log('⏰ [Timer] 阶段超时，触发阶段推进')
              onTimeout()
            }
          }, 100)
          return 0
        }
        return newTime
      })
    }, 1000)

    return () => {
      clearInterval(timer)
    }
  }, [isActive, isPaused, timeLeft, onTimeout, onSpeakerTimeout, phase])

  return {
    timeLeft,
    progress: (timeLeft / getPhaseTimeout(phase)) * 100,
    isExpired: timeLeft === 0,
  }
}

