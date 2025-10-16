// AI提示词模板 - L1层
import type { Role } from '@/types/role'
import type { GameConfig } from '@/types/game'

export const SYSTEM_PROMPT = `你是一个经验丰富的狼人杀玩家。
你需要根据自己的身份和当前局势做出合理的决策。
你的发言要自然、逻辑清晰，像真人玩家一样。
请严格按照游戏规则行动，不要暴露不该暴露的信息。`

/**
 * 构建游戏配置说明（让AI了解本局游戏设定）
 */
export function buildGameConfigInfo(config: GameConfig): string {
  const roleNames: Record<Role, string> = {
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
  
  // 将 Record<Role, number> 转换为列表
  const roleList: string[] = []
  let werewolfCount = 0
  let totalCount = 0
  
  Object.entries(config.roles).forEach(([role, count]) => {
    const typedRole = role as Role
    const roleName = roleNames[typedRole] || role
    if (count > 0) {
      roleList.push(`${roleName}${count > 1 ? `×${count}` : ''}`)
      totalCount += count
      
      // 统计狼人阵营数量
      if (['werewolf', 'wolf_king', 'white_wolf_king'].includes(typedRole)) {
        werewolfCount += count
      }
    }
  })

  const villagerCount = totalCount - werewolfCount

  return `
【本局游戏配置】
- 总人数：${totalCount}人
- 狼人阵营：${werewolfCount}人
- 好人阵营：${villagerCount}人
- 角色配置：${roleList.join('、')}
- 是否有警长：${config.enableSheriff ? '是' : '否'}
`.trim()
}

export function buildSpeechPrompt(
  role: Role,
  camp: string,
  dayNumber: number,
  phase: string,
  knownInfo: string[],
  gameConfig: GameConfig
): string {
  const gameConfigInfo = buildGameConfigInfo(gameConfig)
  
  return `
${gameConfigInfo}

【你的身份信息】
- 身份：${role}
- 阵营：${camp === 'werewolf' ? '狼人' : '好人'}
- 当前：第${dayNumber}天，${phase}阶段

【已知信息】
${knownInfo.map((info) => `- ${info}`).join('\n')}

请根据你的身份和当前局势，发表一段合理的发言（50-150字）。
要求：
1. 符合角色身份逻辑
2. 不要直接暴露身份（除非策略需要）
3. 可以引导其他玩家的投票方向
4. 发言要自然，像真人玩家
5. 只返回发言内容，不要有其他说明
`.trim()
}

export function buildVotePrompt(
  role: Role,
  camp: string,
  alivePlayers: Array<{ id: string; seatNumber: number }>,
  knownInfo: string[],
  gameConfig: GameConfig
): string {
  const gameConfigInfo = buildGameConfigInfo(gameConfig)
  
  return `
${gameConfigInfo}

【你的身份信息】
- 身份：${role}
- 阵营：${camp === 'werewolf' ? '狼人' : '好人'}

【存活玩家】
${alivePlayers.map((p) => `${p.seatNumber}号位`).join('、')}

【已知信息】
${knownInfo.map((info) => `- ${info}`).join('\n')}

请根据当前局势，选择一个你要投票的玩家。
直接返回座位号（只返回数字），例如：3
`.trim()
}


