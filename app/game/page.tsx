// 游戏页面
'use client'

import { useState, useEffect, useCallback, Suspense, useMemo, useRef } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { RoleTooltip } from '@/components/RoleTooltip'
import { Button } from '@/components/Button'
import { CircleTable } from '@/components/CircleTable'
import { PhaseIndicator } from '@/components/PhaseIndicator'
import { PhaseTimer } from '@/components/PhaseTimer'
import { GameLog } from '@/components/GameLog'
import { VotePanel } from '@/components/VotePanel'
import { SpeakInput } from '@/components/SpeakInput'
import { NightPanel } from '@/components/NightPanel'
import { SheriffPanel } from '@/components/SheriffPanel'
import { SheriffElection } from '@/components/SheriffElection'
import { PlayerCard } from '@/components/PlayerCard'
import { cn } from '@/lib/utils'
import { GameEndModal } from '@/components/GameEndModal'
import { GameSettings } from '@/components/GameSettings'
import { GameControls } from '@/components/GameControls'
import { VoteResult } from '@/components/VoteResult'
import { useGameState } from '@/hooks/useGameState'
import { usePhaseTimer } from '@/hooks/usePhaseTimer'
import { useNightPhaseTimer } from '@/hooks/useNightPhaseTimer'
import type { Role } from '@/types/role'
import type { GameConfig } from '@/types/game'

function GamePageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const matchId = searchParams.get('matchId')

  // 如果有matchId，显示游戏界面；否则显示配置界面
  if (matchId) {
    return <GameBoard matchId={matchId} />
  }

  return <GameSetup />
}

// 游戏配置组件
function GameSetup() {
  const router = useRouter()
  const [playerCount, setPlayerCount] = useState(9)
  const [roles, setRoles] = useState<Record<string, number>>({
    // 狼人阵营
    werewolf: 3,
    wolf_king: 0,
    white_wolf_king: 0,
    // 神职
    seer: 1,
    witch: 1,
    hunter: 1,
    guard: 1,
    idiot: 0,
    // 平民
    villager: 2,
  })
  const [isCreating, setIsCreating] = useState(false)

  // 当人数变化时，自动调整平民数量
  useEffect(() => {
    const totalRoles = Object.values(roles).reduce((sum, count) => sum + count, 0)
    if (totalRoles !== playerCount) {
      const diff = playerCount - totalRoles
      setRoles((prev) => ({
        ...prev,
        villager: Math.max(0, prev.villager + diff),
      }))
    }
  }, [playerCount])

  const totalRoles = Object.values(roles).reduce((sum, count) => sum + count, 0)
  const isValid = totalRoles === playerCount

  const createGame = async () => {
    if (!isValid) {
      alert('角色数量总和必须等于玩家数量')
      return
    }

    setIsCreating(true)
    try {
      const config: GameConfig = {
        playerCount,
        roles: roles as any,
        enableSheriff: true,
        enableLastWords: true,
      }

      console.log('创建游戏配置:', config)

      const response = await fetch('/api/game/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ config }),
      })

      const data = await response.json()
      console.log('创建游戏响应:', data)

      if (data.success) {
        const matchId = data.data.matchId
        console.log('游戏创建成功，跳转到:', matchId)
        router.push(`/game?matchId=${matchId}`)
      } else {
        console.error('创建失败:', data.error)
        alert('创建失败: ' + (data.error?.message || '未知错误'))
      }
    } catch (error) {
      console.error('创建游戏异常:', error)
      alert('创建游戏失败: ' + (error as Error).message)
    } finally {
      setIsCreating(false)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-dark-900 via-dark-800 to-dark-900 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <Link href="/" className="text-gray-400 hover:text-white transition-colors">
            ← 返回首页
          </Link>
        </div>

        <div className="bg-dark-800/50 backdrop-blur rounded-lg p-8">
          <h1 className="text-3xl font-bold text-white mb-6">创建游戏</h1>

          <div className="space-y-6">
            {/* 人数选择 */}
            <div>
              <label className="block text-white mb-2 font-semibold">玩家人数</label>
              <select
                value={playerCount}
                onChange={(e) => setPlayerCount(Number(e.target.value))}
                className="w-full bg-dark-700 text-white rounded-lg px-4 py-3 border border-dark-600 focus:border-primary-500 focus:outline-none"
              >
                {Array.from({ length: 10 }, (_, i) => i + 9).map((n) => (
                  <option key={n} value={n}>
                    {n}人局
                  </option>
                ))}
              </select>
              <p className="text-gray-400 text-sm mt-1">支持9-18人游戏</p>
            </div>

            {/* 角色配置 */}
            <div>
              <label className="block text-white mb-3 font-semibold">角色配置</label>
              
              {/* 狼人阵营 */}
              <div className="mb-4">
                <h3 className="text-red-400 text-sm font-semibold mb-2">🐺 狼人阵营</h3>
                <div className="grid grid-cols-2 gap-3">
                  {(['werewolf', 'wolf_king', 'white_wolf_king'] as Role[]).map((role) => (
                    <RoleTooltip key={role} role={role}>
                      <div className="bg-dark-700 rounded-lg p-3 flex items-center justify-between hover:bg-dark-600 transition-colors">
                        <span className="text-gray-300">{getRoleName(role)}</span>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() =>
                              setRoles((prev) => ({
                                ...prev,
                                [role]: Math.max(0, roles[role] - 1),
                              }))
                            }
                            className="w-8 h-8 bg-dark-600 hover:bg-dark-500 text-white rounded"
                          >
                            -
                          </button>
                          <span className="text-white font-semibold w-6 text-center">
                            {roles[role]}
                          </span>
                          <button
                            onClick={() =>
                              setRoles((prev) => ({
                                ...prev,
                                [role]: roles[role] + 1,
                              }))
                            }
                            className="w-8 h-8 bg-dark-600 hover:bg-dark-500 text-white rounded"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </RoleTooltip>
                  ))}
                </div>
              </div>

              {/* 神职 */}
              <div className="mb-4">
                <h3 className="text-blue-400 text-sm font-semibold mb-2">✨ 神职</h3>
                <div className="grid grid-cols-2 gap-3">
                  {(['seer', 'witch', 'hunter', 'guard', 'idiot'] as Role[]).map((role) => (
                    <RoleTooltip key={role} role={role}>
                      <div className="bg-dark-700 rounded-lg p-3 flex items-center justify-between hover:bg-dark-600 transition-colors">
                        <span className="text-gray-300">{getRoleName(role)}</span>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() =>
                              setRoles((prev) => ({
                                ...prev,
                                [role]: Math.max(0, roles[role] - 1),
                              }))
                            }
                            className="w-8 h-8 bg-dark-600 hover:bg-dark-500 text-white rounded"
                          >
                            -
                          </button>
                          <span className="text-white font-semibold w-6 text-center">
                            {roles[role]}
                          </span>
                          <button
                            onClick={() =>
                              setRoles((prev) => ({
                                ...prev,
                                [role]: roles[role] + 1,
                              }))
                            }
                            className="w-8 h-8 bg-dark-600 hover:bg-dark-500 text-white rounded"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </RoleTooltip>
                  ))}
                </div>
              </div>

              {/* 平民 */}
              <div>
                <h3 className="text-gray-400 text-sm font-semibold mb-2">👥 平民</h3>
                <div className="grid grid-cols-2 gap-3">
                  <RoleTooltip role="villager">
                    <div className="bg-dark-700 rounded-lg p-3 flex items-center justify-between hover:bg-dark-600 transition-colors">
                      <span className="text-gray-300">{getRoleName('villager')}</span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            setRoles((prev) => ({
                              ...prev,
                              villager: Math.max(0, roles.villager - 1),
                            }))
                          }
                          className="w-8 h-8 bg-dark-600 hover:bg-dark-500 text-white rounded"
                        >
                          -
                        </button>
                        <span className="text-white font-semibold w-6 text-center">
                          {roles.villager}
                        </span>
                        <button
                          onClick={() =>
                            setRoles((prev) => ({
                              ...prev,
                              villager: roles.villager + 1,
                            }))
                          }
                          className="w-8 h-8 bg-dark-600 hover:bg-dark-500 text-white rounded"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </RoleTooltip>
                </div>
              </div>
            </div>

            {/* 验证提示 */}
            <div
              className={`p-4 rounded-lg ${
                isValid
                  ? 'bg-green-900/30 border border-green-700'
                  : 'bg-red-900/30 border border-red-700'
              }`}
            >
              <p className={isValid ? 'text-green-400' : 'text-red-400'}>
                {isValid
                  ? `✓ 配置有效：共 ${totalRoles} 个角色`
                  : `✗ 角色总数(${totalRoles})不等于玩家数量(${playerCount})`}
              </p>
            </div>

            {/* 创建按钮 */}
            <Button
              onClick={createGame}
              disabled={isCreating || !isValid}
              variant="primary"
              size="lg"
              className="w-full"
            >
              {isCreating ? '创建中...' : '开始游戏'}
            </Button>
          </div>
        </div>
      </div>
    </main>
  )
}

// 游戏棋盘组件
function GameBoard({ matchId }: { matchId: string }) {
  const router = useRouter()
  const { state, isLoading, error, setState, setIsPollingPaused } = useGameState(matchId)
  const [logs, setLogs] = useState<any[]>([])
  const [hasVoted, setHasVoted] = useState(false)
  const [hasActed, setHasActed] = useState(false)
  const [showEndModal, setShowEndModal] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [isAdvancing, setIsAdvancing] = useState(false)
  const [werewolfChat, setWerewolfChat] = useState<any[]>([])
  const [voteResultShown, setVoteResultShown] = useState(false) // 防止重复显示投票结果
  const [aiVoteTriggered, setAiVoteTriggered] = useState(false) // 防止AI重复投票
  const [showVoteResultModal, setShowVoteResultModal] = useState(false) // 显示投票结果弹窗
  const [voteResultData, setVoteResultData] = useState<{ votes: Record<string, string>; eliminatedId: string | null } | null>(null)
  const [sheriffCandidates, setSheriffCandidates] = useState<string[]>([])
  const [hasJoinedSheriffElection, setHasJoinedSheriffElection] = useState(false)
  const [hasVotedSheriff, setHasVotedSheriff] = useState(false)
  
  // 使用useRef追踪是否正在从night推进到day
  const isTransitioningFromNightRef = useRef(false)
  const isAdvancingNightPhaseRef = useRef(false)
  
  // 阶段推进函数
  const advancePhase = useCallback(async () => {
    if (isAdvancing) {
      console.log('⚠️ 阶段推进中，跳过重复调用')
      return
    }
    
    console.log('🔄 [advancePhase] 开始推进到下一阶段')
    console.log('   当前阶段:', state?.phase)
    console.log('   当前天数:', state?.dayNumber)
    console.log('   是否有警长:', state?.sheriff)
    console.log('   候选人数:', state?.sheriffCandidates?.length || 0)
    
    setIsAdvancing(true)
    
    try {
      const response = await fetch(`/api/game/${matchId}/advance`, {
        method: 'POST',
      })
      
      const data = await response.json()
      console.log('📡 [advancePhase] API响应:', data)
      
      if (data.success) {
        console.log('✅ [advancePhase] 阶段推进成功:', state?.phase, '→', data.data?.phase)
        console.log('   新阶段详情:')
        console.log('   - phase:', data.data?.phase)
        console.log('   - dayNumber:', data.data?.dayNumber)
        console.log('   - sheriff:', data.data?.sheriff)
        console.log('   - sheriffCandidates:', data.data?.sheriffCandidates?.length || 0)
        
        setState(data.data)
        // 重置标记
        setHasVoted(false)
        setHasActed(false)
      } else {
        console.error('❌ [advancePhase] 阶段推进失败:', data.error)
      }
    } catch (error) {
      console.error('❌ [advancePhase] 阶段推进异常:', error)
    } finally {
      setTimeout(() => {
        setIsAdvancing(false)
        console.log('✅ [advancePhase] 推进完成，重置标记')
      }, 500)
    }
  }, [matchId, isAdvancing, setState, state?.phase])
  
  // 处理发言者超时（跳过到下一个发言者）
  const handleSpeakerTimeout = useCallback(async () => {
    if (!state || (state.phase !== 'speak' && state.phase !== 'sheriff_speech')) return
    
    const userPlayer = state.players.find(p => !p.isAi)
    if (!userPlayer) return
    
    // 如果是用户的回合，自动发送空白发言
    if (state.currentSpeaker === userPlayer.id) {
      const isCompetition = state.phase === 'sheriff_speech'
      console.log(`⏰ [SpeakerTimeout] ${isCompetition ? '竞选' : ''}发言超时，自动跳过`)
      
      try {
        const response = await fetch(`/api/game/${matchId}/action`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'SPEAK',
            playerId: userPlayer.id,
            message: `(超时未${isCompetition ? '竞选' : ''}发言)`,
          }),
        })
        
        const data = await response.json()
        if (data.success) {
          setState(data.data)
          
          // 添加到日志
          setLogs((prev) => [
            ...prev,
            {
              id: `timeout-${userPlayer.id}-${Date.now()}`,
              type: 'speak' as const,
              playerId: userPlayer.id,
              playerName: userPlayer.name,
              seatNumber: userPlayer.seatNumber,
              message: `(超时未${isCompetition ? '竞选' : ''}发言)`,
              timestamp: Date.now(),
              isUser: true,
            },
          ])
          
          // 检查是否所有人都发言完了
          if (data.data.spokenPlayers.length >= data.data.speakOrder.length) {
            console.log(`✅ [SpeakerTimeout] 所有${isCompetition ? '候选人' : '玩家'}已发言，3秒后推进`)
            setTimeout(() => advancePhase(), 3000)
          }
        }
      } catch (error) {
        console.error('超时发言失败:', error)
      }
    }
  }, [state, matchId, setState, setLogs, advancePhase])
  
  // 夜间子阶段推进
  const advanceNightPhase = useCallback(async () => {
    // 防止重复调用
    if (isAdvancingNightPhaseRef.current) {
      console.log('⚠️ [advanceNightPhase] 正在推进中，跳过重复调用')
      return
    }
    
    isAdvancingNightPhaseRef.current = true
    console.log('🌙 [advanceNightPhase] 触发推进')
    
    try {
      // 直接调用API推进夜间阶段
      const response = await fetch(`/api/game/${matchId}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'ADVANCE_NIGHT_PHASE_SIMPLE',
        }),
      })
      
      const data = await response.json()
      
      if (data.success) {
        console.log('🌙 [advanceNightPhase] 推进成功')
        console.log('   新的nightPhase:', data.data.nightPhase)
        setState(data.data)
        
        // 重置行动标记
        setHasActed(false)
        
        // 重置推进标记
        setTimeout(() => {
          isAdvancingNightPhaseRef.current = false
        }, 1000)
        
        // 如果夜晚所有阶段完成，推进到白天
        if (data.data.nightPhase === 'done') {
          if (isTransitioningFromNightRef.current) {
            console.log('⚠️ [advanceNightPhase] 已在推进到白天中，跳过')
            return
          }
          
          isTransitioningFromNightRef.current = true
          console.log('🌙 [advanceNightPhase] ✅ 夜晚完成，1秒后推进到白天')
          
          setTimeout(() => {
            console.log('🌙 [advanceNightPhase] 📢 执行推进到白天')
            advancePhase().finally(() => {
              setTimeout(() => {
                isTransitioningFromNightRef.current = false
              }, 1000)
            })
          }, 1000)
        }
      } else {
        console.error('❌ [advanceNightPhase] 推进失败:', data.error)
        isAdvancingNightPhaseRef.current = false
      }
    } catch (error) {
      console.error('❌ [advanceNightPhase] 推进异常:', error)
      isAdvancingNightPhaseRef.current = false
    }
  }, [setState, advancePhase, matchId])
  
  // 注释掉这个重复的监听，避免多次触发推进
  // 推进逻辑统一由 advanceNightPhase 和 handleNightAction 处理
  
  // 监听阶段变化，重置推进标记
  useEffect(() => {
    if (state?.phase !== 'night') {
      isTransitioningFromNightRef.current = false
    }
  }, [state?.phase])
  
  // 主阶段计时器（白天、发言、投票）
  const { timeLeft, progress } = usePhaseTimer({
    matchId,
    phase: state?.phase || 'night',
    currentSpeaker: state?.currentSpeaker,
    isPaused: isPaused || isAdvancing || state?.phase === 'night', // 夜晚阶段使用子阶段计时器
    onTimeout: advancePhase,
    onSpeakerTimeout: handleSpeakerTimeout,
  })
  
  // 夜间子阶段计时器（done时暂停）
  const nightTimer = useNightPhaseTimer({
    matchId,
    nightPhase: state?.nightPhase || null,
    isPaused: isPaused || isAdvancing || state?.phase !== 'night' || state?.nightPhase === 'done',
    onTimeout: advanceNightPhase,
  })
  
  // 检测游戏结束
  useEffect(() => {
    if (state?.winner) {
      setShowEndModal(true)
    }
  }, [state?.winner])
  
  // 警长竞选：AI顺序决定是否参与（避免并发覆盖）
  useEffect(() => {
    if (state?.phase === 'sheriff_election' && state.dayNumber === 1) {
      console.log('👑 [AI竞选] 警长竞选阶段开始，触发AI顺序决策')
      const aiPlayers = state.players.filter(p => p.isAi && p.isAlive)
      
      // 顺序处理AI决策（避免并发覆盖状态）
      const processAIDecisions = async () => {
        for (let i = 0; i < aiPlayers.length; i++) {
          const aiPlayer = aiPlayers[i]
          
          // 等待一定时间
          await new Promise(resolve => setTimeout(resolve, 500 + i * 300))
          
          // 检查是否还在竞选阶段
          const currentPhase = await fetch(`/api/game/${matchId}`)
            .then(r => r.json())
            .then(d => d.data?.phase)
          
          if (currentPhase !== 'sheriff_election') {
            console.log('🤖 [AI竞选] 竞选阶段已结束，停止AI决策')
            break
          }
          
          const shouldJoin = Math.random() < 0.5 // 50%概率参与
          
          if (shouldJoin) {
            console.log('🤖 [AI竞选]', aiPlayer.seatNumber, '号决定参与竞选')
            
            try {
              const response = await fetch(`/api/game/${matchId}/action`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  type: 'JOIN_SHERIFF_ELECTION',
                  playerId: aiPlayer.id,
                }),
              })
              
              const data = await response.json()
              if (data.success) {
                console.log('🤖 [AI竞选]', aiPlayer.seatNumber, '号加入成功，当前候选人:', data.data.sheriffCandidates.length)
              }
            } catch (error) {
              console.error('🤖 [AI竞选] 加入竞选失败:', error)
            }
          } else {
            console.log('🤖 [AI竞选]', aiPlayer.seatNumber, '号放弃竞选')
          }
        }
      }
      
      processAIDecisions()
    }
  }, [state?.phase, state?.dayNumber, matchId])

  const handleVote = async (targetId: string) => {
    if (!state) return

    try {
      const userPlayer = state.players.find((p) => !p.isAi)
      if (!userPlayer) return

      console.log('🗳️ [handleVote] 用户投票给:', targetId)

      const response = await fetch(`/api/game/${matchId}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'VOTE',
          voterId: userPlayer.id,
          targetId,
        }),
      })

      const data = await response.json()
      console.log('🗳️ [handleVote] 投票响应:', data)

      if (data.success) {
        setHasVoted(true)
        setState(data.data)
        
        // 检查是否所有人都投票了，如果是则显示结果
        const alivePlayers = data.data.players.filter((p: any) => p.isAlive)
        const voteCount = Object.keys(data.data.votes).length
        console.log('🗳️ [handleVote] 投票进度:', voteCount, '/', alivePlayers.length)
        
        if (voteCount >= alivePlayers.length && !voteResultShown) {
          console.log('🗳️ [handleVote] 所有玩家已投票，2秒后显示结果')
          setTimeout(() => {
            if (!voteResultShown) {
              showVoteResultAndAdvance()
            }
          }, 2000)
        }
      }
    } catch (error) {
      console.error('❌ [handleVote] 投票失败:', error)
    }
  }
  
  // 显示投票结果并推进到下一阶段
  const showVoteResultAndAdvance = useCallback(async () => {
    if (voteResultShown) {
      console.log('📊 [VoteResult] 跳过（已显示过）')
      return
    }
    
    setVoteResultShown(true)
    
    // 重新从服务器获取最新状态
    console.log('📊 [VoteResult] 获取最新游戏状态')
    const response = await fetch(`/api/game/${matchId}`)
    const data = await response.json()
    
    if (!data.success || !data.data) {
      console.error('📊 [VoteResult] 获取状态失败')
      return
    }
    
    const latestState = data.data
    console.log('📊 [VoteResult] 开始计算投票结果，总投票数:', Object.keys(latestState.votes).length)
    
    // 计算投票结果
    const votes = latestState.votes || {}
    const voteCount: Record<string, number> = {}
    const voteDetails: Record<string, string[]> = {} // 记录谁投了谁
    
    Object.entries(votes).forEach(([voterId, targetId]) => {
      const voter = latestState.players.find((p: any) => p.id === voterId)
      const weight = voter?.isSheriff ? 1.5 : 1
      voteCount[targetId as string] = (voteCount[targetId as string] || 0) + weight
      
      if (!voteDetails[targetId as string]) voteDetails[targetId as string] = []
      voteDetails[targetId as string].push(`${voter?.seatNumber}号`)
      
      console.log('📊 [VoteResult] 投票记录:', voter?.seatNumber, '号 →', latestState.players.find((p: any) => p.id === targetId)?.seatNumber, '号')
    })
    
    console.log('📊 [VoteResult] 票数统计:', voteCount)
    console.log('📊 [VoteResult] 投票总数:', Object.keys(votes).length)
    
    // 如果没有投票记录，直接返回
    if (Object.keys(votes).length === 0) {
      console.log('📊 [VoteResult] 无投票记录，跳过')
      setVoteResultShown(false)
      return
    }
    
    // 找到得票最多的玩家（可能有多个平票）
    let maxVotes = 0
    const topVotedPlayers: string[] = []
    
    Object.entries(voteCount).forEach(([playerId, count]) => {
      console.log('📊 [VoteResult] 候选人:', latestState.players.find((p: any) => p.id === playerId)?.seatNumber, '号，得票:', count)
      if (count > maxVotes) {
        maxVotes = count
        topVotedPlayers.length = 0 // 清空之前的
        topVotedPlayers.push(playerId)
      } else if (count === maxVotes && count > 0) {
        topVotedPlayers.push(playerId)
      }
    })
    
    console.log('📊 [VoteResult] 最高票数:', maxVotes, '得票玩家:', topVotedPlayers.map(id => latestState.players.find((p: any) => p.id === id)?.seatNumber))
    
    // 检测是否平票
    const isTie = topVotedPlayers.length > 1
    let eliminatedId = ''
    
    if (isTie) {
      console.log('⚖️ [VoteResult] 检测到平票，需要PK')
      // TODO: 后续实现PK环节，目前先显示无人出局
      eliminatedId = ''
    } else if (topVotedPlayers.length === 1) {
      eliminatedId = topVotedPlayers[0]
      console.log('📊 [VoteResult] 最终出局玩家ID:', eliminatedId, '得票:', maxVotes)
    }
    
    // 保存投票结果数据用于弹窗显示
    setVoteResultData({
      votes: latestState.votes,
      eliminatedId: eliminatedId || null,
    })
    
    // 显示投票结果弹窗
    setShowVoteResultModal(true)
    
    // 同时添加到日志
    const voteDetailsMessage = Object.entries(voteCount)
      .map(([playerId, count]) => {
        const player = latestState.players.find((p: any) => p.id === playerId)
        return `${player?.seatNumber}号: ${count}票`
      })
      .join(', ')
    
    const baseTime = Date.now()
    
    if (voteDetailsMessage) {
      setLogs(prev => [...prev, {
        id: `vote-detail-${baseTime}`,
        type: 'system' as const,
        message: `📊 投票详情: ${voteDetailsMessage}`,
        timestamp: baseTime,
      }])
    }
    
    // 显示投票结果
    const eliminated = latestState.players.find((p: any) => p.id === eliminatedId)
    
    if (isTie) {
      // 平票情况
      const tiedPlayersText = topVotedPlayers
        .map(id => latestState.players.find((p: any) => p.id === id)?.seatNumber + '号')
        .join('、')
      
      const message = `⚖️ 平票：${tiedPlayersText} 各得 ${maxVotes} 票，需要PK发言（暂未实现，本轮无人出局）`
      
      setLogs(prev => [...prev, {
        id: `vote-result-${baseTime + 1}`,
        type: 'system' as const,
        message,
        timestamp: baseTime + 1,
      }])
      
      console.log('📊 [VoteResult]', message)
    } else if (eliminated) {
      const message = `⚠️ ${eliminated.seatNumber}号玩家被投票出局 (${maxVotes}票)`
      
      setLogs(prev => [...prev, {
        id: `vote-result-${baseTime + 1}`,
        type: 'system' as const,
        message,
        timestamp: baseTime + 1,
      }])
      
      console.log('📊 [VoteResult]', message)
    } else {
      const message = '✨ 无人获得投票，本轮无人出局'
      setLogs(prev => [...prev, {
        id: `vote-result-${baseTime + 1}`,
        type: 'system' as const,
        message,
        timestamp: baseTime + 1,
      }])
      console.log('📊 [VoteResult]', message)
    }
    
    // 不自动推进，等待用户关闭弹窗
    console.log('📊 [VoteResult] 等待用户关闭投票结果弹窗')
  }, [matchId, voteResultShown, setLogs])

  const handleSpeak = async (message: string) => {
    if (!state) {
      console.error('💬 [handleSpeak] 游戏状态不存在')
      return
    }

    try {
      const userPlayer = state.players.find((p) => !p.isAi)
      if (!userPlayer) {
        console.error('💬 [handleSpeak] 找不到用户玩家')
        return
      }

      console.log('💬 [handleSpeak] 准备发送发言:', { playerId: userPlayer.id, message })

      const response = await fetch(`/api/game/${matchId}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'SPEAK',
          playerId: userPlayer.id,
          message,
        }),
      })

      console.log('💬 [handleSpeak] API响应状态:', response.status)
      const data = await response.json()
      console.log('💬 [handleSpeak] API响应数据:', data)

      if (data.success) {
        const logEntry = {
          id: Date.now().toString(),
          type: 'speak' as const,
          playerId: userPlayer.id,
          playerName: userPlayer.name,
          seatNumber: userPlayer.seatNumber,
          message,
          timestamp: Date.now(),
          isUser: true,
        }
        
        console.log('✅ [handleSpeak] 添加发言到日志:', logEntry)
        
        setLogs((prev) => {
          const newLogs = [...prev, logEntry]
          console.log('📝 [handleSpeak] 当前日志数量:', newLogs.length)
          return newLogs
        })
        
        // 更新游戏状态
        setState(data.data)
        
        // 检查是否所有人都发言完了
        if (data.data.spokenPlayers.length >= data.data.speakOrder.length) {
          if (state.phase === 'sheriff_speech') {
            console.log('👑 [handleSpeak] 所有候选人已发言，3秒后进入警长投票')
          } else {
            console.log('🎯 [handleSpeak] 所有玩家已发言，3秒后自动进入投票阶段')
          }
          setTimeout(() => {
            advancePhase()
          }, 3000)
        }
        // AI发言会通过useEffect自动触发
      } else {
        console.error('❌ [handleSpeak] API返回失败:', data.error)
      }
    } catch (error) {
      console.error('❌ [handleSpeak] 发言异常:', error)
    }
  }

  const handleNightAction = useCallback(async (action: string, targetId: string): Promise<any> => {
    if (!state) return null

    try {
      const userPlayer = state.players.find((p) => !p.isAi)
      if (!userPlayer) return null

      console.log('🌙 [handleNightAction] 使用技能:', { action, targetId })

      const response = await fetch(`/api/game/${matchId}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'USE_ABILITY',
          playerId: userPlayer.id,
          action,
          targetId,
        }),
      })

      const data = await response.json()
      console.log('🌙 [handleNightAction] API响应:', data)
      console.log('🌙 [handleNightAction] 新的nightPhase:', data.data?.nightPhase)

      if (data.success) {
        setHasActed(true)
        setState(data.data)
        
        console.log('🌙 [handleNightAction] 行动成功，新的nightPhase:', data.data.nightPhase)
        
        // ✅ 重要修复：如果夜晚所有阶段完成，强制推进
        if (data.data.nightPhase === 'done') {
          console.log('🌙 [handleNightAction] ✅ 检测到nightPhase=done，3秒后强制推进')
          setTimeout(() => {
            console.log('🌙 [handleNightAction] 🚀 执行强制推进到白天')
            advancePhase()
          }, 3000)
        }
        
        // 返回技能结果（如果有）
        if (data.abilityResult) {
          console.log('🔮 [handleNightAction] 收到技能结果:', data.abilityResult)
          return data.abilityResult
        }
      }
    } catch (error) {
      console.error('❌ [handleNightAction] 技能使用失败:', error)
    }
    
    return null
  }, [state, matchId, setState, advancePhase])
  
  // 处理狼人交流
  const handleWerewolfChat = useCallback((message: string) => {
    if (!state) return
    
    const userPlayer = state.players.find(p => !p.isAi)
    if (!userPlayer) return
    
    const chatMessage = {
      id: Date.now().toString(),
      playerId: userPlayer.id,
      seatNumber: userPlayer.seatNumber,
      message,
      timestamp: Date.now(),
    }
    
    console.log('🐺 [WerewolfChat] 狼人发送消息:', chatMessage)
    setWerewolfChat(prev => [...prev, chatMessage])
    
    // TODO: 后续需要通过Pusher发送给其他狼人玩家
  }, [state])
  
  // 检测当前发言者变化，如果是AI则自动触发发言
  useEffect(() => {
    if ((state?.phase === 'speak' || state?.phase === 'sheriff_speech') && state.currentSpeaker) {
      const speaker = state.players.find(p => p.id === state.currentSpeaker)
      if (speaker?.isAi && !state.spokenPlayers.includes(speaker.id)) {
        console.log('🤖 [AI触发] 当前发言者是AI，请求后端生成AI发言')
        const timer = setTimeout(async () => {
          try {
            // 发送请求到后端，让后端调用Coze生成AI发言
            const response = await fetch(`/api/game/${matchId}/action`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                type: 'AI_SPEAK',  // 使用特殊类型，后端会调用Coze
                playerId: speaker.id,
              }),
            })
            
            const data = await response.json()
            if (data.success) {
              const aiMessage = data.data?.message || '...'
              console.log('✅ AI发言成功:', aiMessage)
              setLogs((prev) => [
                ...prev,
                {
                  id: `ai-speak-${speaker.id}-${Date.now()}`,
                  type: 'speak' as const,
                  playerId: speaker.id,
                  playerName: speaker.name,
                  seatNumber: speaker.seatNumber,
                  message: aiMessage,
                  timestamp: Date.now(),
                  isUser: false,
                },
              ])
              
              const newState = data.data.state
              setState(newState)
              
              // 检查是否所有人都发言完
              if (newState.spokenPlayers?.length >= newState.speakOrder?.length) {
                console.log('🎯 [AI] 所有玩家已发言，3秒后进入投票')
                setTimeout(() => advancePhase(), 3000)
              }
            }
          } catch (error) {
            console.error('🤖 [AI] 发言失败:', error)
          }
        }, 2000)
        
        return () => clearTimeout(timer)
      }
    }
  }, [state?.phase, state?.currentSpeaker, state?.spokenPlayers, state, matchId, setLogs, setState, advancePhase])
  
  // 投票阶段：AI自动投票
  useEffect(() => {
    if (state?.phase === 'vote' && !aiVoteTriggered && !voteResultShown) {
      const aiPlayers = state.players.filter(p => 
        p.isAi && 
        p.isAlive && 
        !state.votes[p.id] // 还没投票的AI
      )
      
      if (aiPlayers.length > 0) {
        setAiVoteTriggered(true)
        console.log('🤖 [AI投票] 触发AI投票，共', aiPlayers.length, '个AI，当前已投票数:', Object.keys(state.votes).length)
        
        // 顺序处理AI投票（避免状态冲突）
        let currentStateRef = state
        
        const processAIVotes = async () => {
          for (let i = 0; i < aiPlayers.length; i++) {
            const aiPlayer = aiPlayers[i]
            
            // 等待间隔
            await new Promise(resolve => setTimeout(resolve, i * 1000))
            
            try {
              const { simulateAIVote } = await import('@/game-engine/ai-simulator')
              const targetId = simulateAIVote(currentStateRef, aiPlayer)
              
              if (targetId) {
                const response = await fetch(`/api/game/${matchId}/action`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    type: 'VOTE',
                    voterId: aiPlayer.id,
                    targetId,
                  }),
                })
                
                const data = await response.json()
                if (data.success) {
                  const target = currentStateRef.players.find(p => p.id === targetId)
                  console.log('🤖 [AI投票]', aiPlayer.seatNumber, '号投票给', target?.seatNumber, '号，当前总投票数:', Object.keys(data.data.votes).length)
                  
                  // 更新本地状态引用
                  currentStateRef = data.data
                  setState(data.data)
                  
                  // 检查是否所有人都投票了
                  const alivePlayers = data.data.players.filter((p: any) => p.isAlive)
                  const voteCount = Object.keys(data.data.votes).length
                  
                  console.log('🗳️ [AI投票] 投票进度:', voteCount, '/', alivePlayers.length)
                  
                  if (voteCount >= alivePlayers.length) {
                    console.log('🗳️ [AI投票] 所有玩家已投票，2秒后显示结果')
                    await new Promise(resolve => setTimeout(resolve, 2000))
                    // 使用最新状态计算结果，避免重复调用
                    if (!voteResultShown) {
                      showVoteResultAndAdvance()
                    } else {
                      console.log('🗳️ [AI投票] 投票结果已显示，跳过')
                    }
                  }
                }
              }
            } catch (error) {
              console.error('🤖 [AI投票] 投票失败:', error)
            }
          }
        }
        
        processAIVotes()
      }
    }
  }, [state?.phase, state?.votes, state, matchId, aiVoteTriggered, voteResultShown, setState, showVoteResultAndAdvance])
  
  // 重置投票和AI标记
  useEffect(() => {
    if (state?.phase === 'vote') {
      // 进入投票阶段时重置
      setVoteResultShown(false)
      setAiVoteTriggered(false)
    }
    if (state?.phase === 'night') {
      setHasVoted(false)
    }
  }, [state?.phase])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-dark-900 flex items-center justify-center">
        <div className="text-white text-xl">加载中...</div>
      </div>
    )
  }

  if (error || !state) {
    return (
      <div className="min-h-screen bg-dark-900 flex items-center justify-center">
        <div className="text-red-400 text-xl">游戏不存在或已结束</div>
      </div>
    )
  }

  const userPlayer = state.players.find((p) => !p.isAi)

  return (
    <main className="min-h-screen bg-gradient-to-b from-dark-900 via-dark-800 to-dark-900">
      {/* 游戏结束弹窗 */}
      {showEndModal && state.winner && (
        <GameEndModal
          winner={state.winner}
          survivors={state.players.filter((p) => p.isAlive)}
          allPlayers={state.players}
          duration={Math.floor((Date.now() - state.createdAt) / 1000)}
          onClose={() => setShowEndModal(false)}
          onViewHistory={() => router.push('/history')}
          onPlayAgain={() => router.push('/game')}
        />
      )}

      {/* 游戏设置弹窗 */}
      <GameSettings isOpen={showSettings} onClose={() => setShowSettings(false)} />
      
      {/* 投票结果弹窗 */}
      {showVoteResultModal && voteResultData && (
        <VoteResult
          votes={voteResultData.votes}
          players={state.players}
          eliminatedId={voteResultData.eliminatedId}
          onClose={() => {
            setShowVoteResultModal(false)
            // 关闭弹窗后推进到下一阶段
            setTimeout(() => {
              advancePhase()
              setVoteResultShown(false)
            }, 500)
          }}
        />
      )}

      {/* 顶部控制栏 */}
      <div className="p-4 flex items-center justify-between">
        {/* 左侧：阶段指示器 */}
        <div className="flex items-center gap-4">
          <PhaseIndicator phase={state.phase} dayNumber={state.dayNumber} />
          
          {/* 夜晚阶段：显示子阶段 */}
          {state.phase === 'night' && state.nightPhase && state.nightPhase !== 'done' && (
            <div className="text-white text-sm bg-purple-700/30 px-4 py-2 rounded-lg border border-purple-500/30">
              {state.nightPhase === 'werewolf' && '🐺 第一阶段（狼人/预言家/守卫）'}
              {state.nightPhase === 'witch' && '🧙‍♀️ 第二阶段（女巫）'}
            </div>
          )}
          
          {/* 阶段计时器 */}
          {!isPaused && state.phase !== 'night' && (
            <PhaseTimer timeLeft={timeLeft} progress={progress} className="min-w-[120px]" />
          )}
          
          {/* 夜晚子阶段计时器 */}
          {!isPaused && state.phase === 'night' && state.nightPhase && state.nightPhase !== 'done' && (
            <PhaseTimer timeLeft={nightTimer.timeLeft} progress={nightTimer.progress} className="min-w-[120px]" />
          )}
          
          {/* 发言阶段显示进度 */}
          {(state.phase === 'speak' || state.phase === 'sheriff_speech') && state.speakOrder && state.spokenPlayers && (
            <div className="text-white text-sm bg-dark-700/80 px-4 py-2 rounded-lg border border-primary-500/30">
              <span className="text-gray-400">
                {state.phase === 'sheriff_speech' ? '竞选发言:' : '发言进度:'}
              </span>{' '}
              <span className="font-bold text-primary-400">
                {state.spokenPlayers.length + 1}
              </span>
              <span className="text-gray-500">/</span>
              <span className="font-bold">{state.speakOrder.length}</span>
            </div>
          )}
          
          {isAdvancing && (
            <div className="text-primary-400 text-sm animate-pulse">
              正在切换阶段...
            </div>
          )}
        </div>

        {/* 右侧：控制按钮 */}
        <div className="flex items-center gap-3">
          {/* 设置按钮 */}
          <button
            onClick={() => setShowSettings(true)}
            className="p-2 bg-dark-700 hover:bg-dark-600 text-white rounded-lg transition-colors"
            title="游戏设置"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>

          {/* 游戏控制按钮 */}
          <GameControls
            matchId={matchId}
            isPaused={isPaused}
            onPause={() => setIsPaused(true)}
            onResume={() => setIsPaused(false)}
          />
        </div>
      </div>

      <div className="grid grid-cols-12 gap-4 p-4 h-[calc(100vh-120px)]">
        {/* 左侧：圆桌和玩家 */}
        <div className="col-span-8 bg-dark-800/30 rounded-lg p-4">
          <CircleTable players={state.players} currentSpeakerId={state.currentSpeaker || undefined} />
        </div>

        {/* 右侧：信息面板 */}
        <div className="col-span-4 space-y-4">
          {/* 你的角色 */}
          {userPlayer && (
            <div className="bg-dark-800/50 rounded-lg p-4">
              <h3 className="text-white font-semibold mb-2">你的身份</h3>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-primary-600 flex items-center justify-center text-white font-bold">
                  {userPlayer.seatNumber}
                </div>
                <div>
                  <div className="text-white font-semibold">{getRoleName(userPlayer.role)}</div>
                  <div className="text-gray-400 text-sm">
                    {userPlayer.camp === 'werewolf' ? '狼人阵营' : '好人阵营'}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 游戏日志 */}
          <GameLog logs={logs} className="h-64" />

          {/* 夜间行动面板 */}
          {state.phase === 'night' && state.nightPhase && state.nightPhase !== 'done' && userPlayer && userPlayer.isAlive && (
            <NightPanel
              userPlayer={userPlayer}
              players={state.players}
              nightPhase={state.nightPhase}
              onAction={handleNightAction}
              onWerewolfChat={handleWerewolfChat}
              werewolfMessages={werewolfChat}
            />
          )}
          
          {/* 夜晚结束等待提示 */}
          {state.phase === 'night' && state.nightPhase === 'done' && userPlayer && userPlayer.isAlive && (
            <div className="bg-dark-800/50 rounded-lg p-6 text-center">
              <div className="text-4xl mb-3">✨</div>
              <p className="text-white font-semibold">夜晚结束</p>
              <p className="text-gray-400 text-sm mt-2">即将进入白天...</p>
            </div>
          )}
          
          {/* 警长竞选报名阶段 */}
          {state.phase === 'sheriff_election' && userPlayer && (
            <div className="bg-dark-800/50 rounded-lg p-6">
              <div className="text-center mb-4">
                <div className="text-4xl mb-3">👑</div>
                <h3 className="text-white font-bold text-xl mb-3">警长竞选</h3>
                <p className="text-gray-400 text-sm mb-2">
                  是否参与警长竞选？
                </p>
                {state.sheriffCandidates && state.sheriffCandidates.length > 0 && (
                  <p className="text-gray-500 text-xs">
                    当前已有 {state.sheriffCandidates.length} 位玩家参与竞选
                  </p>
                )}
              </div>
              
              {!state.sheriffCandidates?.includes(userPlayer?.id || '') ? (
                <div className="space-y-3">
                  <Button
                    onClick={async () => {
                      if (!userPlayer) return
                      console.log('👑 [Sheriff] 用户点击参与竞选')
                      
                      try {
                        const response = await fetch(`/api/game/${matchId}/action`, {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            type: 'JOIN_SHERIFF_ELECTION',
                            playerId: userPlayer?.id || '',
                          }),
                        })
                        
                        const data = await response.json()
                        if (data.success) {
                          console.log('👑 [Sheriff] 加入竞选成功，当前候选人:', data.data.sheriffCandidates.length)
                          setState(data.data)
                        } else {
                          console.error('👑 [Sheriff] 加入竞选失败:', data.error)
                        }
                      } catch (error) {
                        console.error('👑 [Sheriff] 加入竞选异常:', error)
                      }
                    }}
                    variant="primary"
                    size="lg"
                    className="w-full"
                  >
                    参与竞选
                  </Button>
                  <button
                    onClick={() => {
                      console.log('👑 [Sheriff] 用户选择放弃竞选')
                    }}
                    className="w-full bg-dark-700 hover:bg-dark-600 text-gray-300 py-2 rounded-lg transition-colors text-sm"
                  >
                    放弃竞选
                  </button>
                </div>
              ) : (
                <div className="text-center">
                  <div className="text-green-400 font-semibold mb-2">✓ 你已加入竞选</div>
                  <p className="text-gray-400 text-sm mb-4">等待竞选报名结束...</p>
                  <button
                    onClick={async () => {
                      console.log('👑 [Sheriff] 用户退出竞选')
                      
                      try {
                        const response = await fetch(`/api/game/${matchId}/action`, {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            type: 'QUIT_SHERIFF_ELECTION',
                            playerId: userPlayer?.id || '',
                          }),
                        })
                        
                        const data = await response.json()
                        if (data.success) {
                          console.log('👑 [Sheriff] 退出竞选成功')
                          setState(data.data)
                        }
                      } catch (error) {
                        console.error('👑 [Sheriff] 退出竞选失败:', error)
                      }
                    }}
                    className="bg-red-700 hover:bg-red-600 text-white py-2 px-4 rounded-lg transition-colors text-sm"
                  >
                    退出竞选
                  </button>
                </div>
              )}
            </div>
          )}
          
          
          {/* 警长竞选发言阶段 */}
          {state.phase === 'sheriff_speech' && userPlayer && userPlayer.isAlive && (
            <>
              {state.currentSpeaker === userPlayer.id ? (
                <div className="space-y-3">
                  <div className="bg-yellow-900/20 border border-yellow-600 rounded-lg p-3 mb-3">
                    <p className="text-yellow-400 font-semibold text-center">
                      👑 你的竞选发言
                    </p>
                  </div>
                  <SpeakInput onSpeak={handleSpeak} />
                  <button
                    onClick={async () => {
                      console.log('👑 [Sheriff] 提前结束竞选发言')
                      await handleSpeak('(结束竞选发言)')
                    }}
                    className="w-full py-2 bg-dark-700 hover:bg-dark-600 text-gray-300 rounded-lg transition-colors text-sm border border-dark-600"
                  >
                    ⏭️ 结束竞选发言
                  </button>
                </div>
              ) : (
                <div className="bg-dark-800/50 rounded-lg p-4">
                  <h3 className="text-white font-semibold mb-2">👑 竞选发言阶段</h3>
                  <p className="text-gray-400 text-sm mb-2">
                    当前发言者：
                    {state.players.find(p => p.id === state.currentSpeaker)?.seatNumber}号玩家
                  </p>
                  <p className="text-gray-500 text-xs">
                    已发言：{state.spokenPlayers?.length || 0} / {state.speakOrder?.length || 0} 人
                  </p>
                </div>
              )}
            </>
          )}
          
          {/* 警长投票阶段 */}
          {state.phase === 'sheriff_vote' && userPlayer && userPlayer.isAlive && (
            <>
              {!state.sheriffCandidates?.includes(userPlayer.id) ? (
                <div className="bg-dark-800/50 rounded-lg p-6">
                  <h3 className="text-white text-xl font-bold mb-4">
                    👑 投票选择警长
                  </h3>
                  
                  <div className="grid grid-cols-4 gap-4 mb-6">
                    {state.players
                      .filter(p => state.sheriffCandidates?.includes(p.id))
                      .map(player => (
                        <div
                          key={player.id}
                          onClick={() => {
                            // 投票给该候选人
                            console.log('👑 [Sheriff] 投票给:', player.seatNumber, '号')
                            setHasVotedSheriff(true)
                          }}
                          className={cn(
                            'cursor-pointer transition-all',
                            hasVotedSheriff && 'ring-2 ring-yellow-500'
                          )}
                        >
                          <PlayerCard player={player} />
                        </div>
                      ))}
                  </div>
                </div>
              ) : (
                <div className="bg-dark-800/50 rounded-lg p-6 text-center">
                  <div className="text-4xl mb-3">👑</div>
                  <p className="text-white font-semibold">你是候选人</p>
                  <p className="text-gray-400 text-sm mt-2">等待其他玩家投票...</p>
                </div>
              )}
            </>
          )}
          
          {/* 白天阶段提示 */}
          {state.phase === 'day' && (
            <div className="bg-dark-800/50 rounded-lg p-4">
              <h3 className="text-white font-semibold mb-3">☀️ 天亮了</h3>
              
              {/* 显示昨晚死亡信息 */}
              {state.deadThisNight && state.deadThisNight.length > 0 ? (
                <div className="space-y-2">
                  <p className="text-red-400 font-semibold">昨夜死亡玩家：</p>
                  {state.deadThisNight.map(playerId => {
                    const deadPlayer = state.players.find(p => p.id === playerId)
                    return deadPlayer ? (
                      <div key={playerId} className="bg-red-900/20 border border-red-700 rounded p-2">
                        <span className="text-white">
                          {deadPlayer.seatNumber}号玩家 ({deadPlayer.name}) 💀
                        </span>
                      </div>
                    ) : null
                  })}
                </div>
              ) : (
                <p className="text-green-400">
                  ✨ 昨夜平安无事
                </p>
              )}
              
              <p className="text-gray-400 text-sm mt-3">
                即将开始发言阶段...
              </p>
            </div>
          )}

           {/* 发言输入 - 只有存活的当前发言者才能发言 */}
          {state.phase === 'speak' && userPlayer && userPlayer.isAlive && (
            <>
              {state.currentSpeaker === userPlayer.id ? (
                <div className="space-y-3">
                  <SpeakInput onSpeak={handleSpeak} />
                  
                  {/* 提前结束发言按钮 */}
                  <button
                    onClick={() => handleSpeak('(结束发言)')}
                    className="w-full py-2 bg-dark-700 hover:bg-dark-600 text-gray-300 rounded-lg transition-colors text-sm border border-dark-600"
                  >
                    ⏭️ 提前结束发言
                  </button>
                </div>
              ) : (
                <div className="bg-dark-800/50 rounded-lg p-4">
                  <h3 className="text-white font-semibold mb-2">💬 发言阶段</h3>
                  <p className="text-gray-400 text-sm mb-2">
                    当前发言者：
                    {state.players.find(p => p.id === state.currentSpeaker)?.seatNumber}号玩家
                  </p>
                  <p className="text-gray-500 text-xs">
                    已发言：{state.spokenPlayers?.length || 0} 人
                  </p>
                  <p className="text-gray-400 text-xs mt-2">
                    ⏳ 等待该玩家发言或时间结束...
                  </p>
                </div>
              )}
            </>
          )}
          
          {/* 死亡玩家在发言阶段的提示 */}
          {state.phase === 'speak' && userPlayer && !userPlayer.isAlive && (
            <div className="bg-dark-800/50 rounded-lg p-6 text-center">
              <div className="text-4xl mb-3">💀</div>
              <p className="text-gray-300 font-semibold">你已出局</p>
              <p className="text-gray-500 text-sm mt-2">无法参与发言</p>
              <p className="text-gray-400 text-xs mt-3">
                观战中...
              </p>
            </div>
          )}

          {/* 投票面板 - 只有存活玩家才能投票 */}
          {state.phase === 'vote' && userPlayer && userPlayer.isAlive && (
            <VotePanel
              players={state.players}
              currentUserId={userPlayer.id}
              hasVoted={hasVoted}
              onVote={handleVote}
            />
          )}
          
          {/* 死亡玩家在投票阶段的提示 */}
          {state.phase === 'vote' && userPlayer && !userPlayer.isAlive && (
            <div className="bg-dark-800/50 rounded-lg p-6 text-center">
              <div className="text-4xl mb-3">💀</div>
              <p className="text-gray-300 font-semibold">你已出局</p>
              <p className="text-gray-500 text-sm mt-2">无法参与投票</p>
              <p className="text-gray-400 text-xs mt-3">
                等待其他玩家投票结束...
              </p>
            </div>
          )}
          
          {/* 遗言阶段 */}
          {state.phase === 'last_words' && userPlayer && (
            <>
              {state.eliminatedPlayer === userPlayer.id ? (
                <div className="space-y-3">
                  <div className="bg-red-900/20 border border-red-600 rounded-lg p-3 mb-3">
                    <p className="text-red-400 font-semibold text-center">
                      💬 你被放逐了，请留下遗言
                    </p>
                  </div>
                  <SpeakInput 
                    onSpeak={async (message) => {
                      console.log('💬 [LastWords] 用户发表遗言:', message)
                      
                      try {
                        const response = await fetch(`/api/game/${matchId}/action`, {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            type: 'LAST_WORDS',
                            playerId: userPlayer.id,
                            message,
                          }),
                        })
                        
                        const data = await response.json()
                        if (data.success) {
                          setLogs((prev) => [
                            ...prev,
                            {
                              id: `last-words-${userPlayer.id}-${Date.now()}`,
                              type: 'speak' as const,
                              playerId: userPlayer.id,
                              playerName: userPlayer.name,
                              seatNumber: userPlayer.seatNumber,
                              message: `[遗言] ${message}`,
                              timestamp: Date.now(),
                              isUser: true,
                            },
                          ])
                          
                          // 遗言结束后自动推进
                          setTimeout(() => advancePhase(), 2000)
                        }
                      } catch (error) {
                        console.error('💬 [LastWords] 遗言失败:', error)
                      }
                    }}
                    placeholder="请输入你的遗言..."
                  />
                  <button
                    onClick={async () => {
                      console.log('💬 [LastWords] 用户放弃遗言')
                      
                      try {
                        const response = await fetch(`/api/game/${matchId}/action`, {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            type: 'LAST_WORDS',
                            playerId: userPlayer.id,
                            message: '(放弃遗言)',
                          }),
                        })
                        
                        const data = await response.json()
                        if (data.success) {
                          setTimeout(() => advancePhase(), 2000)
                        }
                      } catch (error) {
                        console.error('💬 [LastWords] 放弃遗言失败:', error)
                      }
                    }}
                    className="w-full py-2 bg-dark-700 hover:bg-dark-600 text-gray-300 rounded-lg transition-colors text-sm border border-dark-600"
                  >
                    ⏭️ 放弃遗言
                  </button>
                </div>
              ) : (
                <div className="bg-dark-800/50 rounded-lg p-4">
                  <h3 className="text-white font-semibold mb-2">💬 遗言阶段</h3>
                  <p className="text-gray-400 text-sm">
                    {state.players.find(p => p.id === state.eliminatedPlayer)?.seatNumber}号玩家正在留遗言...
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </main>
  )
}

// 主页面组件（包装 Suspense）
export default function GamePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-dark-900 flex items-center justify-center">
      <div className="text-white">加载中...</div>
    </div>}>
      <GamePageContent />
    </Suspense>
  )
}

// 辅助函数
function getRoleName(role: Role): string {
  const names: Record<Role, string> = {
    werewolf: '狼人',
    wolf_king: '狼王',
    white_wolf_king: '白狼王',
    seer: '预言家',
    witch: '女巫',
    hunter: '猎人',
    guard: '守卫',
    idiot: '白痴',
    villager: '平民',
  }
  return names[role] || role
}

