// 游戏状态管理Hook
'use client'

import { useState, useEffect, useCallback } from 'react'
import type { GameState } from '@/types/game'

export function useGameState(matchId: string) {
  const [state, setState] = useState<GameState | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchGameState = useCallback(async () => {
    if (!matchId) return
    
    try {
      const response = await fetch(`/api/game/${matchId}`)
      const data = await response.json()

      if (data.success) {
        setState(data.data)
        setError(null)
      } else {
        const errorMsg = data.error?.message || '获取游戏状态失败'
        setError(errorMsg)
        console.error('游戏状态错误:', errorMsg)
      }
    } catch (err) {
      setError('网络错误')
      console.error('获取游戏状态异常:', err)
    } finally {
      setIsLoading(false)
    }
  }, [matchId])

  useEffect(() => {
    if (!matchId) {
      console.warn('useGameState: matchId为空')
      return
    }

    // 初始加载
    fetchGameState()

    // 每1秒轮询一次（更快的刷新）
    const interval = setInterval(fetchGameState, 1000)

    return () => clearInterval(interval)
  }, [matchId, fetchGameState])

  return { state, isLoading, error, setState }
}

