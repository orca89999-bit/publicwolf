# PublicWolf 部署故障排查指南

> 部署后无法创建游戏？按照本指南逐步排查和修复

---

## 🔍 快速诊断

### 步骤1：访问健康检查端点

打开浏览器访问：
```
https://你的域名.vercel.app/api/health
```

你会看到类似这样的JSON响应：
```json
{
  "status": "healthy" 或 "unhealthy",
  "checks": {
    "database": { "configured": true, "connected": true },
    "redis": { "configured": true, "mode": "vercel-kv" },
    "pusher": { "configured": true },
    "coze": { "configured": true }
  },
  "warnings": []
}
```

### 步骤2：检查浏览器控制台

按 `F12` 打开开发者工具，查看 Console 标签页：
- 是否有 404 错误？
- 是否有网络请求失败？
- 是否有 API 错误信息？

---

## ❌ 常见问题及解决方案

### 问题1：数据库未配置或连接失败

**症状**：
- `/api/health` 显示 `database.configured: false` 或 `database.connected: false`
- 创建游戏后提示 "游戏不存在"

**原因**：
- Vercel Postgres 数据库未创建
- 数据库表结构未初始化

**解决方案**：

#### 方案A：在Vercel Dashboard中创建数据库

1. 访问 https://vercel.com
2. 进入你的项目
3. 点击 **Storage** 标签
4. 点击 **Create Database**
5. 选择 **Postgres** → **Continue**
6. 选择区域（推荐：Singapore 或 Hong Kong）
7. 点击 **Create**

等待1-2分钟，Vercel会自动注入环境变量。

#### 方案B：手动初始化数据库

在本地终端运行：

```powershell
# 1. 安装Vercel CLI（如果还没安装）
npm install -g vercel

# 2. 登录Vercel
vercel login

# 3. 连接到你的项目
vercel link

# 4. 拉取环境变量
vercel env pull .env.local

# 5. 生成Prisma客户端
npx prisma generate

# 6. 推送数据库结构
npx prisma db push
```

#### 方案C：在Vercel中触发数据库初始化

1. 进入Vercel项目
2. 点击 **Deployments** 标签
3. 点击最新的部署
4. 点击 **...** → **Redeploy**
5. ✅ **勾选** "Use existing Build Cache"
6. 点击 **Redeploy**

新的部署会自动运行 `postinstall` 脚本，初始化数据库。

---

### 问题2：Redis (Vercel KV) 未配置

**症状**：
- `/api/health` 显示 `redis.mode: "local-memory"`
- 游戏状态无法在服务器重启后恢复

**原因**：
- Vercel KV 未创建

**解决方案**：

1. 访问 Vercel 项目 Dashboard
2. 点击 **Storage** 标签
3. 点击 **Create Database**
4. 选择 **KV** → **Continue**
5. 点击 **Create**

等待30秒，环境变量会自动注入。

---

### 问题3：Pusher 未配置

**症状**：
- `/api/health` 显示 `pusher.configured: false`
- 游戏状态不会实时更新
- 浏览器控制台有 Pusher 连接错误

**原因**：
- Pusher 环境变量未设置

**解决方案**：

#### 步骤1：获取Pusher配置

1. 访问 https://pusher.com
2. 登录并进入 Dashboard
3. 选择你的 App 或创建新的
4. 点击 **App Keys** 标签
5. 复制以下信息：
   - `app_id`
   - `key`
   - `secret`
   - `cluster` (通常是 `ap3`)

#### 步骤2：在Vercel中添加环境变量

1. 进入Vercel项目
2. 点击 **Settings** → **Environment Variables**
3. 添加以下变量：

| 变量名 | 值 |
|--------|-----|
| `NEXT_PUBLIC_PUSHER_KEY` | 你的key |
| `NEXT_PUBLIC_PUSHER_CLUSTER` | ap3 |
| `PUSHER_APP_ID` | 你的app_id |
| `PUSHER_SECRET` | 你的secret |

4. 每个变量都选择 **All Environments**
5. 点击 **Save**

#### 步骤3：重新部署

添加环境变量后，必须重新部署：
1. **Deployments** → 最新部署 → **...** → **Redeploy**

---

### 问题4：Coze AI 未配置

**症状**：
- `/api/health` 显示 `coze.configured: false`
- AI 玩家无法发言或投票
- 控制台有 AI 相关错误

**原因**：
- Coze API 密钥未设置

**解决方案**：

#### 步骤1：获取Coze配置

1. 访问 https://www.coze.com
2. 登录并进入你的 Bot
3. 获取：
   - API Key
   - Bot ID

#### 步骤2：在Vercel中添加环境变量

| 变量名 | 值 |
|--------|-----|
| `COZE_API_KEY` | 你的API Key |
| `COZE_BOT_ID` | 你的Bot ID |
| `COZE_API_BASE` | https://api.coze.com |

#### 步骤3：重新部署

---

### 问题5：创建游戏返回404

**症状**：
- 点击"创建游戏"后无响应
- 控制台显示 `POST /api/game/create 404`

**原因**：
- API 路由未正确部署
- 项目构建失败

**解决方案**：

#### 检查构建日志

1. 进入 Vercel 项目
2. 点击 **Deployments**
3. 点击最新的部署
4. 查看 **Build Logs**
5. 查找红色的错误信息

#### 常见构建错误：

**错误：`Cannot find module '@prisma/client'`**
```
解决：确保 package.json 中有 "postinstall": "prisma generate"
```

**错误：`Database connection failed`**
```
解决：在 Vercel 中创建 Postgres 数据库
```

**错误：`Type errors in build`**
```
解决：在本地运行 npm run type-check 修复类型错误
```

---

### 问题6：游戏创建成功但无法加载

**症状**：
- 创建游戏成功
- 跳转后显示"游戏不存在"
- 控制台显示 `GET /api/game/[id] 404`

**原因**：
- 数据库和Redis的ID不一致（已在最新版本修复）
- 游戏状态未保存

**解决方案**：

#### 步骤1：确认代码是最新版

检查 `app/api/game/create/route.ts`：
```typescript
// 应该有这行代码
const match = await createMatch(config, playerData)
const matchId = match.id  // 使用数据库返回的ID
```

如果没有，拉取最新代码：
```powershell
git pull origin main
git add .
git commit -m "fix: 修复游戏创建ID不一致问题"
git push
```

#### 步骤2：重新部署

Vercel 会自动触发新的部署。

---

## 🔧 完整检查清单

部署后，按照以下清单逐项检查：

### 环境配置
- [ ] Vercel Postgres 已创建
- [ ] Vercel KV 已创建
- [ ] Pusher 环境变量已配置
- [ ] Coze 环境变量已配置

### 数据库
- [ ] `prisma generate` 已运行
- [ ] `prisma db push` 已运行
- [ ] `/api/health` 显示数据库已连接

### 部署状态
- [ ] 最新部署状态为 "Ready"
- [ ] 构建日志无错误
- [ ] 项目主页可以访问

### 功能测试
- [ ] 访问 `/api/health` 返回 `status: "healthy"`
- [ ] 可以创建游戏
- [ ] 游戏页面正常加载
- [ ] AI 玩家可以发言

---

## 📞 仍然无法解决？

### 收集诊断信息

1. 访问 `/api/health` 并截图
2. 打开浏览器开发者工具，截图 Console 和 Network 标签
3. 复制 Vercel 构建日志（如果有错误）

### 提供以下信息

- Vercel 项目URL
- 问题描述
- 诊断信息截图
- 错误日志

---

## 💡 预防措施

### 部署前检查

在推送代码前，在本地运行：

```powershell
# 1. 类型检查
npm run type-check

# 2. Lint检查
npm run lint

# 3. 构建测试
npm run build
```

如果这些命令都通过，部署应该不会有问题。

### 持续监控

在 Vercel Dashboard 中：
1. 设置部署通知
2. 定期检查 `/api/health`
3. 查看 Analytics 了解用户访问情况

---

## 🎯 快速修复脚本

如果一切都配置正确但仍有问题，运行这个脚本：

```powershell
# 完整重置和部署
vercel env pull .env.local
npx prisma generate
npx prisma db push --force-reset
git add .
git commit -m "fix: 重新部署"
git push
```

⚠️ **警告**：`--force-reset` 会删除所有数据！

---

**祝你部署顺利！** 🚀

