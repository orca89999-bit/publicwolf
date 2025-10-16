# 8个AI智能体配置指南

## 📋 配置说明

您需要在本地创建 `.env.local` 文件，配置8个Coze智能体信息。

---

## 第一步：创建 `.env.local` 文件

在项目根目录（`D:\AI\PUBLICWOLF V1.0`）创建一个名为 `.env.local` 的文件。

---

## 第二步：填写配置信息

将以下内容复制到 `.env.local` 文件中，并替换为您的实际信息：

```bash
# ============================================
# Coze AI 基础配置
# ============================================

# 您的 Coze API Key
COZE_API_KEY=pat_your_actual_api_key_here

# Coze API 地址（根据您的版本选择）
# 国际版：https://api.coze.com
# 中国版：https://api.coze.cn
COZE_API_BASE=https://api.coze.com

# ============================================
# 8个AI智能体配置
# ============================================
# 重要：整个配置必须写在一行！

COZE_AGENTS=[{"id":"agent-1","name":"玩家1号","botId":"替换为您的Bot ID 1","description":"谨慎型"},{"id":"agent-2","name":"玩家2号","botId":"替换为您的Bot ID 2","description":"激进型"},{"id":"agent-3","name":"玩家3号","botId":"替换为您的Bot ID 3","description":"分析型"},{"id":"agent-4","name":"玩家4号","botId":"替换为您的Bot ID 4","description":"跟风型"},{"id":"agent-5","name":"玩家5号","botId":"替换为您的Bot ID 5","description":"沉默型"},{"id":"agent-6","name":"玩家6号","botId":"替换为您的Bot ID 6","description":"煽动型"},{"id":"agent-7","name":"玩家7号","botId":"替换为您的Bot ID 7","description":"理性型"},{"id":"agent-8","name":"玩家8号","botId":"替换为您的Bot ID 8","description":"感性型"}]

# ============================================
# Pusher 实时通信配置（必须）
# ============================================

NEXT_PUBLIC_PUSHER_KEY=替换为您的Pusher Key
NEXT_PUBLIC_PUSHER_CLUSTER=ap3
PUSHER_APP_ID=替换为您的Pusher App ID
PUSHER_SECRET=替换为您的Pusher Secret

# ============================================
# Next.js 配置
# ============================================

NEXT_PUBLIC_SITE_URL=http://localhost:3000
NODE_ENV=development
```

---

## 第三步：填写您的8个Bot ID

请将上面配置中的 `"botId":"替换为您的Bot ID X"` 全部替换为您的实际Bot ID。

### 示例：

假设您的8个Bot ID是：
- Bot 1: 7389123456789001
- Bot 2: 7389123456789002
- Bot 3: 7389123456789003
- ... 依此类推

那么 `COZE_AGENTS` 应该填写为：

```bash
COZE_AGENTS=[{"id":"agent-1","name":"玩家1号","botId":"7389123456789001","description":"谨慎型"},{"id":"agent-2","name":"玩家2号","botId":"7389123456789002","description":"激进型"},{"id":"agent-3","name":"玩家3号","botId":"7389123456789003","description":"分析型"},{"id":"agent-4","name":"玩家4号","botId":"7389123456789004","description":"跟风型"},{"id":"agent-5","name":"玩家5号","botId":"7389123456789005","description":"沉默型"},{"id":"agent-6","name":"玩家6号","botId":"7389123456789006","description":"煽动型"},{"id":"agent-7","name":"玩家7号","botId":"7389123456789007","description":"理性型"},{"id":"agent-8","name":"玩家8号","botId":"7389123456789008","description":"感性型"}]
```

---

## 第四步：配置 Pusher

如果您还没有配置 Pusher，请先完成 Pusher 的注册和配置：

1. 访问 https://pusher.com 注册
2. 创建一个 App，选择 Cluster: `ap3`
3. 获取 App Keys（app_id, key, secret, cluster）
4. 填写到上面的配置中

---

## 第五步：启动本地开发服务器

配置完成后，在PowerShell中运行：

```powershell
npm run dev
```

然后访问 http://localhost:3000 开始测试！

---

## 🎮 测试流程

1. 打开浏览器访问 http://localhost:3000
2. 点击"开始游戏"
3. 配置游戏参数（人数、角色等）
4. 创建游戏
5. 观察AI玩家的发言和投票

---

## 📝 注意事项

1. **配置格式**：`COZE_AGENTS` 必须是有效的 JSON 数组，整个配置写在一行
2. **Bot ID格式**：通常是一串数字，例如：`7389123456789001`
3. **API Key格式**：通常以 `pat_` 开头
4. **不要提交 .env.local**：这个文件已经在 `.gitignore` 中，不会被提交到 Git

---

## ❓ 常见问题

### Q: 如何获取 Bot ID？
A: 在 Coze 的智能体详情页，通常在页面顶部或设置中可以看到 Bot ID

### Q: 8个智能体可以是同一个Bot ID吗？
A: 可以，但建议使用不同的智能体，让每个玩家有不同的性格和策略

### Q: 少于8个智能体可以吗？
A: 可以，但创建游戏时AI玩家数量不能超过您配置的智能体数量

### Q: 配置后不生效怎么办？
A: 
1. 检查 `.env.local` 文件是否在项目根目录
2. 检查 JSON 格式是否正确（可以用在线JSON验证工具检查）
3. 重启开发服务器（Ctrl+C 停止，然后重新运行 `npm run dev`）

