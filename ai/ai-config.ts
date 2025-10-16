// AI智能体配置 - 支持多个虚拟玩家
// 每个玩家对应一个Coze智能体

export interface AIAgentConfig {
  id: string          // 智能体唯一ID（用于游戏中识别）
  name: string        // 智能体名称
  botId: string       // Coze Bot ID
  description: string // 智能体描述
  personality?: string // 性格特点（可选）
}

/**
 * 从环境变量加载AI智能体配置
 * 
 * 环境变量格式：
 * COZE_API_KEY=你的api_key
 * COZE_AGENTS=json数组字符串
 * 
 * COZE_AGENTS示例：
 * [
 *   {"id":"agent-1","name":"玩家1号","botId":"7389xxx","description":"谨慎型"},
 *   {"id":"agent-2","name":"玩家2号","botId":"7389xxx","description":"激进型"}
 * ]
 */
export function loadAIAgents(): AIAgentConfig[] {
  // 从环境变量读取
  const agentsJson = process.env.COZE_AGENTS
  
  if (!agentsJson) {
    console.warn('⚠️  未配置 COZE_AGENTS 环境变量，AI玩家将不可用')
    return []
  }

  try {
    const agents = JSON.parse(agentsJson) as AIAgentConfig[]
    console.log(`✅ 加载了 ${agents.length} 个AI智能体`)
    return agents
  } catch (error) {
    console.error('❌ 解析 COZE_AGENTS 失败:', error)
    return []
  }
}

/**
 * 获取指定ID的智能体配置
 */
export function getAgentById(agentId: string): AIAgentConfig | null {
  const agents = loadAIAgents()
  return agents.find(a => a.id === agentId) || null
}

/**
 * 获取可用的智能体列表（用于创建游戏时选择）
 */
export function getAvailableAgents(): AIAgentConfig[] {
  return loadAIAgents()
}

