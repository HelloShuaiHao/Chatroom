# 部署指南 (Deployment Guide)

## Google OAuth 配置 (可选)

如果您想启用 Gmail 登录功能,需要配置 Google OAuth。

### 1. 创建 Google OAuth 凭据

1. 访问 [Google Cloud Console](https://console.cloud.google.com/)
2. 创建新项目或选择现有项目
3. 启用 "Google Identity Services" API
4. 转到 **APIs & Services** → **Credentials**
5. 点击 **Create Credentials** → **OAuth 2.0 Client ID**
6. 选择应用类型: **Web application**

### 2. 配置授权来源

根据您的部署环境,添加相应的授权 JavaScript 来源:

#### 本地开发
```
http://localhost:8080
http://localhost:5173
```

#### 生产环境示例
```
https://yourdomain.com
https://www.yourdomain.com
```

### 3. 配置重定向 URI

添加授权重定向 URI:

#### 本地开发
```
http://localhost:8080
http://localhost:13000/api/auth/oauth/google
```

#### 生产环境示例
```
https://yourdomain.com
https://api.yourdomain.com/api/auth/oauth/google
```

### 4. 获取 Client ID

创建完成后,您会得到一个 Client ID,格式类似:
```
123456789012-abcdefghijklmnopqrstuvwxyz123456.apps.googleusercontent.com
```

### 5. 配置环境变量

#### Docker 部署 (docker-compose.yml)

编辑 `docker-compose.yml`,在 frontend 服务的 environment 中添加:

```yaml
frontend:
  environment:
    VITE_API_URL: http://localhost:13000
    VITE_WS_URL: http://localhost:13000
    VITE_GOOGLE_CLIENT_ID: "YOUR_GOOGLE_CLIENT_ID_HERE"
```

同时在 backend 服务的 environment 中添加:

```yaml
backend:
  environment:
    GOOGLE_CLIENT_ID: "YOUR_GOOGLE_CLIENT_ID_HERE"
```

#### 使用 .env 文件 (推荐)

1. 复制 `.env.example` 为 `.env`:
```bash
cp .env.example .env
```

2. 编辑 `.env` 文件:
```bash
# Google OAuth
GOOGLE_CLIENT_ID=YOUR_GOOGLE_CLIENT_ID_HERE
VITE_GOOGLE_CLIENT_ID=YOUR_GOOGLE_CLIENT_ID_HERE
```

### 6. 重新构建并启动服务

```bash
docker-compose down
docker-compose up -d --build
```

## 生产环境部署注意事项

### 1. 域名配置

如果部署到生产服务器(例如: `https://univibe.example.com`):

1. 更新 `.env` 文件:
```bash
VITE_API_URL=https://api.univibe.example.com
VITE_WS_URL=wss://api.univibe.example.com
VITE_GOOGLE_CLIENT_ID=YOUR_GOOGLE_CLIENT_ID_HERE
```

2. 在 Google Cloud Console 中添加生产域名到授权来源:
```
https://univibe.example.com
https://api.univibe.example.com
```

### 2. HTTPS 要求

⚠️ **重要**: Google OAuth 在生产环境要求使用 HTTPS。

- 本地开发可以使用 HTTP (localhost)
- 生产环境必须配置 SSL 证书

推荐使用 [Let's Encrypt](https://letsencrypt.org/) 免费 SSL 证书。

### 3. Nginx 反向代理示例

如果使用 Nginx 作为反向代理:

```nginx
server {
    listen 80;
    server_name univibe.example.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name univibe.example.com;

    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;

    location / {
        proxy_pass http://localhost:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /api {
        proxy_pass http://localhost:13000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /socket.io {
        proxy_pass http://localhost:13000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

## 不使用 Google OAuth

如果您不需要 Gmail 登录功能:

1. 保持 `VITE_GOOGLE_CLIENT_ID` 为空或不设置
2. 用户仍然可以使用:
   - 学号 + 邮箱 + 密码注册
   - 学号/邮箱 + 密码登录

登录页面会显示 "Gmail (Not Configured)" 灰色按钮(不可点击)。

## 功能列表

### 已实现功能
- ✅ 用户注册/登录(学号+邮箱+密码)
- ✅ Gmail OAuth 登录(可选)
- ✅ 个人中心 - 上传头像
- ✅ 个人中心 - 修改昵称
- ✅ 实时聊天(WebSocket)
- ✅ 聊天历史记录加载
- ✅ 群组聊天
- ✅ 私聊(DM)

### 验证部署

部署完成后,访问:
- 前端: `http://your-domain:8080` 或 `https://your-domain.com`
- 后端 API: `http://your-domain:13000` 或 `https://api.your-domain.com`

测试功能:
1. 注册新账号
2. 登录
3. 进入设置 → 个人信息
4. 上传头像、修改昵称
5. 进入聊天室,发送消息
6. 刷新页面,检查历史消息是否加载
