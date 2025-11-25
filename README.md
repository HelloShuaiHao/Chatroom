# 🎓 UniVibe - 校园兴趣社区平台

一个帮助大学生通过共同兴趣建立联系的社交平台，支持实时聊天、社团管理和好友互动。



---

快速启动指南



第一步：安装 Docker

Docker 是一个让程序可以在任何电脑上运行的工具。

Windows 用户
访问 [Docker Desktop for Windows](https://www.docker.com/products/docker-desktop/)
点击 下载安装包
双击安装包 `Docker Desktop Installer.exe`
按照安装向导点击"下一步"完成安装
安装完成后，重启电脑
打开 Docker Desktop，等待它完全启动

Mac 用户
访问 [Docker Desktop for Mac](https://www.docker.com/products/docker-desktop/)
根据你的 Mac 芯片选择：
   - Apple Silicon 
   - Intel
下载并打开 `.dmg` 文件
将 Docker 图标拖到 Applications 文件夹
打开 Applications，双击 Docker
等待 Docker 启动完成（顶部菜单栏会显示 Docker 图标）


---

第二步：下载项目
直接解压项目文件架到桌面。
Mac:
打开terminal
用cd的命令进入这个文件夹，具体路径和命令可以问gpt

---

### 第三步：一键启动项目

在项目文件夹中，运行这个命令：

docker-compose up --build

为了修复数据库乱码 启动：
docker-compose down && docker volume rm 5731_mysql-data && docker-compose up -d

等待 3-5 分钟，你会看到类似这样的信息：

```
✔ Container univibe-db        Started
✔ Container univibe-backend   Started
✔ Container univibe-frontend  Started
```

看到这些信息就说明成功了

---

🌐 开始使用

打开浏览器，访问：

主页面

http://localhost:8080

测试账号

你可以用以下账号直接登录体验：

Demo账号列表
账号 1: Alice
- **学号**: `20230001`
- **邮箱**: `alice@university.edu`
- **密码**: `demo123`
- **昵称**: Alice
- **兴趣**: 音乐, 摄影
- **用户ID**: `alice-demo-uuid-0001-000000000001`
账号 2: Bob
- **学号**: `20230002`
- **邮箱**: `bob@university.edu`
- **密码**: `demo456`
- **昵称**: Bob
- **兴趣**: 游戏, 科技
- **用户ID**: `bob-demo-uuid-0002-000000000002`
账号 3: Charlie
- **学号**: `20230003`
- **邮箱**: `charlie@university.edu`
- **密码**: `demo789`
- **昵称**: Charlie
- **兴趣**: 运动, 阅读
- **用户ID**: `charlie-demo-uuid-0003-000000000003`
好友关系
Alice ↔ Bob: 互为好友
Charlie 暂无好友


---
关于架构图，可以放在ppt里的展示图参考：/image 文件夹。


### 1️⃣ 注册登录 只能使用university.edu的邮箱后缀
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



