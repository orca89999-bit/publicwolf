// Pusher频道认证API - L3层
import { NextRequest, NextResponse } from 'next/server'
import { authorizeChannel } from '@/realtime/pusher-server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { socket_id, channel_name } = body

    if (!socket_id || !channel_name) {
      return NextResponse.json(
        { error: 'Missing socket_id or channel_name' },
        { status: 400 }
      )
    }

    // 简化版：直接授权所有频道
    // 生产环境应该验证用户权限
    const auth = authorizeChannel(socket_id, channel_name)

    return NextResponse.json(auth)
  } catch (error) {
    console.error('Pusher认证失败:', error)
    return NextResponse.json({ error: 'Authentication failed' }, { status: 401 })
  }
}


