# UniVibe - Campus Interest Community Platform

A full-stack web application for university students to connect through shared interests, featuring real-time chat, authentication, and containerized deployment.

![Banner](https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6)

## Features

- 🔐 **Dual Authentication**: Register with student ID + campus email, or use Gmail OAuth
- 💬 **Real-Time Chat**: WebSocket-powered messaging with text, emoji, and image support
- 🎯 **Interest Rooms**: Three predefined chat rooms (Music, Running, Gaming)
- 👥 **User Profiles**: Customizable avatars and nicknames
- 🐳 **Containerized**: Complete Docker setup for easy deployment
- 📱 **Responsive UI**: Modern React interface with TailwindCSS

## Tech Stack

### Frontend
- **React 19** + TypeScript
- **Vite** - Build tool
- **TailwindCSS** - Styling
- **Socket.io Client** - Real-time communication
- **Axios** - HTTP client
- **Lucide React** - Icons

### Backend
- **Node.js 18+** (ES Module)
- **Express** - Web framework
- **Socket.io** - WebSocket server
- **MySQL 8.0** - Database
- **JWT** - Authentication
- **Bcrypt** - Password hashing
- **Google Auth Library** - OAuth

### Deployment
- **Docker** + **Docker Compose**
- **Nginx** - Frontend server

## Quick Start

### Prerequisites
- **Node.js** 18+ (for local development)
- **Docker** and **Docker Compose** (for containerized deployment)
- **MySQL 8.0** (for local development without Docker)

### Option 1: Docker Deployment (Recommended)

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd univibe---campus-interest-community
   ```

2. **Configure environment**
   ```bash
   cp .env.docker.example .env
   # Edit .env and set your secrets
   ```

3. **Start all services**
   ```bash
   docker-compose up --build
   ```

4. **Access the application**
   - Frontend: http://localhost:8080
   - Backend API: http://localhost:13000
   - Database: localhost:13306

### Option 2: Local Development

#### Backend Setup

1. **Install dependencies**
   ```bash
   cd backend
   npm install
   ```

2. **Configure environment**
   ```bash
   cp .env.example .env
   # Edit .env with your database credentials
   ```

3. **Setup MySQL database**
   ```bash
   mysql -u root -p < db/init.sql
   ```

4. **Start backend server**
   ```bash
   npm run dev
   ```
   Backend runs on http://localhost:3000

#### Frontend Setup

1. **Install dependencies**
   ```bash
   cd frontend
   npm install
   ```

2. **Configure environment**
   ```bash
   cp ../.env.example .env.local
   # Edit VITE_API_URL and VITE_WS_URL if needed
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```
   Frontend runs on http://localhost:5173

## API Documentation

### Authentication Endpoints

#### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "studentId": "101",
  "email": "student@university.edu",
  "password": "password123",
  "nickname": "John Doe"
}

Response: {
  "token": "jwt_token_here",
  "user": { ... }
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "identifier": "student@university.edu",  // or student ID
  "password": "password123"
}
```

#### Google OAuth
```http
POST /api/auth/oauth/google
Content-Type: application/json

{
  "token": "google_oauth_token"
}
```

#### Get Profile
```http
GET /api/auth/me
Authorization: Bearer <token>
```

#### Update Profile
```http
PATCH /api/auth/me
Authorization: Bearer <token>
Content-Type: application/json

{
  "nickname": "New Name",
  "avatar": "https://...",
  "interests": ["music", "gaming"]
}
```

### Chat Endpoints

#### Get Room Messages
```http
GET /api/chat/rooms/{roomId}/messages?limit=50&before=messageId
Authorization: Bearer <token>
```

#### Get Direct Messages
```http
GET /api/chat/dm/{userId}/messages?limit=50
Authorization: Bearer <token>
```

#### Get Room Members
```http
GET /api/chat/rooms/{roomId}/members
Authorization: Bearer <token>
```

### WebSocket Events

#### Client → Server

| Event | Payload | Description |
|-------|---------|-------------|
| `join_room` | `{ roomId }` | Join a chat room |
| `leave_room` | `{ roomId }` | Leave a chat room |
| `send_message` | `{ roomId, content, type, receiverId? }` | Send message |
| `typing_start` | `{ roomId }` | Start typing indicator |
| `typing_stop` | `{ roomId }` | Stop typing indicator |
| `get_room_members` | `{ roomId }` | Request room members |

#### Server → Client

| Event | Payload | Description |
|-------|---------|-------------|
| `connected` | `{ message, user }` | Connection successful |
| `new_message` | `{ id, senderId, content, ... }` | New message received |
| `user_joined` | `{ user, roomId }` | User joined room |
| `user_left` | `{ user, roomId }` | User left room |
| `user_typing` | `{ user, roomId }` | User is typing |
| `user_stopped_typing` | `{ user, roomId }` | User stopped typing |
| `message_sent` | `{ messageId }` | Message delivery ack |
| `message_error` | `{ error }` | Message failed |

## Database Schema

### `user` Table
```sql
- id: CHAR(36) PRIMARY KEY
- student_id: VARCHAR(50) UNIQUE
- email: VARCHAR(255) UNIQUE
- password_hash: VARCHAR(255) (nullable for OAuth)
- nickname: VARCHAR(100)
- avatar_url: TEXT
- interests: JSON
- oauth_provider: VARCHAR(50)
- oauth_id: VARCHAR(255)
- created_at: TIMESTAMP
```

### `chat` Table
```sql
- id: CHAR(36) PRIMARY KEY
- sender_id: CHAR(36) FK → user(id)
- receiver_id: CHAR(36) FK → user(id) (nullable)
- room_id: VARCHAR(50)
- message_type: ENUM('text', 'image', 'emoji')
- content: TEXT
- sent_at: TIMESTAMP
```

### `group_member` Table
```sql
- id: INT AUTO_INCREMENT PRIMARY KEY
- room_id: VARCHAR(50)
- user_id: CHAR(36) FK → user(id)
- joined_at: TIMESTAMP
```

## Environment Variables

### Backend (.env)
```bash
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=univibe

JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d

GOOGLE_CLIENT_ID=your_google_client_id

PORT=3000
NODE_ENV=development

ALLOWED_EMAIL_DOMAINS=edu.cn,university.edu
```

### Frontend (.env.local)
```bash
GEMINI_API_KEY=your_gemini_key  # For AI features
VITE_API_URL=http://localhost:3000
VITE_WS_URL=http://localhost:3000
```

## Project Structure

```
univibe---campus-interest-community/
├── frontend/                # Frontend application
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── services/        # API & WebSocket clients
│   │   ├── App.tsx          # Main app component
│   │   ├── index.tsx        # Entry point
│   │   └── types.ts         # TypeScript types
│   ├── index.html
│   ├── Dockerfile           # Frontend Dockerfile
│   ├── nginx.conf          # Nginx configuration
│   ├── vite.config.ts
│   └── package.json
├── backend/                 # Backend API
│   ├── src/
│   │   ├── config/          # Database & Socket.io config
│   │   ├── middleware/      # Auth middleware
│   │   ├── models/          # User & Chat models
│   │   ├── routes/          # API routes
│   │   ├── utils/           # Helper functions
│   │   └── index.js         # Server entry point
│   ├── db/
│   │   └── init.sql         # Database schema
│   ├── Dockerfile
│   └── package.json
├── docs/                    # Documentation
│   ├── DEPLOYMENT.md
│   ├── DEMO_ACCOUNTS.md
│   └── IMPLEMENTATION_SUMMARY.md
├── scripts/                 # Utility scripts
│   └── rebuild-frontend.sh
├── openspec/               # OpenSpec changes
├── docker-compose.yml
├── .env.example
└── README.md

```

## Docker Services

| Service | Internal Port | External Port | Description |
|---------|---------------|---------------|-------------|
| `frontend` | 80 | 8080 | React app served by Nginx |
| `backend` | 3000 | 13000 | Node.js API + WebSocket server |
| `db` | 3306 | 13306 | MySQL 8.0 database |

## Development Tips

### Testing Backend API
```bash
# Test health endpoint
curl http://localhost:3000/health

# Test registration
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"studentId":"101","email":"test@uni.edu","password":"pass123","nickname":"Test"}'
```

### Viewing Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
```

### Rebuilding Services
```bash
# Rebuild and restart
docker-compose up --build -d

# Rebuild specific service
docker-compose up --build -d backend
```

### Database Access
```bash
# Access MySQL shell
docker-compose exec db mysql -u root -p univibe
```

## Troubleshooting

### Database Connection Issues
- Ensure MySQL container is healthy: `docker-compose ps`
- Check logs: `docker-compose logs db`
- Verify environment variables in `.env`

### WebSocket Connection Failed
- Ensure backend is running on port 3000
- Check CORS settings in `backend/src/index.js`
- Verify `VITE_WS_URL` in frontend environment

### Frontend Build Errors
- Clear node_modules: `rm -rf node_modules package-lock.json && npm install`
- Check Node.js version: `node --version` (should be 18+)

## License

MIT

## Contributors

Developed for campus interest community course project.

---

For questions or issues, please open a GitHub issue.
