// 夜间行动面板组件
'use client'

import { useState, useEffect } from 'react'
import { PlayerCard } from './PlayerCard'
import { Button } from './Button'
import { WerewolfChat } from './WerewolfChat'
import type { Player } from '@/types/player'
import { cn } from '@/lib/utils'

interface AbilityResult {
  action: string
  targetSeatNumber: number
  targetName: string
  targetCamp: string
  isWerewolf: boolean
}

interface ChatMessage {
  id: string
  playerId: string
  seatNumber: number
  message: string
  timestamp: number
}

interface NightPanelProps {
  userPlayer: Player
  players: Player[]
  nightPhase: string
  onAction: (action: string, targetId: string) => Promise<AbilityResult | null>
  onWerewolfChat?: (message: string) => void
  werewolfMessages?: ChatMessage[]
  abilityResult?: AbilityResult | null
  className?: string
}

export function NightPanel({ 
  userPlayer, 
  players,
  nightPhase,
  onAction, 
  onWerewolfChat,
  werewolfMessages = [],
  abilityResult, 
  className 
}: NightPanelProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [hasActed, setHasActed] = useState(false)
  const [localResult, setLocalResult] = useState<AbilityResult | null>(abilityResult || null)
  const [isLoadingWolfKillInfo, setIsLoadingWolfKillInfo] = useState(false)
  
  // 监听nightPhase变化，重置行动状态（但不处理done和null，避免循环）
  useEffect(() => {
    // 忽略 done 和空值，避免在阶段结束时触发重置
    if (!nightPhase || nightPhase === 'done') {
      return
    }
    
    console.log('🔄 [NightPanel] nightPhase changed:', nightPhase)
    setHasActed(false)
    setSelectedId(null)
    // 女巫阶段不清空localResult，因为需要显示被刀信息
    if (nightPhase !== 'witch') {
      setLocalResult(null)
    }
    setIsLoadingWolfKillInfo(false)
  }, [nightPhase])
  
  // 女巫阶段：自动请求获知被狼刀的玩家
  useEffect(() => {
    if (userPlayer.role === 'witch' && nightPhase === 'witch' && !localResult && !isLoadingWolfKillInfo) {
      console.log('🧙‍♀️ [NightPanel] 女巫阶段开始，请求被刀玩家信息')
      setIsLoadingWolfKillInfo(true)
      
      onAction('get_wolf_kill_info', '').then(result => {
        if (result) {
          console.log('🧙‍♀️ [NightPanel] 收到被刀玩家信息:', result)
          setLocalResult(result)
        } else {
          console.log('🧙‍♀️ [NightPanel] 未收到被刀玩家信息（可能狼人未行动）')
        }
        setIsLoadingWolfKillInfo(false)
      }).catch(err => {
        console.error('🧙‍♀️ [NightPanel] 获取被刀玩家信息失败:', err)
        setIsLoadingWolfKillInfo(false)
      })
    }
  }, [userPlayer.role, nightPhase, localResult, isLoadingWolfKillInfo, onAction])

  const alivePlayers = players.filter((p) => p.isAlive)

  // 女巫专用状态
  const [witchAction, setWitchAction] = useState<'heal' | 'poison' | null>(null)
  
  const getActionText = () => {
    switch (userPlayer.role) {
      case 'werewolf':
      case 'wolf_king':
      case 'white_wolf_king':
        return '选择要杀害的玩家'
      case 'seer':
        return '选择要查验的玩家'
      case 'witch':
        if (witchAction === 'heal') return '选择要救治的玩家'
        if (witchAction === 'poison') return '选择要毒杀的玩家'
        return '选择行动（解药/毒药）'
      case 'guard':
        return '选择要守护的玩家'
      default:
        return '等待其他玩家行动...'
    }
  }

  const getActionButtonText = () => {
    switch (userPlayer.role) {
      case 'werewolf':
      case 'wolf_king':
      case 'white_wolf_king':
        return '确认击杀'
      case 'seer':
        return '确认查验'
      case 'witch':
        if (witchAction === 'heal') return '确认救人'
        if (witchAction === 'poison') return '确认毒杀'
        return '确认使用'
      case 'guard':
        return '确认守护'
      default:
        return '确认'
    }
  }

  const handleConfirm = async () => {
    if (!selectedId) return

    let action = ''
    switch (userPlayer.role) {
      case 'werewolf':
      case 'wolf_king':
      case 'white_wolf_king':
        action = 'kill'
        break
      case 'seer':
        action = 'check'
        break
      case 'witch':
        // 女巫只有毒药需要选择目标
        if (witchAction === 'poison') {
          action = 'poison'
        } else {
          alert('解药不需要选择目标')
          return
        }
        break
      case 'guard':
        action = 'protect'
        break
      default:
        return
    }

    const result = await onAction(action, selectedId)
    
    // 如果有技能结果，保存
    if (result) {
      setLocalResult(result)
    }
    
    setHasActed(true)
  }

  // 狼人阵营：特殊处理（显示队友和交流功能）
  const isWerewolf = ['werewolf', 'wolf_king', 'white_wolf_king'].includes(userPlayer.role)
  const werewolfTeammates = isWerewolf 
    ? players.filter(p => 
        p.isAlive && 
        p.id !== userPlayer.id && 
        ['werewolf', 'wolf_king', 'white_wolf_king'].includes(p.role)
      )
    : []

  // 检查当前是否轮到该角色行动
  const isMyTurn = () => {
    // 第一阶段：狼人、预言家、守卫同时行动
    if (nightPhase === 'werewolf') {
      return ['werewolf', 'wolf_king', 'white_wolf_king', 'seer', 'guard'].includes(userPlayer.role)
    }
    // 第二阶段：女巫单独行动
    if (nightPhase === 'witch') {
      return userPlayer.role === 'witch'
    }
    return false
  }
  
  // 如果没有夜间技能
  if (!['werewolf', 'wolf_king', 'white_wolf_king', 'seer', 'witch', 'guard'].includes(userPlayer.role)) {
    return (
      <div className={cn('bg-dark-800/50 rounded-lg p-6 text-center', className)}>
        <div className="text-4xl mb-3">😴</div>
        <p className="text-gray-300">你没有夜间行动</p>
        <p className="text-gray-500 text-sm mt-2">请等待天亮...</p>
      </div>
    )
  }
  
  // 如果不是轮到该角色行动
  if (!isMyTurn()) {
    const phaseNames: Record<string, string> = {
      'werewolf': '狼人、预言家、守卫同时行动中',
      'witch': '女巫行动中',
      'done': '夜晚结束'
    }
    return (
      <div className={cn('bg-dark-800/50 rounded-lg p-6 text-center', className)}>
        <div className="text-4xl mb-3">⏳</div>
        <p className="text-gray-300 text-sm">{phaseNames[nightPhase || ''] || '等待中...'}</p>
        <p className="text-gray-500 text-xs mt-2">请等待你的行动回合...</p>
      </div>
    )
  }

  if (hasActed) {
    // 预言家查验结果显示
    if (userPlayer.role === 'seer' && localResult) {
      return (
        <div className={cn('bg-dark-800/50 rounded-lg p-6', className)}>
          <div className="text-center mb-4">
            <div className="text-green-400 text-lg font-semibold mb-2">✓ 查验完成</div>
          </div>
          
          <div className="bg-dark-700 rounded-lg p-4 border-2 border-primary-500/50">
            <h4 className="text-white font-semibold mb-3 text-center">🔮 查验结果</h4>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-400">查验对象:</span>
                <span className="text-white font-bold">
                  {localResult.targetSeatNumber}号玩家
                </span>
              </div>
              
              <div className="h-px bg-dark-600" />
              
              <div className="flex items-center justify-between">
                <span className="text-gray-400">身份:</span>
                <span className={cn(
                  'font-bold text-lg',
                  localResult.isWerewolf ? 'text-red-400' : 'text-green-400'
                )}>
                  {localResult.isWerewolf ? '🐺 狼人' : '👤 好人'}
                </span>
              </div>
            </div>
          </div>
          
          <p className="text-gray-400 text-sm mt-4 text-center">
            等待其他玩家完成行动...
          </p>
        </div>
      )
    }
    
    // 其他角色的行动完成提示
    return (
      <div className={cn('bg-dark-800/50 rounded-lg p-6 text-center', className)}>
        <div className="text-green-400 text-lg font-semibold">✓ 行动完成</div>
        <p className="text-gray-400 text-sm mt-2">等待其他玩家...</p>
      </div>
    )
  }

  return (
    <div className={cn('bg-dark-800/50 rounded-lg p-6', className)}>
      {/* 狼人阵营：显示队友信息和交流功能 */}
      {isWerewolf && werewolfTeammates.length > 0 && (
        <>
          <div className="mb-3 bg-red-900/20 border border-red-700 rounded-lg p-3">
            <h4 className="text-red-400 font-semibold mb-2 flex items-center gap-2">
              🐺 你的队友
            </h4>
            <div className="flex gap-2 flex-wrap">
              {werewolfTeammates.map(teammate => (
                <div 
                  key={teammate.id}
                  className="bg-dark-700 px-3 py-1 rounded-full text-sm"
                >
                  <span className="text-white font-semibold">
                    {teammate.seatNumber}号
                  </span>
                  <span className="text-gray-400 ml-1">
                    ({teammate.role === 'wolf_king' ? '狼王' : teammate.role === 'white_wolf_king' ? '白狼王' : '狼人'})
                  </span>
                </div>
              ))}
            </div>
          </div>
          
          {/* 狼人交流区 */}
          {onWerewolfChat && (
            <div className="mb-4">
              <WerewolfChat
                userSeatNumber={userPlayer.seatNumber}
                messages={werewolfMessages}
                onSendMessage={onWerewolfChat}
              />
            </div>
          )}
        </>
      )}

      {/* 女巫：选择使用哪种药 */}
      {userPlayer.role === 'witch' && !witchAction && (
        <div className="mb-4">
          <h3 className="text-white text-lg font-bold mb-3">🧙‍♀️ 女巫行动</h3>
          
          {/* 显示被狼刀的玩家 */}
          {localResult && localResult.action === 'wolf_kill_info' ? (
            localResult.targetSeatNumber > 0 ? (
              <div className="mb-4 bg-red-900/20 border border-red-700 rounded-lg p-3">
                <p className="text-red-400 font-semibold mb-2">⚠️ 今晚被狼人袭击的玩家：</p>
                <div className="bg-dark-700 px-3 py-2 rounded text-center">
                  <span className="text-white font-bold text-lg">
                    {localResult.targetSeatNumber}号玩家
                  </span>
                </div>
              </div>
            ) : (
              <div className="mb-4 bg-green-900/20 border border-green-700 rounded-lg p-3 text-center">
                <p className="text-green-400 font-semibold">
                  ✨ 今晚无人被袭击（狼人空刀）
                </p>
              </div>
            )
          ) : null}
          
          {(!localResult || localResult.action !== 'wolf_kill_info') && (
            <div className="mb-4 bg-dark-700/50 rounded-lg p-3 text-center">
              <p className="text-gray-400 text-sm">
                正在等待获知被袭击的玩家信息...
              </p>
            </div>
          )}
          
          <div className="space-y-3">
            <button
              onClick={async () => {
                console.log('🧙‍♀️ 女巫选择：使用解药救治', localResult?.targetSeatNumber, '号')
                // 直接救治被刀的玩家，不需要再选择
                if (localResult && localResult.targetId) {
                  await onAction('heal', localResult.targetId)
                  setHasActed(true)
                }
              }}
              disabled={!localResult || localResult.targetSeatNumber === 0}
              className="w-full bg-green-700 hover:bg-green-600 disabled:bg-gray-600 disabled:text-gray-400 text-white py-3 rounded-lg transition-colors font-semibold"
            >
              💊 使用解药（救治 {localResult?.targetSeatNumber || 0}号玩家）
            </button>
            <button
              onClick={() => {
                console.log('🧙‍♀️ 女巫选择：使用毒药')
                setWitchAction('poison')
              }}
              className="w-full bg-purple-700 hover:bg-purple-600 text-white py-3 rounded-lg transition-colors font-semibold"
            >
              ☠️ 使用毒药（杀人）
            </button>
            <button
              onClick={async () => {
                console.log('🧙‍♀️ 女巫选择：不使用任何药物')
                // 直接完成行动
                await onAction('skip', '')
                setHasActed(true)
              }}
              className="w-full bg-dark-700 hover:bg-dark-600 text-gray-300 py-2 rounded-lg transition-colors text-sm"
            >
              不使用任何药物
            </button>
          </div>
          <p className="text-gray-400 text-xs mt-3 text-center">
            ⚠️ 不能在同一夜晚同时使用解药和毒药
          </p>
        </div>
      )}
      
      {/* 女巫选择了毒药后，显示选择目标 */}
      {userPlayer.role === 'witch' && witchAction === 'poison' && !hasActed && (
        <>
          <div className="mb-4 bg-purple-900/20 border border-purple-700 rounded-lg p-3">
            <p className="text-purple-400 font-semibold">
              ☠️ 使用毒药 - 选择要毒杀的玩家
            </p>
            <button
              onClick={() => {
                setWitchAction(null)
                setSelectedId(null)
              }}
              className="mt-2 text-gray-400 hover:text-white text-xs underline"
            >
              ← 返回重新选择
            </button>
          </div>
          
          <h3 className="text-white text-xl font-bold mb-4">选择要毒杀的玩家</h3>
        </>
      )}

      {/* 非女巫，或女巫选择了毒药：显示标题和目标选择 */}
      {userPlayer.role !== 'witch' && (
        <h3 className="text-white text-xl font-bold mb-4">{getActionText()}</h3>
      )}

      {/* 目标选择界面（女巫解药不需要选择） */}
      {(userPlayer.role !== 'witch' || witchAction === 'poison') && (
        <>
          <div className="grid grid-cols-4 gap-4 mb-6">
            {alivePlayers.map((player) => {
                // 标识狼人队友（包括自己）
                const isTeammate = isWerewolf && (
                  werewolfTeammates.some(t => t.id === player.id) || 
                  player.id === userPlayer.id
                )
                
                return (
                  <div
                    key={player.id}
                    onClick={() => setSelectedId(player.id)}
                    className={cn(
                      'cursor-pointer transition-all relative',
                      selectedId === player.id && 'ring-2 ring-primary-500',
                      isTeammate && 'ring-2 ring-red-500/50 ring-offset-2 ring-offset-dark-800'
                    )}
                  >
                    <PlayerCard player={player} />
                    {isTeammate && (
                      <div className="absolute -top-2 -right-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full shadow-lg">
                        {player.id === userPlayer.id ? '自己' : '队友'}
                      </div>
                    )}
                  </div>
                )
              })}
          </div>

          <Button
            onClick={handleConfirm}
            disabled={!selectedId}
            variant="primary"
            size="lg"
            className="w-full"
          >
            {getActionButtonText()}
          </Button>
        </>
      )}
      
      {/* 狼人自刀提示 */}
      {isWerewolf && selectedId && (
        <>
          {selectedId === userPlayer.id && (
            <div className="mt-3 bg-yellow-900/20 border border-yellow-700 rounded p-2 text-center">
              <p className="text-yellow-400 text-sm">
                ⚠️ 你选择了自刀（击杀自己）
              </p>
            </div>
          )}
          {werewolfTeammates.some(t => t.id === selectedId) && (
            <div className="mt-3 bg-yellow-900/20 border border-yellow-700 rounded p-2 text-center">
              <p className="text-yellow-400 text-sm">
                ⚠️ 你选择了击杀队友
              </p>
            </div>
          )}
        </>
      )}
    </div>
  )
}

