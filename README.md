# PublicWolf - 在线狼人杀游戏网站

> 通过AI虚拟人模拟其他玩家，提供单人狼人杀游戏体验

## ✨ 特性

- 🎮 **随时开局** - AI虚拟人陪你玩，无需等待真人玩家
- 🤖 **智能AI** - 基于Coze平台的智能体，逻辑清晰的AI玩家
- ⚙️ **自由配置** - 支持9-18人，自定义角色配置
- 📊 **数据统计** - 完整的历史对局记录和胜率分析
- ⚡ **实时通信** - 基于Pusher的实时游戏体验
- 🎨 **精美UI** - 现代化的狼人杀主题界面

## 🏗️ 技术栈

- **前端**: Next.js 14 (App Router) + React 18 + TypeScript
- **样式**: Tailwind CSS + Framer Motion
- **实时通信**: Pusher Channels
- **数据库**: Vercel Postgres (Neon) + Vercel KV (Redis)
- **AI**: Coze API
- **部署**: Vercel

## 📦 项目结构

```
publicwolf/
├── app/                    # Next.js页面和API
│   ├── api/               # API路由
│   ├── game/              # 游戏页
│   └── history/           # 历史对局页
├── components/            # UI组件
├── game-engine/          # 游戏核心逻辑
├── ai/                   # AI集成
├── realtime/             # 实时通信
├── db/                   # 数据库操作
├── types/                # TypeScript类型
├── lib/                  # 工具函数
├── hooks/                # React Hooks
└── prisma/               # 数据库模型
```

## 🚀 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制 `env.example` 文件到 `.env.local` 并填入你的配置：

```bash
# 数据库 (Vercel会自动注入)
DATABASE_URL=
POSTGRES_PRISMA_URL=
POSTGRES_URL_NON_POOLING=

# Vercel KV (Redis)
KV_REST_API_URL=
KV_REST_API_TOKEN=

# Pusher配置
NEXT_PUBLIC_PUSHER_KEY=your_pusher_key
NEXT_PUBLIC_PUSHER_CLUSTER=your_cluster
PUSHER_APP_ID=your_app_id
PUSHER_SECRET=your_secret

# Coze AI配置
COZE_API_KEY=your_coze_api_key
COZE_BOT_ID=your_bot_id
COZE_API_BASE=https://api.coze.com
```

### 3. 初始化数据库

```bash
npx prisma generate
npx prisma db push
```

### 4. 启动开发服务器

```bash
npm run dev
```

访问 [http://localhost:3000](http://localhost:3000) 查看网站。

## 📝 开发指南

### 启动命令

```bash
npm run dev          # 启动开发服务器(使用Turbopack)
npm run dev:fast     # 快速模式(跳过lint)
npm run build        # 构建生产版本
npm run start        # 启动生产服务器
npm run lint         # 运行ESLint
npm run type-check   # TypeScript类型检查
```

### 数据库命令

```bash
npm run prisma:generate  # 生成Prisma客户端
npm run prisma:push      # 推送schema到数据库
npm run prisma:studio    # 打开Prisma Studio
```

## 🎮 游戏规则

详见 [docs/PRD.md](docs/PRD.md)

支持的角色：
- **狼人阵营**: 狼人、狼王、白狼王
- **神职**: 预言家、女巫、猎人、守卫、白痴
- **平民**: 普通平民

## 📚 API文档

### REST API

- `POST /api/game/create` - 创建新游戏
- `GET /api/game/[id]` - 获取游戏状态
- `POST /api/game/[id]/action` - 执行游戏操作
- `GET /api/history` - 获取历史对局
- `GET /api/stats` - 获取统计数据

### Pusher事件

- `phase-changed` - 阶段切换
- `player-spoke` - 玩家发言
- `vote-result` - 投票结果
- `game-ended` - 游戏结束

详见 [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)

## 🚢 部署

### Vercel部署

1. 推送代码到GitHub
2. 在Vercel中导入项目
3. 配置环境变量
4. 部署

📖 **详细步骤**: [DEPLOY.md](DEPLOY.md)

### 部署后验证

部署完成后，访问健康检查端点：
```
https://你的域名.vercel.app/api/health
```

应该返回：
```json
{
  "status": "healthy",
  "checks": { ... },
  "warnings": []
}
```

### 遇到问题？

如果部署后无法创建游戏，请查看：

📖 **[故障排查指南](docs/TROUBLESHOOTING.md)**

常见问题：
- ❌ 数据库未配置或连接失败
- ❌ Redis未配置
- ❌ Pusher未配置
- ❌ 创建游戏返回404

## 📊 性能目标

- ✅ 首屏加载 < 2秒
- ✅ API响应 < 300ms
- ✅ 实时延迟 < 200ms
- ✅ AI响应 < 3秒
- ✅ 开发启动 < 10秒

## 🤝 贡献

欢迎提交Issue和Pull Request！

## 📄 许可证

MIT License

## 🔗 相关链接

- [Next.js文档](https://nextjs.org/docs)
- [Vercel文档](https://vercel.com/docs)
- [Pusher文档](https://pusher.com/docs)
- [Prisma文档](https://www.prisma.io/docs)
- [Coze平台](https://www.coze.com)

---

Made with ❤️ by PublicWolf Team


