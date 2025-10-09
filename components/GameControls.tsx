// 游戏控制面板组件（暂停、重新开始等）
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from './Button'

interface GameControlsProps {
  matchId: string
  isPaused: boolean
  onPause: () => void
  onResume: () => void
}

export function GameControls({ matchId, isPaused, onPause, onResume }: GameControlsProps) {
  const router = useRouter()
  const [showConfirm, setShowConfirm] = useState(false)

  const handleRestart = () => {
    setShowConfirm(true)
  }

  const confirmRestart = () => {
    // 重新开始游戏（不保存到历史）
    router.push('/game')
  }

  return (
    <>
      <div className="flex items-center gap-2">
        {/* 暂停/继续按钮 */}
        <button
          onClick={isPaused ? onResume : onPause}
          className="p-2 bg-dark-700 hover:bg-dark-600 text-white rounded-lg transition-colors"
          title={isPaused ? '继续游戏' : '暂停游戏'}
        >
          {isPaused ? (
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M5.75 3a.75.75 0 00-.75.75v12.5c0 .414.336.75.75.75h1.5a.75.75 0 00.75-.75V3.75A.75.75 0 007.25 3h-1.5zM12.75 3a.75.75 0 00-.75.75v12.5c0 .414.336.75.75.75h1.5a.75.75 0 00.75-.75V3.75a.75.75 0 00-.75-.75h-1.5z" />
            </svg>
          )}
        </button>

        {/* 重新开始按钮 */}
        <button
          onClick={handleRestart}
          className="p-2 bg-dark-700 hover:bg-dark-600 text-white rounded-lg transition-colors"
          title="重新开始"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>

        {/* 退出到首页 */}
        <button
          onClick={() => router.push('/')}
          className="p-2 bg-dark-700 hover:bg-dark-600 text-white rounded-lg transition-colors"
          title="退出到首页"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
        </button>
      </div>

      {/* 确认重新开始弹窗 */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="bg-dark-800 rounded-lg shadow-2xl p-6 w-full max-w-sm border border-dark-600">
            <h3 className="text-xl font-bold text-white mb-4">确认重新开始？</h3>
            <p className="text-gray-400 mb-6">
              当前游戏将不会保存到历史对局。你确定要重新开始吗？
            </p>
            <div className="flex gap-3">
              <Button
                onClick={() => setShowConfirm(false)}
                variant="ghost"
                className="flex-1"
              >
                取消
              </Button>
              <Button
                onClick={confirmRestart}
                variant="primary"
                className="flex-1"
              >
                确认
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* 暂停遮罩 */}
      {isPaused && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-dark-800 rounded-lg shadow-2xl p-8 border border-dark-600">
            <div className="text-center">
              <div className="text-6xl mb-4">⏸️</div>
              <h2 className="text-2xl font-bold text-white mb-4">游戏已暂停</h2>
              <Button onClick={onResume} variant="primary" size="lg">
                继续游戏
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}


