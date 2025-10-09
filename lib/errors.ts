// 错误类型定义 - L1层
import { ERROR_CODES } from './constants'

export class GameError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number = 400
  ) {
    super(message)
    this.name = 'GameError'
  }
}

export class ValidationError extends GameError {
  constructor(message: string) {
    super(message, ERROR_CODES.VALIDATION_ERROR, 400)
    this.name = 'ValidationError'
  }
}

export class InvalidActionError extends GameError {
  constructor(message: string) {
    super(message, ERROR_CODES.INVALID_ACTION, 400)
    this.name = 'InvalidActionError'
  }
}

export class GameNotFoundError extends GameError {
  constructor(matchId: string) {
    super(`游戏 ${matchId} 不存在`, ERROR_CODES.GAME_NOT_FOUND, 404)
    this.name = 'GameNotFoundError'
  }
}

export class PlayerNotFoundError extends GameError {
  constructor(playerId: string) {
    super(`玩家 ${playerId} 不存在`, ERROR_CODES.PLAYER_NOT_FOUND, 404)
    this.name = 'PlayerNotFoundError'
  }
}

export class UnauthorizedError extends GameError {
  constructor(message: string = '未授权') {
    super(message, ERROR_CODES.UNAUTHORIZED, 401)
    this.name = 'UnauthorizedError'
  }
}

export class AITimeoutError extends GameError {
  constructor(message: string = 'AI请求超时') {
    super(message, ERROR_CODES.AI_TIMEOUT, 500)
    this.name = 'AITimeoutError'
  }
}

export class InternalError extends GameError {
  constructor(message: string = '内部服务器错误') {
    super(message, ERROR_CODES.INTERNAL_ERROR, 500)
    this.name = 'InternalError'
  }
}

/**
 * 格式化错误响应
 */
export function formatErrorResponse(error: unknown) {
  if (error instanceof GameError) {
    return {
      success: false,
      error: {
        code: error.code,
        message: error.message,
      },
    }
  }
  
  // 未知错误
  return {
    success: false,
    error: {
      code: ERROR_CODES.INTERNAL_ERROR,
      message: '发生未知错误',
    },
  }
}


