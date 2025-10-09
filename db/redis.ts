// Vercel KV (Redis) 客户端 - L2层
import type { GameState } from '@/types/game'
import { REDIS_KEYS, REDIS_TTL } from '@/lib/constants'

// 本地开发模式：使用全局内存存储（绕过Serverless限制）
const globalForCache = globalThis as unknown as {
  gameCache: Map<string, string> | undefined
}

const localCache = globalForCache.gameCache ?? new Map<string, string>()
if (!globalForCache.gameCache) {
  globalForCache.gameCache = localCache
}

const isLocalMode = !process.env.KV_REST_API_URL

if (isLocalMode) {
  console.log('🔧 Redis运行在本地内存模式')
}

/**
 * 获取KV客户端
 */
async function getKV() {
  if (isLocalMode) {
    return null // 本地模式使用内存
  }
  
  try {
    const { kv } = await import('@vercel/kv')
    return kv
  } catch (error) {
    console.warn('KV客户端加载失败，使用本地模式')
    return null
  }
}

/**
 * 获取游戏状态
 */
export async function getGameState(matchId: string): Promise<GameState | null> {
  try {
    const key = REDIS_KEYS.GAME_STATE(matchId)
    
    const kvClient = await getKV()
    if (!kvClient) {
      // 本地模式
      console.log('🔍 [本地模式] 查找游戏状态, key:', key)
      console.log('   当前缓存大小:', localCache.size)
      console.log('   所有keys:', Array.from(localCache.keys()))
      
      const data = localCache.get(key)
      if (data) {
        console.log('✅ 找到游戏状态')
        return JSON.parse(data)
      } else {
        console.log('❌ 未找到游戏状态')
        return null
      }
    }
    
    // Vercel KV会自动反序列化JSON，直接获取对象
    const data = await kvClient.get<GameState>(key)
    return data
  } catch (error) {
    console.error('获取游戏状态失败:', error)
    return null
  }
}

/**
 * 设置游戏状态
 */
export async function setGameState(matchId: string, state: GameState): Promise<void> {
  try {
    const key = REDIS_KEYS.GAME_STATE(matchId)
    
    const kvClient = await getKV()
    if (!kvClient) {
      // 本地模式
      localCache.set(key, JSON.stringify(state))
      console.log('✅ [本地模式] 游戏状态已保存到内存, key:', key)
      console.log('   当前缓存大小:', localCache.size)
      return
    }
    
    // Vercel KV会自动序列化对象，直接传入对象即可
    await kvClient.set(key, state, { ex: REDIS_TTL.GAME_STATE })
    console.log('✅ [Vercel KV] 游戏状态已保存, key:', key)
  } catch (error) {
    console.error('设置游戏状态失败:', error)
    throw error
  }
}

/**
 * 删除游戏状态
 */
export async function deleteGameState(matchId: string): Promise<void> {
  try {
    const key = REDIS_KEYS.GAME_STATE(matchId)
    
    const kvClient = await getKV()
    if (!kvClient) {
      // 本地模式
      localCache.delete(key)
      return
    }
    
    await kvClient.del(key)
  } catch (error) {
    console.error('删除游戏状态失败:', error)
  }
}

/**
 * 获取游戏投票数据
 */
export async function getGameVotes(matchId: string): Promise<Record<string, string>> {
  try {
    const key = REDIS_KEYS.GAME_VOTES(matchId)
    
    const kvClient = await getKV()
    if (!kvClient) {
      // 本地模式
      const data = localCache.get(key)
      return data ? JSON.parse(data) : {}
    }
    
    // Vercel KV会自动反序列化
    const data = await kvClient.get<Record<string, string>>(key)
    return data || {}
  } catch (error) {
    console.error('获取投票数据失败:', error)
    return {}
  }
}

/**
 * 设置游戏投票数据
 */
export async function setGameVotes(
  matchId: string,
  votes: Record<string, string>
): Promise<void> {
  try {
    const key = REDIS_KEYS.GAME_VOTES(matchId)
    
    const kvClient = await getKV()
    if (!kvClient) {
      // 本地模式
      localCache.set(key, JSON.stringify(votes))
      return
    }
    
    // Vercel KV会自动序列化
    await kvClient.set(key, votes, { ex: REDIS_TTL.GAME_VOTES })
  } catch (error) {
    console.error('设置投票数据失败:', error)
    throw error
  }
}

