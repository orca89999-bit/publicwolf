// Pusher客户端Hook
'use client'

import { useEffect, useState, useCallback } from 'react'
import PusherJS, { Channel } from 'pusher-js'

interface UsePusherOptions {
  authEndpoint?: string
}

/**
 * Pusher连接Hook
 */
export function usePusher(channelName: string, options: UsePusherOptions = {}) {
  const [pusher, setPusher] = useState<PusherJS | null>(null)
  const [channel, setChannel] = useState<Channel | null>(null)
  const [isConnected, setIsConnected] = useState(false)

  useEffect(() => {
    // 检查环境变量
    const key = process.env.NEXT_PUBLIC_PUSHER_KEY
    const cluster = process.env.NEXT_PUBLIC_PUSHER_CLUSTER

    if (!key || !cluster) {
      console.warn('Pusher配置缺失，实时功能不可用')
      return
    }

    // 创建Pusher实例
    const pusherInstance = new PusherJS(key, {
      cluster,
      authEndpoint: options.authEndpoint || '/api/pusher/auth',
    })

    pusherInstance.connection.bind('connected', () => {
      setIsConnected(true)
      console.log('Pusher已连接')
    })

    pusherInstance.connection.bind('disconnected', () => {
      setIsConnected(false)
      console.log('Pusher已断开')
    })

    setPusher(pusherInstance)

    // 订阅频道
    const ch = pusherInstance.subscribe(channelName)
    setChannel(ch)

    return () => {
      ch.unbind_all()
      pusherInstance.unsubscribe(channelName)
      pusherInstance.disconnect()
    }
  }, [channelName, options.authEndpoint])

  const bind = useCallback(
    (eventName: string, callback: (data: any) => void) => {
      if (channel) {
        channel.bind(eventName, callback)
      }
    },
    [channel]
  )

  const unbind = useCallback(
    (eventName: string, callback?: (data: any) => void) => {
      if (channel) {
        channel.unbind(eventName, callback)
      }
    },
    [channel]
  )

  return {
    pusher,
    channel,
    isConnected,
    bind,
    unbind,
  }
}


