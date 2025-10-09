# PublicWolf 快速启动指南

## 📦 当前状态

✅ **已完成**：
- 依赖安装完成
- 核心架构创建完成
- 基础页面创建完成
- API接口创建完成

## 🚀 现在开始配置和启动

### 步骤1：配置环境变量（重要！）

1. **创建 `.env.local` 文件**

在PowerShell中运行：
```powershell
Copy-Item env.example .env.local
```

或者手动：右键点击 `env.example` → 复制 → 重命名为 `.env.local`

2. **编辑 `.env.local` 文件**

用记事本或VSCode打开，填入你的Coze API密钥：

```bash
# Coze AI配置 (必填！)
COZE_API_KEY=你的coze_api_key
COZE_BOT_ID=你的bot_id
COZE_API_BASE=https://api.coze.com

# 其他配置暂时可以不填
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NODE_ENV=development
```

**⚠️ 注意**：`.env.local` 文件不会被上传到GitHub，你的密钥是安全的。

### 步骤2：启动开发服务器

在PowerShell中运行：

```powershell
npm run dev
```

你会看到类似这样的输出：
```
  ▲ Next.js 14.x.x
  - Local:        http://localhost:3000
  - Ready in 3s
```

### 步骤3：访问网站

打开浏览器，访问：**http://localhost:3000**

你会看到PublicWolf的首页！

---

## 🎮 测试功能

### 1. 测试首页
- 访问 http://localhost:3000
- 应该能看到精美的首页和"开始游戏"、"历史对局"按钮

### 2. 测试创建游戏
- 点击"开始游戏"按钮
- 进入游戏配置页面
- 点击"开始游戏"
- 应该会弹出提示框显示游戏创建成功

### 3. 测试历史对局
- 点击"历史对局"按钮
- 应该能看到历史对局页面

---

## 🔧 常见问题

### Q1: 启动时报错 "Cannot find module"
**解决**：重新安装依赖
```powershell
Remove-Item -Recurse -Force node_modules
npm install
```

### Q2: 端口3000被占用
**解决**：换个端口启动
```powershell
$env:PORT=3001; npm run dev
```

### Q3: 看到类型错误
**解决**：这是正常的，目前还缺少一些模块。继续等待我创建完整代码。

---

## 📋 下一步计划

目前项目可以启动，但游戏逻辑还未完全实现。接下来需要：

- [ ] 完善游戏引擎核心逻辑
- [ ] 创建游戏界面UI组件
- [ ] 实现Pusher实时通信
- [ ] 连接Coze AI
- [ ] 完成数据库配置

---

## 💡 提示

1. **不要关闭PowerShell窗口**，开发服务器需要持续运行
2. **修改代码后会自动刷新**，不需要重启服务器
3. **遇到问题随时问我**，我会帮你解决

---

## ✅ 确认清单

在PowerShell中运行这些命令，确保一切正常：

```powershell
# 1. 确认Node.js版本 (应该 >= 18)
node --version

# 2. 确认依赖已安装
Test-Path node_modules

# 3. 确认环境变量文件存在
Test-Path .env.local

# 4. 启动开发服务器
npm run dev
```

全部通过后，你就可以开始使用了！🎉


