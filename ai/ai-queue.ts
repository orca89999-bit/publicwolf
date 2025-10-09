// AI请求队列和超时控制 - L2层
import { AI_CONFIG } from '@/lib/constants'
import { AITimeoutError } from '@/lib/errors'

/**
 * 带超时的AI请求
 */
export async function queueRequest<T>(
  fn: () => Promise<T>,
  timeout: number = AI_CONFIG.SPEECH_TIMEOUT
): Promise<T | null> {
  const requestId = crypto.randomUUID()
  const controller = new AbortController()

  try {
    const result = await Promise.race([
      fn(),
      new Promise<null>((resolve) => {
        setTimeout(() => {
          controller.abort()
          resolve(null)
        }, timeout)
      }),
    ])

    return result
  } catch (error) {
    console.error(`AI请求失败 [${requestId}]:`, error)
    return null
  }
}

/**
 * 批量AI请求(并发控制)
 */
export async function batchRequests<T>(
  requests: Array<() => Promise<T>>,
  concurrency: number = AI_CONFIG.CONCURRENCY
): Promise<Array<T | null>> {
  const results: Array<T | null> = []

  for (let i = 0; i < requests.length; i += concurrency) {
    const batch = requests.slice(i, i + concurrency)
    const batchResults = await Promise.all(batch.map((req) => queueRequest(req)))
    results.push(...batchResults)
  }

  return results
}


