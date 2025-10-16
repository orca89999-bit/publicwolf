// 创建游戏API - L3层
import { NextRequest, NextResponse } from 'next/server'
import { CreateGameRequestSchema } from '@/lib/validation'
import { generateId, shuffle, randomPick } from '@/lib/utils'
import { formatErrorResponse } from '@/lib/errors'
import { createMatch } from '@/db/game-repo'
import { setGameState, getGameState } from '@/db/redis'
import { getAvailableAgents } from '@/ai/ai-config'
import { ROLE_INFO } from '@/types/role'
import type { GameState } from '@/types/game'
import type { Player } from '@/types/player'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    console.log('创建游戏请求:', body)
    
    const validated = CreateGameRequestSchema.parse(body)
    const { config, userId } = validated

    console.log('玩家配置:', config)

    // 创建角色池
    const rolePool: string[] = []
    Object.entries(config.roles).forEach(([role, count]) => {
      for (let i = 0; i < count; i++) {
        rolePool.push(role)
      }
    })

    console.log('角色池:', rolePool)

    // 随机打乱角色
    const shuffledRoles = shuffle(rolePool)
    console.log('随机角色:', shuffledRoles)

    // 获取可用的AI智能体
    const availableAgents = getAvailableAgents()
    console.log(`✅ 可用AI智能体数量: ${availableAgents.length}`)
    
    // 创建玩家列表（先不生成ID，等数据库创建后再添加）
    const players: Player[] = []
    const playerData: any[] = []
    let aiPlayerIndex = 0
    
    for (let i = 0; i < config.playerCount; i++) {
      const seatNumber = i + 1
      const role = shuffledRoles[i] as any
      const roleInfo = ROLE_INFO[role]
      const isUser = i === 0 // 第一个位置是用户
      
      let aiAgentId: string | undefined
      let playerName = '你'
      
      if (!isUser) {
        // 为AI玩家分配智能体
        if (aiPlayerIndex < availableAgents.length) {
          const agent = availableAgents[aiPlayerIndex]
          aiAgentId = agent.id
          playerName = agent.name
          aiPlayerIndex++
        } else {
          // 如果智能体不够，使用默认ID
          aiAgentId = `ai-${seatNumber}`
          playerName = `${seatNumber}号玩家`
        }
      }
      
      const playerForDb = {
        seatNumber,
        role,
        camp: roleInfo.camp,
        isAlive: true,
        isSheriff: false,
        isAi: !isUser,
        aiAgentId,
        userId: isUser ? userId || 'user-1' : undefined,
        name: playerName,
        avatar: undefined,
      }
      
      playerData.push(playerForDb)
    }

    // 创建数据库记录并获取matchId
    const match = await createMatch(config, playerData)
    const matchId = match.id
    
    console.log('✅ 游戏ID:', matchId)
    
    // 使用数据库返回的玩家数据（包含真实ID）
    if (match.players && match.players.length > 0) {
      // 使用数据库中的玩家数据
      match.players.forEach((dbPlayer: any) => {
        const player: Player = {
          id: dbPlayer.id,
          seatNumber: dbPlayer.seatNumber,
          role: dbPlayer.role,
          camp: dbPlayer.camp,
          isAlive: dbPlayer.isAlive,
          isSheriff: dbPlayer.isSheriff,
          isAi: dbPlayer.isAi,
          aiAgentId: dbPlayer.aiAgentId,
          userId: dbPlayer.userId,
          name: dbPlayer.name,
          avatar: dbPlayer.avatar,
        }
        players.push(player)
      })
    } else {
      // 本地模式降级处理
      playerData.forEach((pd, i) => {
        players.push({
          ...pd,
          id: generateId('player'),
        } as Player)
      })
    }

    // 初始化游戏状态
    const gameState: GameState = {
      matchId,
      phase: 'night',
      dayNumber: 1,
      currentSpeaker: null,
      speakOrder: [],
      spokenPlayers: [],
      nightPhase: 'werewolf', // 夜晚从狼人开始
      nightCompletedRoles: [],
      players,
      playerStates: {},
      sheriff: null,
      sheriffCandidates: [],
      sheriffVotes: {},
      deadPlayers: [],
      deadThisNight: [],
      votes: {},
      voteRound: 0,
      nightActions: [],
      config,
      winner: null,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }

    // 保存到Redis
    console.log('📝 准备保存游戏状态到Redis, matchId:', matchId)
    console.log('📝 游戏状态预览:', {
      matchId: gameState.matchId,
      phase: gameState.phase,
      playerCount: gameState.players.length,
    })
    
    await setGameState(matchId, gameState)
    console.log('✅ 游戏状态已保存到Redis:', matchId)
    
    // 验证保存是否成功
    const savedState = await getGameState(matchId)
    if (savedState) {
      console.log('✅ Redis保存验证成功, 找到游戏状态')
    } else {
      console.error('❌ Redis保存验证失败, 未找到游戏状态!')
    }

    const response = {
      success: true,
      data: {
        matchId,
        players,
        userSeatNumber: 1,
        userRole: players[0].role,
      },
    }

    console.log('返回响应:', response)

    return NextResponse.json(response)
  } catch (error) {
    console.error('❌ 创建游戏失败:', error)
    return NextResponse.json(formatErrorResponse(error), { status: 400 })
  }
}

