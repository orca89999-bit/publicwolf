// 创建游戏API - L3层
import { NextRequest, NextResponse } from 'next/server'
import { CreateGameRequestSchema } from '@/lib/validation'
import { generateId, shuffle, randomPick } from '@/lib/utils'
import { formatErrorResponse } from '@/lib/errors'
import { createMatch } from '@/db/game-repo'
import { setGameState } from '@/db/redis'
import { ROLE_INFO } from '@/types/role'
import type { GameState } from '@/types/game'
import type { Player } from '@/types/player'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    console.log('创建游戏请求:', body)
    
    const validated = CreateGameRequestSchema.parse(body)

    const matchId = generateId('match')
    const { config, userId } = validated

    console.log('游戏ID:', matchId)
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

    // 创建玩家列表
    const players: Player[] = []
    const playerData: any[] = []
    
    for (let i = 0; i < config.playerCount; i++) {
      const seatNumber = i + 1
      const role = shuffledRoles[i] as any
      const roleInfo = ROLE_INFO[role]
      const isUser = i === 0 // 第一个位置是用户
      
      const player: Player = {
        id: generateId('player'),
        seatNumber,
        role,
        camp: roleInfo.camp,
        isAlive: true,
        isSheriff: false,
        isAi: !isUser,
        aiAgentId: !isUser ? `ai-${seatNumber}` : undefined,
        userId: isUser ? userId || 'user-1' : undefined,
        name: isUser ? '你' : `${seatNumber}号玩家`,
        avatar: undefined,
      }
      
      players.push(player)
      playerData.push({
        id: player.id,
        seatNumber: player.seatNumber,
        role: player.role,
        camp: player.camp,
        isAlive: player.isAlive,
        isSheriff: player.isSheriff,
        isAi: player.isAi,
        aiAgentId: player.aiAgentId,
        userId: player.userId,
        name: player.name,
        avatar: player.avatar,
      })
    }

    // 创建数据库记录
    await createMatch(config, playerData)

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
    await setGameState(matchId, gameState)
    console.log('✅ 游戏状态已保存:', matchId)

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

