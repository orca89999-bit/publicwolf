// Pusher服务端 - L2层
import Pusher from 'pusher'

// 初始化Pusher实例
export const pusher = new Pusher({
  appId: process.env.PUSHER_APP_ID!,
  key: process.env.NEXT_PUBLIC_PUSHER_KEY!,
  secret: process.env.PUSHER_SECRET!,
  cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
  useTLS: true,
})

/**
 * 触发单个事件
 */
export async function triggerEvent(
  channel: string,
  event: string,
  data: unknown
): Promise<void> {
  try {
    await pusher.trigger(channel, event, data)
  } catch (error) {
    console.error('Pusher trigger error:', error)
    throw error
  }
}

/**
 * 批量触发事件
 */
export async function triggerBatch(
  events: Array<{ channel: string; event: string; data: unknown }>
): Promise<void> {
  try {
    await pusher.triggerBatch(events.map(e => ({
      channel: e.channel,
      name: e.event,
      data: e.data,
    })))
  } catch (error) {
    console.error('Pusher batch trigger error:', error)
    throw error
  }
}

/**
 * 授权私有频道
 */
export function authorizeChannel(socketId: string, channel: string, data?: any) {
  return pusher.authorizeChannel(socketId, channel, data)
}


