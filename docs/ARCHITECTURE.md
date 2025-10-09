# PublicWolf 架构设计文档 v2.0

> 在线狼人杀游戏网站 - 优化后的前后端一体化架构

---

## 📋 目录

1. [架构概述](#架构概述)
2. [核心设计原则](#核心设计原则)
3. [技术栈](#技术栈)
4. [项目结构](#项目结构)
5. [模块职责详解](#模块职责详解)
6. [数据流设计](#数据流设计)
7. [实时通信方案](#实时通信方案)
8. [游戏状态管理](#游戏状态管理)
9. [AI集成方案](#ai集成方案)
10. [数据持久化](#数据持久化)
11. [性能优化策略](#性能优化策略)
12. [部署方案](#部署方案)
13. [开发指南](#开发指南)

---

## 架构概述

### 设计目标

**从复杂分布式架构到简洁一体化架构**

**v1.0 问题总结**：
- ❌ 前后端分离 + 独立Game Server导致部署复杂
- ❌ 深层嵌套目录（6层）导致开发卡顿
- ❌ 多个services需要同时启动，内存占用>2GB
- ❌ WebSocket服务需要独立服务器，Serverless不友好
- ❌ 循环依赖和barrel exports导致编译慢

**v2.0 优化方案**：
- ✅ **前后端一体**：Next.js单应用，零配置
- ✅ **扁平化结构**：最多3层目录，清晰明了
- ✅ **Serverless优先**：完全适配Vercel
- ✅ **托管实时通信**：使用Pusher，免运维
- ✅ **极简依赖**：单一package.json，快速启动

### 架构原则

1. **简单优于复杂** - 能用一个文件解决不用两个
2. **扁平优于嵌套** - 最多3层目录
3. **托管优于自建** - 优先使用云服务
4. **降级优于阻塞** - AI超时自动降级
5. **类型安全** - TypeScript全覆盖
6. **快速迭代** - 开发体验第一优先级

---

## 核心设计原则

### 1. 扁平化原则
```
❌ 避免：services/game-server/src/domain/roles/werewolf/skills/night-kill.ts
✅ 推荐：game-engine/role-abilities.ts
```

### 2. 单文件聚合原则
```typescript
✅ 相关逻辑放在一个文件
// game-engine/role-abilities.ts - 所有角色技能
// types/game.ts - 所有游戏相关类型
// lib/constants.ts - 所有常量
```

### 3. 零循环依赖原则
```
依赖层级（只能向下依赖）：
types/ (L0) - 纯类型
  ↓
lib/ (L1) - 纯函数和常量
  ↓
game-engine/ (L2) - 业务逻辑
  ↓
api/ (L3) - 接口层
```

### 4. 无index.ts原则
```typescript
❌ 避免：import { Role } from './types'
✅ 推荐：import { Role } from '@/types/game'
```

---

## 技术栈

### 核心框架
- **Next.js 14+** (App Router) - 前后端一体化框架
- **React 18+** - UI框架
- **TypeScript 5+** - 类型系统

### UI层
- **Tailwind CSS** - 样式框架
- **Framer Motion** - 动画效果
- **Lucide Icons** - 图标库

### 数据层
- **Vercel Postgres** (Neon) - 关系数据库
- **Vercel KV** (Redis) - 游戏状态缓存
- **Prisma** - ORM

### 实时通信
- **Pusher Channels** - WebSocket托管服务
- **Server-Sent Events** (备选) - Vercel原生支持

### AI集成
- **Coze API** - AI智能体平台
- **Vercel Edge Functions** - 快速响应

### 开发工具
- **ESLint + Prettier** - 代码规范
- **Zod** - 运行时类型验证
- **Turbopack** - 快速开发构建

### 部署
- **Vercel** - 唯一部署平台
  - Web应用
  - API Routes
  - Edge Functions
  - 数据库
  - KV存储

---

## 项目结构

```
publicwolf/
├── 📁 app/                          # Next.js App Router (路由和页面)
│   ├── 📄 page.tsx                  # 首页 (/)
│   ├── 📄 layout.tsx                # 根布局
│   │
│   ├── 📁 game/                     # 游戏页 (/game)
│   │   ├── 📄 page.tsx              # 游戏主页
│   │   ├── 📄 GameBoard.tsx         # 游戏棋盘组件
│   │   └── 📄 GameSetup.tsx         # 游戏配置组件
│   │
│   ├── 📁 history/                  # 历史对局 (/history)
│   │   ├── 📄 page.tsx              # 历史列表页
│   │   ├── 📄 MatchList.tsx         # 对局列表组件
│   │   └── 📁 [id]/                 # 对局详情 (/history/[id])
│   │       └── 📄 page.tsx
│   │
│   └── 📁 api/                      # API Routes (后端接口)
│       ├── 📁 game/
│       │   ├── 📁 create/           # POST /api/game/create
│       │   │   └── 📄 route.ts
│       │   ├── 📁 [id]/             # GET /api/game/[id]
│       │   │   ├── 📄 route.ts
│       │   │   └── 📁 action/       # POST /api/game/[id]/action
│       │   │       └── 📄 route.ts
│       │   └── 📁 list/             # GET /api/game/list
│       │       └── 📄 route.ts
│       │
│       ├── 📁 ai/
│       │   ├── 📁 speak/            # POST /api/ai/speak
│       │   │   └── 📄 route.ts
│       │   └── 📁 vote/             # POST /api/ai/vote
│       │       └── 📄 route.ts
│       │
│       ├── 📁 pusher/
│       │   └── 📁 auth/             # POST /api/pusher/auth
│       │       └── 📄 route.ts
│       │
│       ├── 📁 history/              # GET /api/history
│       │   ├── 📄 route.ts
│       │   └── 📁 [id]/             # GET /api/history/[id]
│       │       └── 📄 route.ts
│       │
│       └── 📁 stats/                # GET /api/stats
│           └── 📄 route.ts
│
├── 📁 components/                   # UI组件 (展示层)
│   ├── 📄 Button.tsx                # 通用按钮
│   ├── 📄 Avatar.tsx                # 玩家头像
│   ├── 📄 PlayerCard.tsx            # 玩家卡片
│   ├── 📄 VotePanel.tsx             # 投票面板
│   ├── 📄 SpeechBubble.tsx          # 发言气泡
│   ├── 📄 PhaseIndicator.tsx        # 阶段指示器
│   ├── 📄 RoleTooltip.tsx           # 角色技能提示
│   └── 📄 MatchHistory.tsx          # 对局历史卡片
│
├── 📁 game-engine/                  # 🎮 游戏核心逻辑
│   ├── 📄 game-state.ts             # 游戏状态类型定义
│   ├── 📄 game-actions.ts           # 所有游戏操作 (reducer)
│   ├── 📄 phase-controller.ts       # 阶段控制器 (夜晚/白天/投票)
│   ├── 📄 role-abilities.ts         # 所有角色技能定义 (单文件)
│   ├── 📄 victory-checker.ts        # 胜负判定逻辑
│   ├── 📄 vote-resolver.ts          # 投票处理 (平票/PK)
│   ├── 📄 night-resolver.ts         # 夜间技能结算
│   └── 📄 sheriff-system.ts         # 警长系统 (竞选/移交)
│
├── 📁 ai/                           # 🤖 AI集成
│   ├── 📄 coze-client.ts            # Coze API客户端
│   ├── 📄 ai-speaker.ts             # AI发言生成
│   ├── 📄 ai-voter.ts               # AI投票决策
│   ├── 📄 ai-queue.ts               # 请求队列 (超时控制)
│   └── 📄 ai-prompts.ts             # AI提示词模板
│
├── 📁 db/                           # 💾 数据库
│   ├── 📄 client.ts                 # Prisma客户端 (单例)
│   ├── 📄 redis.ts                  # Vercel KV客户端
│   ├── 📄 game-repo.ts              # 游戏数据仓储
│   ├── 📄 history-repo.ts           # 历史数据仓储
│   └── 📄 stats-repo.ts             # 统计数据仓储
│
├── 📁 realtime/                     # ⚡ 实时通信
│   ├── 📄 pusher-server.ts          # Pusher服务端 (触发事件)
│   ├── 📄 pusher-client.ts          # Pusher客户端 (React Hooks)
│   └── 📄 events.ts                 # 所有事件名称和类型定义
│
├── 📁 lib/                          # 🔧 工具函数
│   ├── 📄 utils.ts                  # 通用工具函数
│   ├── 📄 validation.ts             # Zod验证schemas
│   ├── 📄 constants.ts              # 常量定义
│   └── 📄 errors.ts                 # 错误类型和处理
│
├── 📁 types/                        # 📝 类型定义
│   ├── 📄 game.ts                   # 游戏相关类型
│   ├── 📄 player.ts                 # 玩家类型
│   ├── 📄 role.ts                   # 角色类型
│   ├── 📄 api.ts                    # API请求/响应类型
│   └── 📄 events.ts                 # 实时事件类型
│
├── 📁 hooks/                        # 🎣 React Hooks
│   ├── 📄 useGame.ts                # 游戏状态管理
│   ├── 📄 useRealtime.ts            # 实时通信
│   ├── 📄 useGameActions.ts         # 游戏操作
│   └── 📄 usePlayer.ts              # 玩家信息
│
├── 📁 prisma/
│   └── 📄 schema.prisma             # 数据库模型定义
│
├── 📁 public/                       # 静态资源
│   ├── 📁 images/
│   ├── 📁 sounds/
│   └── 📁 avatars/
│
├── 📁 docs/                         # 文档
│   ├── 📄 PRD.md                    # 产品需求文档
│   └── 📄 ARCHITECTURE.md           # 本文件
│
├── 📄 .env.local                    # 本地环境变量 (不提交)
├── 📄 .env.example                  # 环境变量模板
├── 📄 .gitignore
├── 📄 package.json
├── 📄 tsconfig.json
├── 📄 next.config.js
├── 📄 tailwind.config.ts
├── 📄 postcss.config.js
└── 📄 README.md
```

### 目录层级统计
- **最大嵌套层级**: 3层
- **核心文件数**: ~40个
- **平均导入路径**: ~25字符

---

## 模块职责详解

### 1. app/ - 路由和页面
**职责**: Next.js App Router，定义所有路由和页面

**页面**:
- `/` - 首页，展示游戏介绍和导航
- `/game` - 游戏页，包含配置和游戏棋盘
- `/history` - 历史对局列表
- `/history/[id]` - 对局详情回放

**API Routes**:
- `/api/game/*` - 游戏CRUD操作
- `/api/ai/*` - AI相关接口
- `/api/pusher/*` - Pusher认证
- `/api/history/*` - 历史查询
- `/api/stats` - 统计数据

**特点**:
- ✅ 服务端渲染 (SSR)
- ✅ 静态生成 (SSG)
- ✅ API Routes作为后端
- ✅ Edge Functions支持

---

### 2. components/ - UI组件
**职责**: 可复用的展示组件

**组件类型**:
```typescript
// 原子组件
Button.tsx          // 通用按钮
Avatar.tsx          // 头像
Badge.tsx           // 徽章

// 复合组件
PlayerCard.tsx      // 玩家卡片 (头像+状态)
VotePanel.tsx       // 投票面板
SpeechBubble.tsx    // 发言气泡

// 布局组件
GameLayout.tsx      // 游戏布局
CircleTable.tsx     // 圆桌布局
```

**原则**:
- ✅ 纯展示组件，无业务逻辑
- ✅ Props类型完整定义
- ✅ 支持Tailwind样式定制
- ✅ 可访问性 (ARIA)

---

### 3. game-engine/ - 游戏核心逻辑
**职责**: 狼人杀游戏规则引擎

#### game-state.ts
```typescript
// 游戏状态定义
export interface GameState {
  matchId: string
  phase: 'night' | 'day' | 'speak' | 'vote'
  dayNumber: number
  players: Player[]
  sheriff: string | null
  deadPlayers: string[]
  votes: Record<string, string>
  nightActions: NightAction[]
  config: GameConfig
  winner: 'werewolf' | 'villager' | null
}
```

#### game-actions.ts
```typescript
// 游戏操作 (类似Redux reducer)
export function gameReducer(
  state: GameState,
  action: GameAction
): GameState {
  switch (action.type) {
    case 'VOTE':
      return applyVote(state, action.payload)
    case 'USE_ABILITY':
      return applyAbility(state, action.payload)
    case 'NEXT_PHASE':
      return advancePhase(state)
    // ...
  }
}
```

#### role-abilities.ts
```typescript
// 所有角色技能定义 (单文件)
export const ROLES = {
  werewolf: {
    name: '狼人',
    camp: 'werewolf',
    abilities: {
      night: {
        canKill: true,
        execute: (state, target) => { /* ... */ }
      }
    }
  },
  seer: {
    name: '预言家',
    camp: 'villager',
    abilities: {
      night: {
        canCheck: true,
        execute: (state, target) => { /* ... */ }
      }
    }
  },
  // ... 其他角色
}
```

#### phase-controller.ts
```typescript
// 阶段控制器
export class PhaseController {
  // 推进到下一阶段
  advance(state: GameState): GameState
  
  // 检查是否可以推进
  canAdvance(state: GameState): boolean
  
  // 获取当前阶段超时时间
  getTimeout(phase: Phase): number
}
```

#### victory-checker.ts
```typescript
// 胜负判定
export function checkVictory(state: GameState): Camp | null {
  // 狼人全灭 → 好人胜
  // 平民全灭或神职全灭 → 狼人胜
}
```

#### vote-resolver.ts
```typescript
// 投票处理
export function resolveVote(
  votes: Record<string, string>,
  sheriff: string | null
): VoteResult {
  // 计算票数 (警长1.5票)
  // 处理平票 → 返回PK名单
  // 返回出局玩家
}
```

#### night-resolver.ts
```typescript
// 夜间技能结算
export function resolveNight(
  actions: NightAction[]
): NightResult {
  // 优先级: 守卫 > 狼刀 > 女巫
  // 处理守卫+女巫冲突
  // 返回死亡名单
}
```

#### sheriff-system.ts
```typescript
// 警长系统
export class SheriffSystem {
  // 警长竞选
  runForSheriff(playerId: string)
  
  // 投票选举
  voteForSheriff(votes: Record<string, string>)
  
  // 警徽移交
  transferBadge(from: string, to: string)
  
  // 撕毁警徽
  destroyBadge()
}
```

**特点**:
- ✅ 纯函数，无副作用
- ✅ Immutable更新
- ✅ 单元测试友好
- ✅ 与UI完全解耦

---

### 4. ai/ - AI集成
**职责**: 对接Coze API，生成AI发言和决策

#### coze-client.ts
```typescript
// Coze API客户端
export class CozeClient {
  async chat(
    botId: string,
    messages: Message[],
    stream: boolean = true
  ): Promise<string | AsyncIterable<string>>
}
```

#### ai-speaker.ts
```typescript
// AI发言生成
export async function generateSpeech(
  context: GameContext,
  player: Player
): Promise<string> {
  // 构建提示词
  // 调用Coze API
  // 返回发言内容
}
```

#### ai-voter.ts
```typescript
// AI投票决策
export async function decideVote(
  context: GameContext,
  player: Player
): Promise<string> {
  // 分析局势
  // 调用Coze API
  // 返回投票目标
}
```

#### ai-queue.ts
```typescript
// 请求队列 (超时控制)
export async function queueRequest<T>(
  fn: () => Promise<T>,
  timeout: number = 5000
): Promise<T | null> {
  // 超时降级
  // 返回null表示失败
}
```

**特点**:
- ✅ 超时自动降级
- ✅ 流式输出支持
- ✅ 错误处理完善
- ✅ 易于替换AI模型

---

### 5. db/ - 数据库
**职责**: 数据持久化操作

#### client.ts
```typescript
// Prisma客户端单例
export const prisma = new PrismaClient()
```

#### redis.ts
```typescript
// Vercel KV客户端
export const kv = createClient({
  url: process.env.KV_REST_API_URL,
  token: process.env.KV_REST_API_TOKEN,
})

// 游戏状态缓存
export async function getGameState(matchId: string): Promise<GameState>
export async function setGameState(matchId: string, state: GameState)
```

#### game-repo.ts
```typescript
// 游戏数据操作
export async function createMatch(config: GameConfig): Promise<Match>
export async function getMatch(matchId: string): Promise<Match>
export async function updateMatch(matchId: string, data: Partial<Match>)
export async function deleteMatch(matchId: string)
```

#### history-repo.ts
```typescript
// 历史对局操作
export async function listMatches(filters: MatchFilters): Promise<Match[]>
export async function getMatchDetails(matchId: string): Promise<MatchDetail>
export async function saveMatchLog(matchId: string, log: EventLog)
```

#### stats-repo.ts
```typescript
// 统计数据操作
export async function getUserStats(userId: string): Promise<UserStats>
export async function getRoleStats(): Promise<RoleStats[]>
export async function getAiStats(): Promise<AiStats[]>
```

**特点**:
- ✅ Repository模式
- ✅ 类型安全查询
- ✅ 事务支持
- ✅ 连接池管理

---

### 6. realtime/ - 实时通信
**职责**: Pusher集成，实现实时双向通信

#### pusher-server.ts
```typescript
// 服务端触发事件
import Pusher from 'pusher'

export const pusher = new Pusher({
  appId: process.env.PUSHER_APP_ID!,
  key: process.env.NEXT_PUBLIC_PUSHER_KEY!,
  secret: process.env.PUSHER_SECRET!,
  cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
})

export async function triggerEvent(
  channel: string,
  event: string,
  data: unknown
) {
  await pusher.trigger(channel, event, data)
}
```

#### pusher-client.ts
```typescript
// 客户端React Hooks
import PusherJS from 'pusher-js'

export function usePusher(channelName: string) {
  const [pusher] = useState(() => new PusherJS(key, { cluster }))
  const channel = pusher.subscribe(channelName)
  
  return { channel, pusher }
}

export function useGameEvents(matchId: string) {
  const { channel } = usePusher(`game-${matchId}`)
  
  useEffect(() => {
    channel.bind('phase-changed', handlePhaseChange)
    channel.bind('player-spoke', handleSpeak)
    channel.bind('vote-cast', handleVote)
    // ...
  }, [channel])
}
```

#### events.ts
```typescript
// 事件定义
export const GAME_EVENTS = {
  PHASE_CHANGED: 'phase-changed',
  PLAYER_SPOKE: 'player-spoke',
  VOTE_CAST: 'vote-cast',
  NIGHT_ACTION: 'night-action',
  PLAYER_DIED: 'player-died',
  GAME_ENDED: 'game-ended',
} as const

export interface PhaseChangedEvent {
  phase: Phase
  dayNumber: number
  timeout: number
}

export interface PlayerSpokeEvent {
  playerId: string
  message: string
  isStreaming: boolean
}
```

**特点**:
- ✅ 类型安全的事件
- ✅ React Hooks封装
- ✅ 自动重连
- ✅ 频道权限控制

---

### 7. lib/ - 工具函数
**职责**: 通用工具函数和常量

#### utils.ts
```typescript
// 通用工具
export function cn(...classes: string[]) // classnames
export function sleep(ms: number)
export function shuffle<T>(array: T[]): T[]
export function randomPick<T>(array: T[]): T
```

#### validation.ts
```typescript
// Zod验证
import { z } from 'zod'

export const GameConfigSchema = z.object({
  playerCount: z.number().min(9).max(18),
  roles: z.record(z.number()),
})

export const VoteSchema = z.object({
  voterId: z.string(),
  targetId: z.string(),
})
```

#### constants.ts
```typescript
// 常量定义
export const PHASES = {
  NIGHT: 'night',
  DAY: 'day',
  VOTE: 'vote',
} as const

export const CAMPS = {
  WEREWOLF: 'werewolf',
  VILLAGER: 'villager',
} as const

export const TIMEOUTS = {
  SHERIFF_SPEECH: 120, // 2分钟
  NORMAL_SPEECH: 90,   // 1分30秒
  VOTE: 30,            // 30秒
}
```

#### errors.ts
```typescript
// 错误类型
export class GameError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number = 400
  ) {
    super(message)
  }
}

export class InvalidActionError extends GameError {
  constructor(message: string) {
    super(message, 'INVALID_ACTION', 400)
  }
}
```

---

### 8. types/ - 类型定义
**职责**: TypeScript类型定义 (零依赖)

#### game.ts
```typescript
export type Phase = 'night' | 'day' | 'speak' | 'vote'
export type Camp = 'werewolf' | 'villager'
export type Role = 'werewolf' | 'seer' | 'witch' | 'hunter' | 'guard' | 'villager'

export interface GameState {
  matchId: string
  phase: Phase
  dayNumber: number
  players: Player[]
  config: GameConfig
  // ...
}

export interface GameConfig {
  playerCount: number
  roles: Record<Role, number>
  enableSheriff: boolean
}
```

#### player.ts
```typescript
export interface Player {
  id: string
  seatNumber: number
  role: Role
  camp: Camp
  isAlive: boolean
  isSheriff: boolean
  isAi: boolean
  avatar?: string
  name: string
}
```

#### api.ts
```typescript
export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: {
    code: string
    message: string
  }
}

export interface CreateGameRequest {
  config: GameConfig
  userId?: string
}

export interface CreateGameResponse {
  matchId: string
  players: Player[]
  userSeatNumber: number
}
```

---

### 9. hooks/ - React Hooks
**职责**: 业务逻辑Hooks

#### useGame.ts
```typescript
// 游戏状态管理
export function useGame(matchId: string) {
  const [state, setState] = useState<GameState>()
  
  // 订阅实时更新
  useGameEvents(matchId)
  
  return {
    state,
    isLoading,
    error,
  }
}
```

#### useGameActions.ts
```typescript
// 游戏操作
export function useGameActions(matchId: string) {
  const vote = async (targetId: string) => {
    await fetch(`/api/game/${matchId}/action`, {
      method: 'POST',
      body: JSON.stringify({ type: 'VOTE', targetId })
    })
  }
  
  const useAbility = async (targetId: string) => { /* ... */ }
  
  return { vote, useAbility }
}
```

---

## 数据流设计

### 整体架构图

```
┌─────────────────────────────────────────────────────────────┐
│                         Browser                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │  React Components (app/)                            │    │
│  │    ↓ use hooks                                      │    │
│  │  Custom Hooks (hooks/)                              │    │
│  │    ↓ call                                           │    │
│  │  API Client + Pusher Client (realtime/)             │    │
│  └─────────────┬──────────────────────────┬────────────┘    │
│                │ HTTP(S)                  │ WebSocket        │
└────────────────┼──────────────────────────┼──────────────────┘
                 │                          │
                 ↓                          ↓
┌─────────────────────────────────────────────────────────────┐
│                    Vercel Platform                           │
│  ┌──────────────────────┐      ┌─────────────────────────┐ │
│  │ Next.js API Routes   │      │  Pusher (托管)           │ │
│  │  (app/api/)          │──────→  触发事件               │ │
│  │  ↓ use                │      └─────────────────────────┘ │
│  │ Game Engine          │                                   │
│  │  (game-engine/)      │                                   │
│  │  ↓ call              │                                   │
│  │ AI Integration       │                                   │
│  │  (ai/)               │─────→ Coze API (外部)            │
│  │  ↓ persist           │                                   │
│  │ Database Layer       │                                   │
│  │  (db/)               │                                   │
│  │  ↓                   │                                   │
│  │ ┌──────────────┐     │                                   │
│  │ │   Postgres   │     │                                   │
│  │ │  (历史数据)   │     │                                   │
│  │ └──────────────┘     │                                   │
│  │ ┌──────────────┐     │                                   │
│  │ │   Redis KV   │     │                                   │
│  │ │  (游戏状态)   │     │                                   │
│  │ └──────────────┘     │                                   │
│  └──────────────────────┘                                   │
└─────────────────────────────────────────────────────────────┘
```

### 数据流详解

#### 1. 创建游戏流程
```
1. 用户配置游戏 (GameSetup组件)
   ↓
2. POST /api/game/create { config }
   ↓
3. game-engine分配角色
   ↓
4. 保存到Postgres (match表)
   ↓
5. 初始状态写入Redis KV
   ↓
6. 返回matchId和玩家信息
   ↓
7. 前端跳转到 /game?matchId=xxx
```

#### 2. 游戏进行中的实时交互
```
【发言】
1. AI决策触发或用户输入
   ↓
2. POST /api/game/[id]/action { type: 'SPEAK', message }
   ↓
3. 更新Redis中的游戏状态
   ↓
4. 通过Pusher推送 'player-spoke' 事件
   ↓
5. 所有客户端收到事件，更新UI

【投票】
1. 用户点击投票
   ↓
2. POST /api/game/[id]/action { type: 'VOTE', targetId }
   ↓
3. game-engine处理投票逻辑
   ↓
4. AI自动投票 (并发)
   ↓
5. vote-resolver计算结果
   ↓
6. 通过Pusher推送 'vote-result' 事件
   ↓
7. 更新Redis状态，记录到Postgres
   ↓
8. 前端显示投票结果

【阶段推进】
1. API定时器或前端触发
   ↓
2. phase-controller.advance(state)
   ↓
3. 执行阶段逻辑 (如夜间结算)
   ↓
4. 通过Pusher推送 'phase-changed' 事件
   ↓
5. 前端切换UI显示
```

#### 3. 游戏结束流程
```
1. victory-checker检测到胜利条件
   ↓
2. 标记游戏结束，计算统计数据
   ↓
3. 完整数据写入Postgres
   ↓
4. 从Redis删除游戏状态 (释放内存)
   ↓
5. 通过Pusher推送 'game-ended' 事件
   ↓
6. 前端显示结果页
```

---

## 实时通信方案

### Pusher Channels设计

#### 频道命名规范
```typescript
// 游戏频道 (私有频道)
private-game-{matchId}

// 大厅频道 (公开频道)
presence-lobby

// 用户频道 (私有频道)
private-user-{userId}
```

#### 事件类型
```typescript
// 阶段事件
'phase-changed'        // 阶段切换
'timer-tick'           // 倒计时更新

// 玩家事件
'player-spoke'         // 玩家发言
'player-died'          // 玩家死亡
'player-connected'     // 玩家上线
'player-disconnected'  // 玩家掉线

// 游戏事件
'vote-cast'            // 投票
'vote-result'          // 投票结果
'night-action'         // 夜间行动
'sheriff-elected'      // 警长选举结果
'game-ended'           // 游戏结束

// AI事件
'ai-thinking'          // AI思考中
'ai-speech-chunk'      // AI发言片段 (流式)
'ai-speech-done'       // AI发言完成
```

#### 认证机制
```typescript
// app/api/pusher/auth/route.ts
export async function POST(req: Request) {
  const { socket_id, channel_name } = await req.json()
  
  // 验证用户权限
  const user = await authenticate(req)
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })
  
  // 检查频道权限
  if (channel_name.startsWith('private-game-')) {
    const matchId = channel_name.split('-')[2]
    const hasAccess = await checkMatchAccess(user.id, matchId)
    if (!hasAccess) return Response.json({ error: 'Forbidden' }, { status: 403 })
  }
  
  // 返回认证签名
  const auth = pusher.authorizeChannel(socket_id, channel_name)
  return Response.json(auth)
}
```

#### 客户端使用
```typescript
// hooks/useGameChannel.ts
export function useGameChannel(matchId: string) {
  const channelName = `private-game-${matchId}`
  const [pusher] = useState(() => new PusherJS(key, {
    cluster,
    authEndpoint: '/api/pusher/auth',
  }))
  
  const channel = pusher.subscribe(channelName)
  
  useEffect(() => {
    channel.bind('phase-changed', (data: PhaseChangedEvent) => {
      // 更新UI
    })
    
    channel.bind('player-spoke', (data: PlayerSpokeEvent) => {
      // 显示发言
    })
    
    return () => {
      channel.unbind_all()
      pusher.unsubscribe(channelName)
    }
  }, [channel])
  
  return channel
}
```

---

## 游戏状态管理

### 状态存储策略

```typescript
┌─────────────────────────────────────────────────────────┐
│  状态类型          │  存储位置       │  持久化   │  TTL  │
├─────────────────────────────────────────────────────────┤
│  活跃游戏状态      │  Redis KV       │  是       │  2h   │
│  历史对局记录      │  Postgres       │  是       │  永久 │
│  事件日志          │  Postgres       │  是       │  永久 │
│  统计数据          │  Postgres       │  是       │  永久 │
│  AI决策缓存        │  Redis KV       │  否       │  10m  │
│  用户会话          │  Next.js Cookie │  否       │  7d   │
└─────────────────────────────────────────────────────────┘
```

### Redis KV数据结构

```typescript
// 游戏状态
key: `game:${matchId}:state`
value: JSON.stringify(GameState)
ttl: 7200 (2小时)

// 玩家列表
key: `game:${matchId}:players`
value: JSON.stringify(Player[])
ttl: 7200

// 临时投票数据
key: `game:${matchId}:votes`
value: JSON.stringify(Record<string, string>)
ttl: 600 (10分钟)

// AI请求队列
key: `ai:queue:${matchId}`
value: List<AIRequest>
ttl: 300 (5分钟)
```

### Postgres数据模型

```prisma
// prisma/schema.prisma

model Match {
  id          String   @id @default(cuid())
  status      String   // 'active' | 'finished' | 'cancelled'
  playerCount Int
  config      Json     // GameConfig
  result      String?  // 'werewolf' | 'villager'
  createdAt   DateTime @default(now())
  finishedAt  DateTime?
  
  players     Player[]
  events      EventLog[]
  votes       Vote[]
}

model Player {
  id          String   @id @default(cuid())
  matchId     String
  seatNumber  Int
  role        String
  camp        String
  isAlive     Boolean  @default(true)
  isSheriff   Boolean  @default(false)
  isAi        Boolean
  aiAgentId   String?
  userId      String?
  
  match       Match    @relation(fields: [matchId], references: [id])
  
  @@unique([matchId, seatNumber])
}

model EventLog {
  id          String   @id @default(cuid())
  matchId     String
  type        String   // 'phase' | 'speak' | 'vote' | 'death' | 'ability'
  phase       String
  dayNumber   Int
  playerId    String?
  targetId    String?
  data        Json
  createdAt   DateTime @default(now())
  
  match       Match    @relation(fields: [matchId], references: [id])
  
  @@index([matchId, createdAt])
}

model Vote {
  id          String   @id @default(cuid())
  matchId     String
  round       Int      // 投票轮次
  voterId     String
  targetId    String
  weight      Float    @default(1.0) // 警长1.5
  createdAt   DateTime @default(now())
  
  match       Match    @relation(fields: [matchId], references: [id])
  
  @@index([matchId, round])
}

model UserStats {
  id              String   @id @default(cuid())
  userId          String   @unique
  totalGames      Int      @default(0)
  wins            Int      @default(0)
  losses          Int      @default(0)
  winRate         Float    @default(0)
  roleStats       Json     // Record<Role, Stats>
  lastPlayedAt    DateTime?
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
}
```

---

## AI集成方案

### Coze API集成

#### 配置
```typescript
// .env.local
COZE_API_KEY=your_coze_api_key
COZE_BOT_ID=your_bot_id
COZE_API_BASE=https://api.coze.com
```

#### 客户端封装
```typescript
// ai/coze-client.ts
export class CozeClient {
  private apiKey: string
  private botId: string
  
  async chat(
    messages: Message[],
    options: {
      stream?: boolean
      temperature?: number
      maxTokens?: number
    } = {}
  ): Promise<string | AsyncIterable<string>> {
    const response = await fetch(`${baseUrl}/v1/chat`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        bot_id: this.botId,
        messages,
        stream: options.stream ?? false,
        temperature: options.temperature ?? 0.7,
        max_tokens: options.maxTokens ?? 500,
      }),
    })
    
    if (options.stream) {
      return this.streamResponse(response)
    } else {
      const data = await response.json()
      return data.choices[0].message.content
    }
  }
  
  private async *streamResponse(response: Response) {
    const reader = response.body!.getReader()
    const decoder = new TextDecoder()
    
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      
      const chunk = decoder.decode(value)
      const lines = chunk.split('\n').filter(line => line.trim())
      
      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = JSON.parse(line.slice(6))
          if (data.choices[0]?.delta?.content) {
            yield data.choices[0].delta.content
          }
        }
      }
    }
  }
}
```

#### AI发言生成
```typescript
// ai/ai-speaker.ts
export async function generateSpeech(
  context: GameContext,
  player: Player
): Promise<string> {
  const prompt = buildSpeechPrompt(context, player)
  
  const speech = await queueRequest(
    () => cozeClient.chat([
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: prompt },
    ]),
    5000 // 5秒超时
  )
  
  if (!speech) {
    // 降级：返回保守发言
    return getDefaultSpeech(player.role)
  }
  
  return speech
}

function buildSpeechPrompt(context: GameContext, player: Player): string {
  return `
你是一个狼人杀玩家，身份：${player.role}，阵营：${player.camp}。
当前是第${context.dayNumber}天，${context.phase}阶段。

已知信息：
${context.knownInfo.map(info => `- ${info}`).join('\n')}

请根据你的身份和当前局势，发表一段合理的发言（50-150字）。
要求：
1. 符合角色身份逻辑
2. 不要直接暴露身份（除非需要跳身份）
3. 引导其他玩家的投票方向
4. 发言要自然，像真人玩家
`.trim()
}
```

#### AI投票决策
```typescript
// ai/ai-voter.ts
export async function decideVote(
  context: GameContext,
  player: Player
): Promise<string> {
  const prompt = buildVotePrompt(context, player)
  
  const decision = await queueRequest(
    () => cozeClient.chat([
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: prompt },
    ]),
    3000 // 3秒超时
  )
  
  if (!decision) {
    // 降级：随机投票或弃票
    return getRandomAlivePlayer(context, player.id)
  }
  
  // 解析AI返回的玩家编号
  const targetId = parseVoteTarget(decision)
  return targetId
}
```

#### 请求队列和超时控制
```typescript
// ai/ai-queue.ts
const activeRequests = new Map<string, AbortController>()

export async function queueRequest<T>(
  fn: () => Promise<T>,
  timeout: number = 5000
): Promise<T | null> {
  const requestId = crypto.randomUUID()
  const controller = new AbortController()
  activeRequests.set(requestId, controller)
  
  try {
    const result = await Promise.race([
      fn(),
      new Promise<null>((resolve) => {
        setTimeout(() => {
          controller.abort()
          resolve(null)
        }, timeout)
      })
    ])
    
    return result
  } catch (error) {
    console.error('AI request failed:', error)
    return null
  } finally {
    activeRequests.delete(requestId)
  }
}

// 批量请求（并发控制）
export async function batchRequests<T>(
  requests: (() => Promise<T>)[],
  concurrency: number = 3
): Promise<(T | null)[]> {
  const results: (T | null)[] = []
  
  for (let i = 0; i < requests.length; i += concurrency) {
    const batch = requests.slice(i, i + concurrency)
    const batchResults = await Promise.all(
      batch.map(req => queueRequest(req))
    )
    results.push(...batchResults)
  }
  
  return results
}
```

### AI降级策略

```typescript
// 发言降级
function getDefaultSpeech(role: Role): string {
  const defaults = {
    werewolf: '我觉得今天投票要谨慎，先听听大家怎么说。',
    seer: '我有一些信息，但现在还不方便说。',
    witch: '我会观察局势，关键时刻我会站出来。',
    hunter: '我会认真听每个人的发言，投票给最可疑的人。',
    guard: '我会尽力保护好人，大家要相信我。',
    villager: '我是好人，希望大家能找出狼人。',
  }
  return defaults[role] || '我跳过这轮发言。'
}

// 投票降级
function getDefaultVote(context: GameContext, playerId: string): string {
  // 策略1：跟随多数人投票
  const voteCounts = countVotes(context.currentVotes)
  const majority = getMajority(voteCounts)
  if (majority) return majority
  
  // 策略2：随机选择存活玩家
  const alivePlayers = context.players.filter(p => p.isAlive && p.id !== playerId)
  return randomPick(alivePlayers).id
}
```

---

## 数据持久化

### 数据生命周期

```typescript
// 1. 游戏创建
POST /api/game/create
  ↓
Postgres: 插入Match记录
Redis: 初始化GameState

// 2. 游戏进行中
POST /api/game/[id]/action
  ↓
Redis: 更新GameState (实时)
Postgres: 追加EventLog (异步)

// 3. 游戏结束
检测到胜利条件
  ↓
Postgres: 更新Match状态和结果
Postgres: 计算并更新UserStats
Redis: 删除GameState (TTL自动过期)

// 4. 历史查询
GET /api/history/[id]
  ↓
Postgres: 查询Match + EventLog + Vote
返回完整回放数据
```

### 事件日志设计

```typescript
// 所有游戏事件都记录到EventLog表
interface EventLog {
  id: string
  matchId: string
  type: 'phase' | 'speak' | 'vote' | 'death' | 'ability' | 'sheriff'
  phase: Phase
  dayNumber: number
  playerId?: string
  targetId?: string
  data: Record<string, unknown>
  createdAt: Date
}

// 示例1：玩家发言
{
  type: 'speak',
  phase: 'day',
  dayNumber: 2,
  playerId: 'player-1',
  data: {
    message: '我是预言家，昨晚查验了3号...',
    duration: 45,
  }
}

// 示例2：投票
{
  type: 'vote',
  phase: 'vote',
  dayNumber: 2,
  playerId: 'player-1',
  targetId: 'player-3',
  data: {
    weight: 1.5, // 警长
    round: 1,
  }
}

// 示例3：夜间技能
{
  type: 'ability',
  phase: 'night',
  dayNumber: 2,
  playerId: 'player-2', // 狼人
  targetId: 'player-5',
  data: {
    ability: 'kill',
    success: true,
  }
}

// 示例4：死亡
{
  type: 'death',
  phase: 'day',
  dayNumber: 2,
  playerId: 'player-5',
  data: {
    cause: 'werewolf_kill',
    hasLastWords: true,
  }
}
```

### 统计数据计算

```typescript
// 游戏结束时异步计算统计
async function updateStats(match: Match) {
  const players = await getMatchPlayers(match.id)
  const winner = match.result // 'werewolf' | 'villager'
  
  for (const player of players) {
    if (!player.isAi) {
      // 更新用户统计
      await updateUserStats(player.userId!, {
        totalGames: { increment: 1 },
        wins: player.camp === winner ? { increment: 1 } : undefined,
        losses: player.camp !== winner ? { increment: 1 } : undefined,
        roleStats: {
          [player.role]: {
            games: { increment: 1 },
            wins: player.camp === winner ? { increment: 1 } : 0,
          }
        }
      })
    }
  }
}
```

---

## 性能优化策略

### 1. 开发环境优化

```javascript
// next.config.js
module.exports = {
  // 使用Turbopack（更快的bundler）
  experimental: {
    turbo: true,
  },
  
  // 开发时跳过类型检查（单独运行）
  typescript: {
    ignoreBuildErrors: process.env.NODE_ENV === 'development',
  },
  
  // 开发时跳过ESLint
  eslint: {
    ignoreDuringBuilds: process.env.NODE_ENV === 'development',
  },
  
  // 优化包导入
  experimental: {
    optimizePackageImports: ['@/components', '@/lib'],
  },
  
  // 减少编译范围
  webpack: (config, { dev }) => {
    if (dev) {
      config.watchOptions = {
        poll: 1000,
        aggregateTimeout: 300,
      }
    }
    return config
  },
}
```

```json
// package.json
{
  "scripts": {
    "dev": "next dev --turbo",
    "dev:fast": "next dev --turbo --no-lint",
    "type-check": "tsc --noEmit",
    "lint": "next lint",
    "build": "next build",
    "start": "next start"
  }
}
```

**目标**：
- ✅ 启动时间 < 10秒
- ✅ 热重载 < 1秒
- ✅ 内存占用 < 500MB

---

### 2. 运行时性能优化

#### 前端优化
```typescript
// 1. 代码分割
import dynamic from 'next/dynamic'

const GameBoard = dynamic(() => import('./GameBoard'), {
  loading: () => <LoadingSpinner />,
  ssr: false, // 游戏组件不需要SSR
})

// 2. 图片优化
import Image from 'next/image'

<Image
  src="/avatars/player.png"
  alt="Player"
  width={64}
  height={64}
  priority // LCP图片
/>

// 3. 虚拟滚动（大列表）
import { VirtualList } from '@/components/VirtualList'

<VirtualList
  items={eventLogs}
  height={600}
  itemHeight={50}
  renderItem={(log) => <EventItem log={log} />}
/>

// 4. React优化
const PlayerCard = memo(({ player }: Props) => {
  // ...
}, (prev, next) => prev.player.id === next.player.id)

const expensiveCalc = useMemo(() => {
  return calculateStats(data)
}, [data])

const handleVote = useCallback((targetId: string) => {
  vote(targetId)
}, [vote])
```

#### 后端优化
```typescript
// 1. 数据库查询优化
// ❌ N+1查询
const matches = await prisma.match.findMany()
for (const match of matches) {
  const players = await prisma.player.findMany({ where: { matchId: match.id } })
}

// ✅ 预加载
const matches = await prisma.match.findMany({
  include: { players: true }
})

// 2. Redis缓存
async function getGameState(matchId: string): Promise<GameState> {
  // 先查缓存
  const cached = await kv.get(`game:${matchId}:state`)
  if (cached) return JSON.parse(cached)
  
  // 缓存未命中，从数据库重建
  const state = await rebuildStateFromEvents(matchId)
  
  // 写入缓存
  await kv.set(`game:${matchId}:state`, JSON.stringify(state), { ex: 7200 })
  
  return state
}

// 3. 批量操作
// ❌ 逐个插入
for (const event of events) {
  await prisma.eventLog.create({ data: event })
}

// ✅ 批量插入
await prisma.eventLog.createMany({ data: events })

// 4. Edge Functions（关键路径）
export const runtime = 'edge' // 全球分发，冷启动<50ms

export async function GET(request: Request) {
  // 快速响应的API
}
```

#### Pusher优化
```typescript
// 1. 批量发送
const events = [
  { channel: `game-${matchId}`, event: 'player-spoke', data: speech },
  { channel: `game-${matchId}`, event: 'phase-changed', data: phase },
]
await pusher.triggerBatch(events)

// 2. 压缩数据
const compressedData = {
  p: players.map(p => [p.id, p.isAlive, p.isSheriff]), // 精简字段
}

// 3. 限制频率
const throttledTrigger = throttle(
  (data) => pusher.trigger(channel, event, data),
  100 // 最多100ms触发一次
)
```

---

### 3. 性能监控

```typescript
// lib/performance.ts
export function measurePerformance<T>(
  name: string,
  fn: () => Promise<T>
): Promise<T> {
  const start = performance.now()
  
  return fn().finally(() => {
    const duration = performance.now() - start
    console.log(`[Perf] ${name}: ${duration.toFixed(2)}ms`)
    
    // 上报到监控服务
    if (duration > 1000) {
      reportSlowOperation(name, duration)
    }
  })
}

// 使用
const state = await measurePerformance(
  'game-state-fetch',
  () => getGameState(matchId)
)
```

---

### 4. 性能目标

| 指标 | 目标 | 当前 | 优化措施 |
|------|------|------|----------|
| **开发启动** | <10s | 30-60s | Turbopack, 跳过lint |
| **热重载** | <1s | 3s | 减少监控文件数 |
| **首屏加载** | <2s | - | SSR, Image优化 |
| **API响应** | <300ms | - | Edge Functions, Redis |
| **实时延迟** | <200ms | - | Pusher托管 |
| **AI响应** | <3s | - | 超时降级 |
| **数据库查询** | <100ms | - | 索引, 预加载 |
| **内存占用** | <500MB | 2GB+ | 扁平结构, 精简依赖 |

---

## 部署方案

### Vercel部署架构

```
┌─────────────────────────────────────────────────────────┐
│                   Vercel Platform                        │
│                                                          │
│  ┌────────────────────────────────────────────────┐    │
│  │  Edge Network (全球CDN)                         │    │
│  │  - 静态资源 (images, fonts, css)                │    │
│  │  - Next.js页面 (SSR/SSG)                        │    │
│  └────────────┬───────────────────────────────────┘    │
│               │                                          │
│  ┌────────────┼───────────────────────────────────┐    │
│  │  Serverless Functions (API Routes)              │    │
│  │  - 游戏逻辑处理                                  │    │
│  │  - AI调用                                        │    │
│  │  - 数据库操作                                    │    │
│  └────────────┼───────────────────────────────────┘    │
│               │                                          │
│  ┌────────────┼───────────────────────────────────┐    │
│  │  Edge Functions (关键路径)                      │    │
│  │  - Pusher认证                                    │    │
│  │  - 快速查询                                      │    │
│  └────────────┴───────────────────────────────────┘    │
│                                                          │
│  ┌──────────────────┐  ┌──────────────────┐           │
│  │ Vercel Postgres  │  │  Vercel KV       │           │
│  │ (Neon)           │  │  (Redis)         │           │
│  └──────────────────┘  └──────────────────┘           │
└─────────────────────────────────────────────────────────┘
         │                        │
         │                        │
    ┌────┴───┐              ┌────┴────┐
    │ Pusher │              │  Coze   │
    │ (托管) │              │  API    │
    └────────┘              └─────────┘
```

### 部署步骤

#### 1. 连接GitHub仓库
```
1. 访问 https://vercel.com
2. 点击 "Add New Project"
3. 导入 GitHub仓库 "publicwolf"
4. Vercel自动检测Next.js项目
5. 点击 "Deploy"
```

#### 2. 配置环境变量
```bash
# 数据库
DATABASE_URL=                    # Vercel自动注入
POSTGRES_PRISMA_URL=             # Vercel自动注入
POSTGRES_URL_NON_POOLING=        # Vercel自动注入

# KV (Redis)
KV_REST_API_URL=                 # Vercel自动注入
KV_REST_API_TOKEN=               # Vercel自动注入

# Pusher
NEXT_PUBLIC_PUSHER_KEY=          # 你提供
NEXT_PUBLIC_PUSHER_CLUSTER=      # 你提供
PUSHER_APP_ID=                   # 你提供
PUSHER_SECRET=                   # 你提供

# Coze AI
COZE_API_KEY=                    # 你提供
COZE_BOT_ID=                     # 你提供
COZE_API_BASE=https://api.coze.com

# Next.js
NEXT_PUBLIC_SITE_URL=            # Vercel自动注入
```

#### 3. 数据库初始化
```bash
# Vercel项目中运行
npm install -g vercel
vercel link
vercel env pull .env.local

# 生成Prisma客户端
npx prisma generate

# 运行迁移
npx prisma migrate deploy

# (可选) 填充种子数据
npx prisma db seed
```

#### 4. 域名配置（可选）
```
1. Vercel项目设置 → Domains
2. 添加自定义域名
3. 配置DNS记录（Vercel会给出指示）
4. 等待SSL证书自动签发
```

---

### 环境管理

```bash
# .env.example (提交到Git)
# 数据库
DATABASE_URL=
POSTGRES_PRISMA_URL=
POSTGRES_URL_NON_POOLING=

# KV
KV_REST_API_URL=
KV_REST_API_TOKEN=

# Pusher
NEXT_PUBLIC_PUSHER_KEY=
NEXT_PUBLIC_PUSHER_CLUSTER=
PUSHER_APP_ID=
PUSHER_SECRET=

# Coze
COZE_API_KEY=
COZE_BOT_ID=
COZE_API_BASE=

# .env.local (不提交)
# 开发环境的实际值
DATABASE_URL=postgresql://...
COZE_API_KEY=sk-xxx...
# ...
```

---

### CI/CD流程

```
Git Push → GitHub
    ↓
Vercel自动检测
    ↓
构建 (next build)
    ↓
运行测试 (可选)
    ↓
部署到预览环境
    ↓
合并到main分支
    ↓
自动部署到生产环境
```

---

## 开发指南

### 本地开发环境搭建

```bash
# 1. 克隆仓库
git clone https://github.com/yourusername/publicwolf.git
cd publicwolf

# 2. 安装依赖
npm install

# 3. 配置环境变量
cp .env.example .env.local
# 编辑 .env.local，填入你的API密钥

# 4. 初始化数据库
npx prisma generate
npx prisma db push

# 5. 启动开发服务器
npm run dev

# 浏览器访问 http://localhost:3000
```

---

### 开发规范

#### 1. 文件命名
```
✅ 组件: PascalCase (PlayerCard.tsx)
✅ 工具函数: camelCase (utils.ts)
✅ 类型文件: camelCase (game.ts)
✅ API路由: kebab-case (create-game/route.ts)
```

#### 2. 导入顺序
```typescript
// 1. React相关
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

// 2. 第三方库
import { z } from 'zod'
import Pusher from 'pusher-js'

// 3. 内部模块 (使用@/别名)
import { GameState } from '@/types/game'
import { gameReducer } from '@/game-engine/game-actions'
import { Button } from '@/components/Button'
import { useGame } from '@/hooks/useGame'

// 4. 样式
import './styles.css'
```

#### 3. 类型定义
```typescript
// ✅ 优先使用interface
interface Player {
  id: string
  role: Role
}

// ✅ 联合类型用type
type Phase = 'night' | 'day' | 'vote'

// ✅ Props必须定义类型
interface ButtonProps {
  variant: 'primary' | 'secondary'
  onClick: () => void
  children: React.ReactNode
}

// ❌ 禁止使用any
function badFunction(data: any) { } // ❌

// ✅ 使用unknown + 类型守卫
function goodFunction(data: unknown) {
  if (typeof data === 'string') {
    // TypeScript知道这里data是string
  }
}
```

#### 4. 错误处理
```typescript
// API Routes
export async function POST(req: Request) {
  try {
    const body = await req.json()
    const validated = GameConfigSchema.parse(body)
    
    const result = await createGame(validated)
    
    return Response.json({ success: true, data: result })
  } catch (error) {
    console.error('Create game error:', error)
    
    if (error instanceof z.ZodError) {
      return Response.json(
        { success: false, error: { code: 'VALIDATION_ERROR', message: error.message } },
        { status: 400 }
      )
    }
    
    return Response.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to create game' } },
      { status: 500 }
    )
  }
}
```

#### 5. 异步操作
```typescript
// ✅ 使用async/await
async function fetchGameState(matchId: string) {
  const state = await getGameState(matchId)
  return state
}

// ✅ 错误处理
try {
  const state = await fetchGameState(matchId)
} catch (error) {
  console.error('Failed to fetch game state:', error)
  // 降级或提示用户
}

// ✅ 并发请求
const [state, players, logs] = await Promise.all([
  getGameState(matchId),
  getPlayers(matchId),
  getEventLogs(matchId),
])
```

---

### 调试技巧

#### 1. 日志
```typescript
// lib/logger.ts
export const logger = {
  info: (msg: string, data?: unknown) => {
    if (process.env.NODE_ENV === 'development') {
      console.log(`[INFO] ${msg}`, data)
    }
  },
  error: (msg: string, error?: unknown) => {
    console.error(`[ERROR] ${msg}`, error)
    // 生产环境可以上报到监控服务
  },
  debug: (msg: string, data?: unknown) => {
    if (process.env.DEBUG === 'true') {
      console.debug(`[DEBUG] ${msg}`, data)
    }
  },
}
```

#### 2. React DevTools
```bash
# 安装浏览器扩展
Chrome: React Developer Tools
Firefox: React Developer Tools
```

#### 3. 数据库调试
```bash
# Prisma Studio（可视化数据库）
npx prisma studio

# 浏览器访问 http://localhost:5555
```

---

### 常见问题

#### Q: 开发服务器启动慢？
```bash
# 使用快速模式
npm run dev:fast

# 或手动设置
NODE_OPTIONS=--max-old-space-size=1024 next dev --turbo --no-lint
```

#### Q: 热重载不工作？
```bash
# 检查文件监控数量限制（Linux/Mac）
echo fs.inotify.max_user_watches=524288 | sudo tee -a /etc/sysctl.conf
sudo sysctl -p
```

#### Q: Pusher连接失败？
```typescript
// 检查环境变量
console.log({
  key: process.env.NEXT_PUBLIC_PUSHER_KEY,
  cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER,
})

// 检查认证端点
const response = await fetch('/api/pusher/auth', {
  method: 'POST',
  body: JSON.stringify({ socket_id, channel_name })
})
```

#### Q: AI请求超时？
```typescript
// 调整超时时间
const result = await queueRequest(
  () => cozeClient.chat(messages),
  10000 // 10秒
)

// 或检查Coze API状态
```

---

## 附录

### A. 依赖清单

```json
{
  "dependencies": {
    "next": "^14.0.0",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "@prisma/client": "^5.0.0",
    "@vercel/kv": "^1.0.0",
    "pusher": "^5.2.0",
    "pusher-js": "^8.4.0",
    "zod": "^3.22.0",
    "framer-motion": "^10.16.0",
    "clsx": "^2.0.0",
    "tailwind-merge": "^2.0.0"
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "@types/react": "^18.2.0",
    "typescript": "^5.0.0",
    "tailwindcss": "^3.3.0",
    "autoprefixer": "^10.4.0",
    "postcss": "^8.4.0",
    "prisma": "^5.0.0",
    "eslint": "^8.0.0",
    "eslint-config-next": "^14.0.0",
    "prettier": "^3.0.0"
  }
}
```

### B. 资源链接

- **Next.js文档**: https://nextjs.org/docs
- **Vercel文档**: https://vercel.com/docs
- **Pusher文档**: https://pusher.com/docs
- **Prisma文档**: https://www.prisma.io/docs
- **Coze平台**: https://www.coze.com
- **Tailwind CSS**: https://tailwindcss.com/docs

---

## 更新日志

### v1.0 (2025-10-04)
- 🎉 全新架构：前后端一体化
- 📁 扁平化目录结构（最多3层）
- ⚡ 性能优化：开发启动<10秒，内存<500MB
- 🔄 实时通信：Pusher托管方案
- 🤖 AI集成：超时降级机制
- 📦 部署简化：仅Vercel单平台
- 🗄️ 数据层：Postgres + Redis KV
