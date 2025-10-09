// 游戏设置面板组件
'use client'

import { useState, useEffect } from 'react'
import { Button } from './Button'

interface GameSettingsProps {
  isOpen: boolean
  onClose: () => void
}

interface Settings {
  speechSpeed: number // 0.5 - 2.0
  soundEnabled: boolean
  musicEnabled: boolean
  volume: number // 0 - 100
}

export function GameSettings({ isOpen, onClose }: GameSettingsProps) {
  const [settings, setSettings] = useState<Settings>(() => {
    // 从localStorage读取设置
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('game-settings')
      if (saved) {
        return JSON.parse(saved)
      }
    }
    return {
      speechSpeed: 1.0,
      soundEnabled: true,
      musicEnabled: true,
      volume: 70
    }
  })

  // 保存设置到localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('game-settings', JSON.stringify(settings))
    }
  }, [settings])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="bg-dark-800 rounded-lg shadow-2xl p-6 w-full max-w-md border border-dark-600">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">游戏设置</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors text-2xl"
          >
            ×
          </button>
        </div>

        <div className="space-y-6">
          {/* 语速调节 */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-white font-semibold">语速</label>
              <span className="text-gray-400 text-sm">{settings.speechSpeed.toFixed(1)}x</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="2.0"
              step="0.1"
              value={settings.speechSpeed}
              onChange={(e) => setSettings({ ...settings, speechSpeed: parseFloat(e.target.value) })}
              className="w-full h-2 bg-dark-600 rounded-lg appearance-none cursor-pointer accent-primary-500"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>慢速 (0.5x)</span>
              <span>正常 (1.0x)</span>
              <span>快速 (2.0x)</span>
            </div>
          </div>

          {/* 音量控制 */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-white font-semibold">音量</label>
              <span className="text-gray-400 text-sm">{settings.volume}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={settings.volume}
              onChange={(e) => setSettings({ ...settings, volume: parseInt(e.target.value) })}
              className="w-full h-2 bg-dark-600 rounded-lg appearance-none cursor-pointer accent-primary-500"
            />
          </div>

          {/* 声音开关 */}
          <div className="flex items-center justify-between py-3 border-t border-dark-600">
            <label className="text-white font-semibold">音效</label>
            <button
              onClick={() => setSettings({ ...settings, soundEnabled: !settings.soundEnabled })}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                settings.soundEnabled ? 'bg-primary-500' : 'bg-dark-600'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  settings.soundEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* 背景音乐开关 */}
          <div className="flex items-center justify-between py-3 border-t border-dark-600">
            <label className="text-white font-semibold">背景音乐</label>
            <button
              onClick={() => setSettings({ ...settings, musicEnabled: !settings.musicEnabled })}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                settings.musicEnabled ? 'bg-primary-500' : 'bg-dark-600'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  settings.musicEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        {/* 关闭按钮 */}
        <div className="mt-8">
          <Button onClick={onClose} variant="primary" size="lg" className="w-full">
            确定
          </Button>
        </div>
      </div>
    </div>
  )
}

/**
 * 获取当前游戏设置
 */
export function useGameSettings(): Settings {
  const [settings, setSettings] = useState<Settings>({
    speechSpeed: 1.0,
    soundEnabled: true,
    musicEnabled: true,
    volume: 70
  })

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('game-settings')
      if (saved) {
        setSettings(JSON.parse(saved))
      }
    }
  }, [])

  return settings
}


