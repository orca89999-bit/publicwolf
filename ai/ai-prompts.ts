// AI提示词模板 - L1层
import type { Role } from '@/types/role'

export const SYSTEM_PROMPT = `你是一个经验丰富的狼人杀玩家。
你需要根据自己的身份和当前局势做出合理的决策。
你的发言要自然、逻辑清晰，像真人玩家一样。
请严格按照游戏规则行动，不要暴露不该暴露的信息。`

export function buildSpeechPrompt(
  role: Role,
  camp: string,
  dayNumber: number,
  phase: string,
  knownInfo: string[]
): string {
  return `
你的身份是：${role}
你的阵营是：${camp}
当前是第${dayNumber}天，${phase}阶段

已知信息：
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
  knownInfo: string[]
): string {
  return `
你的身份是：${role}
你的阵营是：${camp}

存活玩家：
${alivePlayers.map((p) => `${p.seatNumber}号位`).join('、')}

已知信息：
${knownInfo.map((info) => `- ${info}`).join('\n')}

请根据当前局势，选择一个你要投票的玩家。
直接返回座位号（只返回数字），例如：3
`.trim()
}


