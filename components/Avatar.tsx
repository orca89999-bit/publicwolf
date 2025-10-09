// 玩家头像组件
import { useMemo } from 'react'
import { cn } from '@/lib/utils'
import { generateAvatar, type PlayerAvatar } from '@/lib/avatar-generator'

interface AvatarProps {
  src?: string
  name: string
  seed: string | number // 用于生成一致的随机头像
  size?: 'sm' | 'md' | 'lg'
  isAlive?: boolean
  isSheriff?: boolean
  className?: string
  customAvatar?: PlayerAvatar
}

export function Avatar({
  src,
  name,
  seed,
  size = 'md',
  isAlive = true,
  isSheriff = false,
  className,
  customAvatar,
}: AvatarProps) {
  const sizeStyles = {
    sm: 'w-10 h-10 text-xl',
    md: 'w-16 h-16 text-3xl',
    lg: 'w-24 h-24 text-5xl',
  }

  // 生成随机头像
  const avatar = useMemo(() => {
    return customAvatar || generateAvatar(seed)
  }, [seed, customAvatar])

  return (
    <div className={cn('relative', className)}>
      <div
        className={cn(
          'rounded-full flex items-center justify-center font-bold',
          sizeStyles[size],
          !isAlive && 'opacity-50 grayscale'
        )}
        style={{
          backgroundColor: src ? undefined : avatar.bgColor,
          border: src ? undefined : `3px solid ${avatar.color}`,
        }}
      >
        {src ? (
          <img src={src} alt={name} className="rounded-full w-full h-full object-cover" />
        ) : (
          <span role="img" aria-label={name}>
            {avatar.emoji}
          </span>
        )}
      </div>
      
      {/* 警长徽章 */}
      {isSheriff && (
        <div className="absolute -top-1 -right-1 w-6 h-6 bg-yellow-500 rounded-full flex items-center justify-center text-xs shadow-lg">
          👑
        </div>
      )}
      
      {/* 死亡标记 */}
      {!isAlive && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/30 rounded-full">
          <span className="text-3xl">💀</span>
        </div>
      )}
    </div>
  )
}

