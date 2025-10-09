// Coze API客户端 - L2层

export class CozeClient {
  private apiKey: string
  private botId: string
  private baseUrl: string

  constructor() {
    this.apiKey = process.env.COZE_API_KEY!
    this.botId = process.env.COZE_BOT_ID!
    this.baseUrl = process.env.COZE_API_BASE || 'https://api.coze.com'
  }

  /**
   * 发送聊天请求
   */
  async chat(messages: Array<{ role: string; content: string }>): Promise<string> {
    try {
      const response = await fetch(`${this.baseUrl}/v1/chat`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          bot_id: this.botId,
          messages,
          stream: false,
        }),
      })

      if (!response.ok) {
        throw new Error(`Coze API error: ${response.statusText}`)
      }

      const data = await response.json()
      return data.choices?.[0]?.message?.content || ''
    } catch (error) {
      console.error('Coze API error:', error)
      throw error
    }
  }
}

// 导出单例
export const cozeClient = new CozeClient()


