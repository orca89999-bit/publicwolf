// 角色类型定义 - 零依赖层(L0)

export type Camp = 'werewolf' | 'villager'

export type Role =
  | 'werewolf' // 狼人
  | 'wolf_king' // 狼王
  | 'white_wolf_king' // 白狼王
  | 'seer' // 预言家
  | 'witch' // 女巫
  | 'hunter' // 猎人
  | 'guard' // 守卫
  | 'idiot' // 白痴
  | 'villager' // 平民

export interface RoleInfo {
  id: Role
  name: string
  camp: Camp
  description: string
  abilities: string[]
  hasNightAbility: boolean
  isDivine: boolean // 是否是神职
}

export const ROLE_INFO: Record<Role, RoleInfo> = {
  werewolf: {
    id: 'werewolf',
    name: '狼人',
    camp: 'werewolf',
    description: '每晚和队友商量并共同选择一名玩家杀害（刀）',
    abilities: [
      '每晚可以和狼人队友共同选择击杀一名玩家',
      '可以选择自刀（杀害狼人队友）',
      '可以在白天阶段选择自爆，立即结束白天进入夜晚',
    ],
    hasNightAbility: true,
    isDivine: false,
  },
  wolf_king: {
    id: 'wolf_king',
    name: '狼王',
    camp: 'werewolf',
    description: '出局后可以选择对一名玩家开枪，使其一并出局',
    abilities: [
      '每晚可以和狼人队友共同选择击杀一名玩家',
      '可以自刀和自爆',
      '出局后可以开枪带走一名玩家',
      '注意：被女巫毒杀或自爆死亡时不能开枪',
    ],
    hasNightAbility: true,
    isDivine: false,
  },
  white_wolf_king: {
    id: 'white_wolf_king',
    name: '白狼王',
    camp: 'werewolf',
    description: '自爆时可以选择一名玩家，使其一并出局',
    abilities: [
      '每晚可以和狼人队友共同选择击杀一名玩家',
      '可以自刀',
      '自爆时可以指定一名玩家一起出局',
    ],
    hasNightAbility: true,
    isDivine: false,
  },
  seer: {
    id: 'seer',
    name: '预言家',
    camp: 'villager',
    description: '每晚可以查验一个玩家的身份，获知其是好人还是狼人',
    abilities: [
      '每晚可以查验一名玩家',
      '能够获知该玩家是好人还是狼人',
    ],
    hasNightAbility: true,
    isDivine: true,
  },
  witch: {
    id: 'witch',
    name: '女巫',
    camp: 'villager',
    description: '拥有一瓶解药和一瓶毒药，解药可救人，毒药可杀人',
    abilities: [
      '解药：未使用时可获知被狼人袭击的玩家，并选择是否解救',
      '毒药：可以毒杀一名玩家',
      '不可以在同一个夜晚同时使用解药和毒药',
      '注意：如果解救对象同时被守卫守护，该玩家会死亡',
    ],
    hasNightAbility: true,
    isDivine: true,
  },
  hunter: {
    id: 'hunter',
    name: '猎人',
    camp: 'villager',
    description: '出局后可以选择对一名玩家开枪，使其一并出局',
    abilities: [
      '出局后可以开枪带走一名玩家',
      '注意：被女巫毒杀时不能开枪',
    ],
    hasNightAbility: false,
    isDivine: true,
  },
  guard: {
    id: 'guard',
    name: '守卫',
    camp: 'villager',
    description: '每晚可以选择守护一名玩家，守护效果可以抵御狼刀的伤害',
    abilities: [
      '每晚可以守护一名玩家，抵御狼人袭击',
      '不能连续两个夜晚守护相同的目标',
      '注意：如果守护对象同时被女巫救，该玩家会死亡',
    ],
    hasNightAbility: true,
    isDivine: true,
  },
  idiot: {
    id: 'idiot',
    name: '白痴',
    camp: 'villager',
    description: '在白天被投票处决时，自动翻牌公布身份以免除出局',
    abilities: [
      '白天被投票出局时自动翻牌，免除这次出局',
      '技能发动后本局剩余时间不能参与投票',
      '技能发动后不能被其他玩家投票',
    ],
    hasNightAbility: false,
    isDivine: true,
  },
  villager: {
    id: 'villager',
    name: '平民',
    camp: 'villager',
    description: '普通好人，没有特殊技能',
    abilities: [],
    hasNightAbility: false,
    isDivine: false,
  },
}

