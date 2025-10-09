# PublicWolf 部署指南

> 从本地开发到线上部署的完整步骤

---

## 📋 部署前准备

### 1. 注册必要的账号

✅ **GitHub账号** - 托管代码  
✅ **Vercel账号** - 部署网站（可用GitHub账号登录）  
✅ **Pusher账号** - 实时通信服务  
✅ **Coze账号** - AI智能体  

---

## 🚀 部署步骤

### 阶段1：推送代码到GitHub

#### 步骤1：在GitHub创建仓库

1. 访问 https://github.com
2. 点击右上角的 **+** → **New repository**
3. 填写信息：
   - Repository name: `publicwolf`
   - Description: `在线狼人杀游戏网站`
   - 选择 **Public** 或 **Private**
   - ❌ **不要勾选** "Add a README file"
4. 点击 **Create repository**

#### 步骤2：推送代码

在PowerShell中运行以下命令（**一行一行复制**）：

```powershell
# 1. 初始化Git仓库
git init

# 2. 添加所有文件
git add .

# 3. 提交代码
git commit -m "Initial commit: PublicWolf v1.0"

# 4. 连接到GitHub仓库（替换成你的GitHub用户名）
git remote add origin https://github.com/你的用户名/publicwolf.git

# 5. 推送代码
git branch -M main
git push -u origin main
```

**提示**：第一次推送可能需要输入GitHub用户名和密码（或Token）

---

### 阶段2：部署到Vercel

#### 步骤1：连接Vercel

1. 访问 https://vercel.com
2. 点击 **Sign Up** → 选择 **Continue with GitHub**
3. 授权Vercel访问你的GitHub账号

#### 步骤2：导入项目

1. 点击 **Add New...** → **Project**
2. 找到 `publicwolf` 仓库
3. 点击 **Import**
4. Vercel会自动检测到Next.js项目
5. **不要修改任何配置**，直接点击 **Deploy**

等待3-5分钟，部署完成！

#### 步骤3：添加数据库

部署成功后：

1. 在Vercel项目页面，点击 **Storage** 标签
2. 点击 **Create Database**
3. 选择 **Postgres** → 点击 **Continue**
4. 选择区域（推荐：**Singapore** 或 **Hong Kong**）
5. 点击 **Create**
6. 再次点击 **Create Database** → 选择 **KV** → **Create**

Vercel会自动注入数据库环境变量！

---

### 阶段3：配置Pusher

#### 步骤1：注册Pusher

1. 访问 https://pusher.com
2. 点击 **Sign Up** → 注册账号
3. 进入Dashboard → 点击 **Create app**
4. 填写信息：
   - App name: `publicwolf`
   - Cluster: 选择 **ap3** (Asia Pacific - Singapore)
   - Tech stack: 选择 **React** 和 **Node.js**
5. 点击 **Create app**

#### 步骤2：获取配置信息

在Pusher Dashboard中：
1. 点击 **App Keys** 标签
2. 你会看到：
   - `app_id`
   - `key`
   - `secret`
   - `cluster`

**复制这些信息备用！**

#### 步骤3：在Vercel中添加环境变量

回到Vercel项目页面：

1. 点击 **Settings** 标签
2. 点击左侧 **Environment Variables**
3. 添加以下变量（一个一个添加）：

| 变量名 | 值 | 来源 |
|--------|-----|------|
| `NEXT_PUBLIC_PUSHER_KEY` | 你的key | Pusher |
| `NEXT_PUBLIC_PUSHER_CLUSTER` | ap3 | Pusher |
| `PUSHER_APP_ID` | 你的app_id | Pusher |
| `PUSHER_SECRET` | 你的secret | Pusher |

4. 每个变量都选择 **All Environments**（Production, Preview, Development）
5. 点击 **Save**

---

### 阶段4：配置Coze AI

#### 步骤1：获取Coze API密钥

1. 访问 https://www.coze.com
2. 登录你的账号
3. 进入你的智能体
4. 获取：
   - `API Key`
   - `Bot ID`

#### 步骤2：在Vercel中添加环境变量

继续在Vercel的Environment Variables页面：

| 变量名 | 值 | 来源 |
|--------|-----|------|
| `COZE_API_KEY` | 你的API Key | Coze |
| `COZE_BOT_ID` | 你的Bot ID | Coze |
| `COZE_API_BASE` | https://api.coze.com | 固定值 |

---

### 阶段5：初始化数据库

#### 步骤1：安装Vercel CLI

在PowerShell中运行：

```powershell
npm install -g vercel
```

#### 步骤2：登录Vercel

```powershell
vercel login
```

按照提示完成登录

#### 步骤3：连接项目

```powershell
vercel link
```

选择你的项目（publicwolf）

#### 步骤4：拉取环境变量

```powershell
vercel env pull .env.local
```

这会把Vercel的环境变量下载到本地

#### 步骤5：运行数据库迁移

```powershell
npx prisma generate
npx prisma db push
```

---

### 阶段6：重新部署

回到Vercel项目页面：

1. 点击 **Deployments** 标签
2. 点击最新的部署 → 点击 **...** → **Redeploy**
3. 勾选 **Use existing Build Cache**
4. 点击 **Redeploy**

等待部署完成！

---

## 🎉 完成！

部署成功后，你会得到一个网址，类似：

```
https://publicwolf.vercel.app
```

或者

```
https://publicwolf-你的用户名.vercel.app
```

---

## ✅ 部署后验证

### 步骤1：检查健康状态

访问健康检查端点：
```
https://你的域名.vercel.app/api/health
```

你应该看到：
```json
{
  "status": "healthy",
  "checks": {
    "database": { "configured": true, "connected": true },
    "redis": { "configured": true, "mode": "vercel-kv" },
    "pusher": { "configured": true },
    "coze": { "configured": true }
  },
  "warnings": []
}
```

### 步骤2：测试创建游戏

1. 访问你的网站主页
2. 点击"创建游戏"
3. 选择玩家数量和角色配置
4. 点击"开始游戏"

如果一切正常，你应该能看到游戏界面！

### 步骤3：检查实时功能

- AI 玩家会自动发言
- 游戏状态会实时更新
- 投票结果会实时显示

---

## ⚠️ 遇到问题？

如果部署后无法创建游戏或有其他问题，请查看：

📖 **[故障排查指南](docs/TROUBLESHOOTING.md)**

常见问题：
- ❌ 数据库未配置或连接失败
- ❌ Redis (Vercel KV) 未配置
- ❌ Pusher 未配置
- ❌ 创建游戏返回404
- ❌ 游戏创建成功但无法加载

所有问题都有详细的解决方案！

---

## 🎮 现在你的狼人杀网站已经上线了！

访问这个网址开始游戏：
```
https://你的域名.vercel.app
```

---

## 🔧 本地测试Vercel配置

在部署前，你可以在本地测试Vercel配置：

```powershell
# 拉取Vercel环境变量
vercel env pull .env.local

# 重启开发服务器
npm run dev
```

现在本地就有了数据库和KV配置，数据会持久化！

---

## 📊 配置检查清单

在部署前，确认以下内容：

- [ ] GitHub仓库已创建
- [ ] 代码已推送到GitHub
- [ ] Vercel已连接GitHub仓库
- [ ] Vercel Postgres已创建
- [ ] Vercel KV已创建
- [ ] Pusher App已创建
- [ ] Pusher环境变量已添加
- [ ] Coze API密钥已获取
- [ ] Coze环境变量已添加
- [ ] 数据库迁移已运行

---

## ❓ 常见问题

### Q: 推送代码时提示权限错误？

**解决**：使用Personal Access Token

1. 访问 https://github.com/settings/tokens
2. 点击 **Generate new token (classic)**
3. 勾选 **repo** 权限
4. 生成Token并复制
5. 推送时用Token代替密码

### Q: Vercel部署失败？

**解决**：检查构建日志

1. 在Vercel项目页面查看部署日志
2. 查找错误信息
3. 通常是环境变量缺失或配置错误

### Q: 数据库连接失败？

**解决**：重新生成Prisma客户端

```powershell
npx prisma generate
vercel env pull .env.local
npm run dev
```

---

## 💡 提示

1. **环境变量修改后需要重新部署**
2. **数据库结构改变后需要运行迁移**
3. **Vercel免费版足够个人使用**
4. **遇到问题随时问我！**

---

**准备好部署了就告诉我！** 🚀


