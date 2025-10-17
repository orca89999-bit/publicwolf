// Coze API客户端 - L2层
// 支持多个智能体

export class CozeClient {
  private apiKey: string
  private baseUrl: string

  constructor() {
    this.apiKey = process.env.COZE_API_KEY || ''
    this.baseUrl = process.env.COZE_API_BASE || 'https://api.coze.cn'
    
    if (!this.apiKey) {
      console.warn('⚠️  COZE_API_KEY 未配置，AI功能将不可用')
    }
  }

  /**
   * 发送聊天请求（支持异步轮询）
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

    // 合并所有消息内容（Coze智能体有自己的Persona，不需要额外的system消息）
    const systemMsg = messages.find(m => m.role === 'system')?.content
    const userMsg = messages.find(m => m.role === 'user')?.content || ''
    
    // 合并消息：如果有system消息，添加到user消息前面
    const fullMessage = systemMsg ? `${systemMsg}\n\n${userMsg}` : userMsg
    
    try {
      // Coze API v3 标准格式
      const requestBody = {
        bot_id: botId,
        user_id: 'werewolf-game-user',
        stream: false,
        auto_save_history: true,
        additional_messages: [
          {
            role: 'user',
            content: fullMessage,
            content_type: 'text'
          }
        ]
      }

      console.log('🔍 Coze请求详情:', {
        url: `${this.baseUrl}/v3/chat`,
        botId: botId,
        messageLength: fullMessage.length,
        preview: fullMessage.substring(0, 200) + '...'
      })

      // 1. 创建会话
      const response = await fetch(`${this.baseUrl}/v3/chat`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      })

      const responseText = await response.text()
      console.log('🔍 Coze创建会话响应:', responseText.substring(0, 500))

      if (!response.ok) {
        throw new Error(`Coze API error (${response.status}): ${responseText}`)
      }

      const data = JSON.parse(responseText)
      
      // 检查返回码
      if (data.code !== 0 && data.code !== '0') {
        throw new Error(`Coze API返回错误: ${data.msg || responseText}`)
      }

      // 2. 如果是异步模式，轮询获取结果
      if (data.data?.status === 'in_progress' || data.data?.status === 'created') {
        const conversationId = data.data.conversation_id
        const chatId = data.data.id
        
        console.log('⏳ Coze异步任务创建，开始轮询...', { conversationId, chatId })
        
        // 轮询获取结果（最多轮询30次，每次间隔1秒）
        const content = await this.pollChatResult(conversationId, chatId, 30)
        return content
      }

      // 3. 同步模式：直接从响应中提取内容
      let content = ''
      
      if (data.data?.messages && Array.isArray(data.data.messages)) {
        const assistantMsg = data.data.messages.find((m: any) => 
          m.role === 'assistant' && m.type === 'answer'
        )
        if (assistantMsg?.content) {
          content = assistantMsg.content
        }
      }
      
      if (!content && data.data?.content) {
        content = data.data.content
      }
      
      if (!content && data.messages && Array.isArray(data.messages)) {
        const assistantMsg = data.messages.find((m: any) => m.role === 'assistant')
        if (assistantMsg?.content) {
          content = assistantMsg.content
        }
      }

      if (!content) {
        console.warn('⚠️  Coze返回了空内容，完整响应:', data)
        throw new Error('Coze返回了空内容')
      }

      console.log('✅ Coze返回内容:', content.substring(0, 100) + '...')
      return content
      
    } catch (error) {
      console.error('❌ Coze API调用失败:', error)
      throw error
    }
  }

  /**
   * 从Coze响应中提取纯净的文本内容
   */
  private extractCleanContent(rawContent: string): string {
    let content = rawContent
    
    try {
      // 1. 尝试作为JSON解析
      if (content.startsWith('{') || content.startsWith('[')) {
        const parsed = JSON.parse(content)
        
        if (typeof parsed === 'object' && parsed !== null) {
          content = parsed.content || parsed.text || parsed.answer || parsed.message || content
          
          if (typeof content === 'object') {
            content = JSON.stringify(content)
          }
        }
      }
    } catch (e) {
      // JSON解析失败，继续处理
    }
    
    // 2. 清理过度转义
    if (typeof content === 'string') {
      let previousContent = ''
      while (previousContent !== content) {
        previousContent = content
        content = content.replace(/\\"/g, '"')
        content = content.replace(/\\\\/g, '\\')
      }
      
      content = content.replace(/\\n/g, '\n')
      content = content.replace(/\\r/g, '\r')
      content = content.replace(/\\t/g, '\t')
    }
    
    // 3. 如果内容仍然看起来像JSON，再次尝试解析
    if (typeof content === 'string' && content.trim().startsWith('{')) {
      try {
        const parsed = JSON.parse(content)
        if (typeof parsed === 'object' && parsed !== null) {
          content = parsed.content || parsed.text || parsed.answer || parsed.message || content
        }
      } catch (e) {
        // 保持当前内容
      }
    }
    
    return typeof content === 'string' ? content.trim() : String(content)
  }

  /**
   * 轮询获取聊天结果
   */
  private async pollChatResult(
    conversationId: string,
    chatId: string,
    maxAttempts: number = 30
  ): Promise<string> {
    for (let i = 0; i < maxAttempts; i++) {
      // 等待1秒
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      console.log(`🔄 轮询第${i + 1}次，查询聊天状态...`)
      
      try {
        // 先检查会话状态
        const statusUrl = `${this.baseUrl}/v3/chat/retrieve?conversation_id=${conversationId}&chat_id=${chatId}`
        const statusResponse = await fetch(statusUrl, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
        })

        if (statusResponse.ok) {
          const statusData = JSON.parse(await statusResponse.text())
          if (statusData.data?.status) {
            console.log(`   会话状态: ${statusData.data.status}`)
            
            // 如果还在进行中，继续等待
            if (statusData.data.status === 'in_progress' || statusData.data.status === 'created') {
              console.log(`   ⏳ AI还在思考中，继续等待...`)
              continue
            }
          }
        }
        
        // 查询聊天消息
        const url = `${this.baseUrl}/v3/chat/message/list?conversation_id=${conversationId}&chat_id=${chatId}`
        const response = await fetch(url, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
        })

        const responseText = await response.text()
        
        if (!response.ok) {
          console.warn(`轮询失败 (${response.status}):`, responseText)
          continue
        }

        const data = JSON.parse(responseText)
        
        if (data.code !== 0 && data.code !== '0') {
          console.warn('轮询返回错误:', data.msg)
          continue
        }

        // 查找助手的回复
        if (data.data && Array.isArray(data.data)) {
          console.log(`📝 收到 ${data.data.length} 条消息`)
          
          // 过滤掉技术消息，只保留真正的回复
          const validMessages = data.data.filter((m: any) => {
            // 跳过知识库检索结果
            if (m.type === 'knowledge_recall' || m.type === 'tool_response') {
              console.log('  ⏭️  跳过技术消息:', m.type)
              return false
            }
            
            // 如果content是JSON且包含msg_type，可能是技术消息
            if (typeof m.content === 'string' && m.content.includes('"msg_type"')) {
              try {
                const parsed = JSON.parse(m.content)
                if (parsed.msg_type === 'knowledge_recall') {
                  console.log('  ⏭️  跳过知识库检索消息')
                  return false
                }
              } catch (e) {
                // 不是JSON，继续处理
              }
            }
            
            return m.role === 'assistant' && m.content
          })
          
          console.log(`✅ 过滤后剩余 ${validMessages.length} 条有效消息`)
          
          // 优先找 type=answer 的消息
          let assistantMsg = validMessages.find((m: any) => m.type === 'answer')
          
          // 如果没找到answer类型，找其他assistant消息
          if (!assistantMsg && validMessages.length > 0) {
            assistantMsg = validMessages[validMessages.length - 1]
            console.log('⚠️  未找到type=answer，使用最后一条消息')
          }
          
          if (assistantMsg && assistantMsg.content) {
            console.log('🔍 找到有效消息:', {
              type: assistantMsg.type,
              contentLength: assistantMsg.content.length,
              preview: assistantMsg.content.substring(0, 100)
            })
            
            let finalContent = this.extractCleanContent(assistantMsg.content)
            
            // 检查内容是否完整（至少20个字符）
            if (finalContent.length < 20) {
              console.log(`⚠️  内容过短 (${finalContent.length}字)，可能未完成，继续等待...`)
              continue
            }
            
            console.log('✅ 最终发言内容 (长度:', finalContent.length, '):', finalContent)
            return finalContent
          } else {
            console.log('⚠️  未找到有效的assistant消息')
          }
        }
        
        console.log(`⏳ 第${i + 1}次轮询未获取到结果，继续等待...`)
        
      } catch (error) {
        console.warn(`轮询出错:`, error)
        continue
      }
    }
    
    throw new Error('Coze响应超时：轮询次数已达上限')
  }
}

// 导出单例
export const cozeClient = new CozeClient()
