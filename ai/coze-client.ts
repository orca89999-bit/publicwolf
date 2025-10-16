// Coze API客户端 - L2层
// 支持多个智能体

export class CozeClient {
  private apiKey: string
  private baseUrl: string

  constructor() {
    this.apiKey = process.env.COZE_API_KEY || ''
    this.baseUrl = process.env.COZE_API_BASE || 'https://api.coze.com'
    
    if (!this.apiKey) {
      console.warn('⚠️  COZE_API_KEY 未配置，AI功能将不可用')
    }
  }

  /**
   * 发送聊天请求
   * @param botId - 智能体的Bot ID
   * @param messages - 聊天消息列表
   */
  async chat(
    botId: string, 
    messages: Array<{ role: string; content: string }>
  ): Promise<string> {
    if (!this.apiKey) {
      throw new Error('COZE_API_KEY 未配置')
    }

    if (!botId) {
      throw new Error('Bot ID 不能为空')
    }

    try {
      // Coze API v2 端点
      const response = await fetch(`${this.baseUrl}/open_api/v2/chat`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          bot_id: botId,
          user_id: 'user-' + Date.now(), // Coze 要求提供 user_id
          messages,
          stream: false,
        }),
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Coze API error (${response.status}): ${errorText}`)
      }

      const data = await response.json()
      
      // Coze API v2 响应格式：{ code: 0, msg: "success", data: { messages: [...] } }
      if (data.code !== 0) {
        throw new Error(`Coze API返回错误: ${data.msg || 'Unknown error'}`)
      }
      
      // 从响应的 messages 数组中找到 assistant 的回复
      const responseMessages = data.data?.messages || []
      const assistantMessage = responseMessages.find((m: any) => m.role === 'assistant' && m.type === 'answer')
      
      const content = assistantMessage?.content || ''

      if (!content) {
        console.warn('⚠️  Coze返回了空内容:', JSON.stringify(data))
      }

      return content
    } catch (error) {
      console.error('❌ Coze API调用失败:', error)
      throw error
    }
  }
}

// 导出单例
export const cozeClient = new CozeClient()


