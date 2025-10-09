// 随机头像生成器
// 为玩家生成随机的视觉标识

const COLORS = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', 
  '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2',
  '#F8B500', '#00D2FF', '#3F4F75', '#2EB872',
  '#FF6348', '#70A1FF', '#5F27CD', '#00D8D6',
  '#C7ECEE', '#FFBE76', '#FF7979', '#BADC58'
]

const AVATARS = [
  '🐺', '🦊', '🦁', '🐯', '🐻', '🐼', '🐨', '🐮',
  '🐷', '🐸', '🐵', '🐔', '🐧', '🐦', '🦉', '🦅',
  '🦆', '🦇', '🐴', '🦄', '🐝', '🐛', '🦋', '🐌'
]

export interface PlayerAvatar {
  emoji: string
  color: string
  bgColor: string
}

/**
 * 为玩家生成随机头像
 * @param seed 随机种子（玩家ID或座位号），确保相同种子生成相同头像
 */
export function generateAvatar(seed: string | number): PlayerAvatar {
  const numericSeed = typeof seed === 'string' 
    ? seed.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
    : seed

  const emojiIndex = numericSeed % AVATARS.length
  const colorIndex = numericSeed % COLORS.length
  
  return {
    emoji: AVATARS[emojiIndex],
    color: COLORS[colorIndex],
    bgColor: `${COLORS[colorIndex]}22` // 添加透明度
  }
}

/**
 * 批量生成玩家头像
 * @param playerCount 玩家数量
 * @returns 头像数组
 */
export function generateAvatars(playerCount: number): PlayerAvatar[] {
  return Array.from({ length: playerCount }, (_, i) => generateAvatar(i + 1))
}

/**
 * 根据角色生成相关的emoji
 */
export function getRoleEmoji(role: string): string {
  const roleEmojis: Record<string, string> = {
    werewolf: '🐺',
    wolf_king: '👑',
    white_wolf_king: '🤍',
    seer: '🔮',
    witch: '🧙‍♀️',
    hunter: '🏹',
    guard: '🛡️',
    idiot: '🤡',
    villager: '👤'
  }
  return roleEmojis[role] || '❓'
}


