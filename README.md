# 🎓 UniVibe - 校园兴趣社区平台

一个帮助大学生通过共同兴趣建立联系的社交平台，支持实时聊天、社团管理和好友互动。



---

## 🚀 5 分钟快速启动指南

**无需任何编程知识，只需 3 步即可运行！**

### 第一步：安装 Docker

Docker 是一个让程序可以在任何电脑上运行的工具。

#### 💻 Windows 用户

1. 访问 [Docker Desktop for Windows](https://www.docker.com/products/docker-desktop/)
2. 点击 **Download for Windows** 下载安装包
3. 双击安装包 `Docker Desktop Installer.exe`
4. 按照安装向导点击"下一步"完成安装
5. 安装完成后，重启电脑
6. 打开 Docker Desktop，等待它完全启动（界面会显示绿色的 "running"）

✅ **Docker Desktop 已经包含 docker compose，无需额外安装！**

#### 🍎 Mac 用户

1. 访问 [Docker Desktop for Mac](https://www.docker.com/products/docker-desktop/)
2. 根据你的 Mac 芯片选择：
   - **Apple Silicon (M1/M2/M3)**: 选择 "Mac with Apple chip"
   - **Intel 芯片**: 选择 "Mac with Intel chip"
3. 下载并打开 `.dmg` 文件
4. 将 Docker 图标拖到 Applications 文件夹
5. 打开 Applications，双击 Docker
6. 等待 Docker 启动完成（顶部菜单栏会显示 Docker 图标）

✅ **Docker Desktop 已经包含 docker compose，无需额外安装！**

#### 🐧 Linux 用户

打开终端，运行以下命令：

```bash
# Ubuntu/Debian
sudo apt-get update
sudo apt-get install docker.io docker-compose-plugin

# 启动 Docker
sudo systemctl start docker
sudo systemctl enable docker

# 验证安装
docker --version
docker compose version
```

⚠️ **注意：Linux 需要单独安装 docker-compose-plugin**

---

### 第二步：下载项目

#### 方法 1: 使用 Git（推荐）

1. **Windows**: 打开 "命令提示符" 或 "PowerShell"
2. **Mac/Linux**: 打开 "终端"
3. 输入以下命令：

```bash
git clone https://github.com/your-username/univibe---campus-interest-community.git
cd univibe---campus-interest-community
```

#### 方法 2: 直接下载 ZIP

1. 点击 GitHub 页面上的绿色按钮 **Code**
2. 选择 **Download ZIP**
3. 解压下载的文件
4. 打开命令行，进入解压后的文件夹

---

### 第三步：一键启动项目

在项目文件夹中，运行这个命令：

```bash
docker-compose up --build
```

**等待 3-5 分钟**，你会看到类似这样的信息：

```
✔ Container univibe-db        Started
✔ Container univibe-backend   Started
✔ Container univibe-frontend  Started
```

看到这些信息就说明成功了！🎉

---

## 🌐 开始使用

打开浏览器，访问：

### 主页面
```
http://localhost:8080
```

### 测试账号

你可以用以下账号直接登录体验：

| 学号 | 邮箱 | 密码 | 昵称 |
|------|------|------|------|
| 101 | alice@university.edu | password123 | Alice |
| 102 | bob@university.edu | password123 | Bob |
| 103 | charlie@university.edu | password123 | Charlie |

---

## 🎯 功能介绍

### 1️⃣ 注册登录
- 📝 使用学号 + 邮箱注册
- 🔑 使用邮箱或学号登录
- 🔐 支持 Google 账号一键登录

### 2️⃣ 聊天室
- 💬 加入兴趣聊天室（音乐、跑步、游戏）
- ⚡ 实时消息，无需刷新
- 😊 发送文字、表情和图片
- 👀 看到谁在输入

### 3️⃣ 社团管理
- 🎪 浏览校园社团
- 👥 加入感兴趣的社团
- 📊 查看社团成员

### 4️⃣ 好友系统
- 🤝 添加好友
- 💌 发送私信
- 📋 管理好友列表

### 5️⃣ 个人资料
- 😊 自定义昵称和头像
- 🎯 设置兴趣标签
- ⚙️ 修改账号信息

---

## ❓ 常见问题

### Q: 启动失败，提示端口被占用？

**A:** 可能是端口被其他程序占用了，关闭占用端口的程序：

**Windows:**
```bash
# 查看占用 8080 端口的程序
netstat -ano | findstr :8080
# 关闭进程（PID 是上一步查到的数字）
taskkill /PID <进程ID> /F
```

**Mac/Linux:**
```bash
# 查看并关闭占用 8080 端口的程序
lsof -ti:8080 | xargs kill -9
```

### Q: 提示 "docker-compose: command not found" 怎么办？

**A:** 新版 Docker 使用 `docker compose`（有空格），旧版使用 `docker-compose`（有横杠）。

**解决方法 1（推荐）：使用新命令**
```bash
# 将所有命令中的 docker-compose 改为 docker compose（有空格）
docker compose up --build
docker compose down
docker compose logs -f
```

**解决方法 2：安装旧版 docker-compose**
```bash
# Mac（使用 Homebrew）
brew install docker-compose

# Linux
sudo apt-get install docker-compose
```

### Q: Docker 启动很慢怎么办？

**A:** 第一次启动需要下载镜像，比较慢是正常的。如果一直卡住：

1. 检查网络连接
2. 重启 Docker Desktop
3. 清理 Docker 缓存：
   ```bash
   docker system prune -a
   ```

### Q: 页面打不开显示连接失败？

**A:** 请确保：

1. Docker 容器都在运行：
   ```bash
   docker ps
   ```
   应该看到 3 个容器：`univibe-frontend`、`univibe-backend`、`univibe-db`

2. 等待 30 秒让服务完全启动

3. 确认访问的地址是 `http://localhost:8080`（注意是 8080 端口）

### Q: 如何停止项目？

**A:** 在运行 `docker-compose up` 的窗口按 `Ctrl + C`，或者新开一个窗口运行：

```bash
docker-compose down
```

### Q: 如何重新启动？

**A:** 再次运行启动命令：

```bash
docker-compose up
```

如果需要重新构建（比如代码更新了）：

```bash
docker-compose up --build
```

### Q: 如何查看运行日志？

**A:** 查看所有服务的日志：

```bash
docker-compose logs -f
```

查看某个服务的日志：

```bash
docker-compose logs -f frontend   # 前端日志
docker-compose logs -f backend    # 后端日志
docker-compose logs -f db         # 数据库日志
```

### Q: 如何清空数据重新开始？

**A:** 停止并删除所有容器和数据：

```bash
docker-compose down -v
docker-compose up --build
```

⚠️ **注意：这会删除所有用户数据和聊天记录！**

---

## 📱 访问地址汇总

| 服务 | 地址 | 说明 |
|------|------|------|
| 🌐 前端页面 | http://localhost:8080 | 用户界面 |
| ⚙️ 后端 API | http://localhost:13000 | 程序接口 |
| 🗄️ 数据库 | localhost:13306 | MySQL 数据库 |

---

## 📖 更多文档

如果你想了解技术细节，可以查看这些文档：

- 📊 [架构图和流程图](./docs/diagrams/) - 系统设计和数据流程
- 🚀 [部署文档](./docs/DEPLOYMENT.md) - 生产环境部署指南
- 👥 [测试账号](./docs/DEMO_ACCOUNTS.md) - 完整的测试账号列表
- 💻 [实现总结](./docs/IMPLEMENTATION_SUMMARY.md) - 技术实现细节

---

## 🛠️ 系统要求

- **操作系统**: Windows 10+, macOS 10.14+, 或 Linux
- **内存**: 至少 4GB RAM
- **硬盘**: 至少 5GB 可用空间
- **网络**: 需要互联网连接（首次启动）

---

## 📞 需要帮助？

如果遇到问题：

1. 📖 先查看上面的"常见问题"
2. 🔍 查看 [Issues](https://github.com/your-username/univibe---campus-interest-community/issues) 看看是否有人遇到类似问题
3. 💬 创建新的 Issue 描述你的问题

---

## 📄 开源协议

MIT License

---

## 🎉 开始体验吧！

现在你已经准备好了！运行 `docker-compose up --build`，然后打开浏览器访问 http://localhost:8080 开始使用 UniVibe！

**祝你使用愉快！** 🚀
