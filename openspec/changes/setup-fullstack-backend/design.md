# Design: Full-Stack Architecture

## Context

The UniVibe platform currently exists as a React frontend prototype with mock data. To meet course requirements and enable real campus deployment, we need a complete backend system supporting:
- Student authentication with campus email validation
- Real-time chat across three interest categories (Music, Running, Gaming)
- Multi-user WebSocket connections
- Persistent data storage
- Container-based deployment for cross-platform access

**Constraints:**
- Must use Node.js (ES Module) + Express as specified in requirements
- MySQL database required by course
- Must support both traditional registration and Gmail OAuth
- Three predefined chat rooms (音乐/Music, 跑步/Running, 游戏/Gaming)
- All services must be containerized

**Stakeholders:** University students, course instructors evaluating technical implementation

## Goals / Non-Goals

### Goals
- Implement RESTful API for user management and chat history
- Real-time bidirectional communication via Socket.io
- Secure authentication with JWT tokens
- Containerized deployment with Docker Compose
- Data persistence across container restarts
- Support for text, emoji, and image messages

### Non-Goals
- Advanced features like video chat or screen sharing (out of course scope)
- Mobile native apps (web-first approach)
- Sophisticated recommendation algorithms (basic interest matching by room selection)
- Production-grade observability/monitoring (development/educational focus)

## Decisions

### 1. Architecture Pattern: Three-Tier with WebSocket Layer

**Decision:** Separate frontend (React), backend API (Express), database (MySQL) with Socket.io overlay for real-time features.

```
┌─────────────────┐
│  React Frontend │ ──HTTP──> │
│  (Vite + Nginx) │ <─WS────  │  Node.js Backend   ┌──────────┐
└─────────────────┘            │  (Express+Socket.io)│──> MySQL  │
                               │                     │    Database│
                               └─────────────────────┘ └──────────┘
```

**Why:**
- Clear separation of concerns matching course structure
- Socket.io provides WebSocket abstraction with fallbacks
- Allows independent scaling of frontend/backend in containers

**Alternatives Considered:**
- Monolithic Next.js SSR: Rejected - requirements specify separate frontend/backend
- GraphQL subscriptions: Rejected - adds complexity, REST+WebSocket is sufficient

### 2. Database Schema Design

**Decision:** Three core tables as specified, with normalized structure:

```sql
user (
  id CHAR(36) PRIMARY KEY,
  student_id VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255), -- nullable for OAuth users
  nickname VARCHAR(100) NOT NULL,
  avatar_url TEXT,
  interests JSON, -- ['music', 'running', 'gaming']
  oauth_provider VARCHAR(50),
  oauth_id VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_student_id (student_id)
)

chat (
  id CHAR(36) PRIMARY KEY,
  sender_id CHAR(36) NOT NULL,
  receiver_id CHAR(36), -- NULL for group messages
  room_id VARCHAR(50), -- 'music', 'running', 'gaming', or 'dm-{userId}'
  message_type ENUM('text', 'image', 'emoji') NOT NULL,
  content TEXT NOT NULL,
  sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (sender_id) REFERENCES user(id),
  FOREIGN KEY (receiver_id) REFERENCES user(id),
  INDEX idx_room_time (room_id, sent_at),
  INDEX idx_sender (sender_id)
)

group_member (
  id INT AUTO_INCREMENT PRIMARY KEY,
  room_id VARCHAR(50) NOT NULL,
  user_id CHAR(36) NOT NULL,
  joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES user(id),
  UNIQUE KEY unique_membership (room_id, user_id),
  INDEX idx_room (room_id)
)
```

**Why:**
- UUIDs for user/chat IDs prevent enumeration attacks
- Composite indexes optimize common queries (message history by room)
- JSON field for interests allows flexible future expansion
- OAuth fields support Gmail login requirement

### 3. Authentication Flow

**Decision:** Dual authentication paths with JWT tokens:

**Traditional Registration:**
1. Frontend validates student ID format (numeric, length)
2. Backend validates email domain (must be campus .edu or specified domain)
3. Password hashed with bcrypt (cost factor 10)
4. JWT issued with 7-day expiration
5. Refresh token stored in httpOnly cookie

**Gmail OAuth:**
1. Frontend initiates OAuth flow with Google
2. Backend validates OAuth token with Google API
3. User auto-created if doesn't exist (email as student ID initially)
4. Same JWT mechanism as traditional login

**Why:**
- JWTs are stateless and scale well
- bcrypt industry standard for password hashing
- Dual authentication matches requirements exactly

**Alternatives Considered:**
- Session-based auth: Rejected - complicates horizontal scaling
- Passport.js middleware: Considered but manual implementation simpler for educational context

### 4. Real-Time Messaging Architecture

**Decision:** Socket.io rooms mapped to interest categories + dynamic DM rooms

**Room Structure:**
- Static rooms: `music`, `running`, `gaming`
- Dynamic DM rooms: `dm-{userId1}-{userId2}` (alphabetically sorted IDs)
- Club rooms: `club-{clubId}`

**Message Flow:**
1. Client connects with JWT in Socket.io auth handshake
2. Server validates token, attaches user to socket
3. Client emits `join_room` event with room ID
4. Server adds socket to room and broadcasts presence
5. Client emits `send_message` event with content
6. Server saves to MySQL, emits to room, acknowledges sender

**Why:**
- Socket.io rooms provide efficient broadcast mechanism
- Persistent storage in MySQL ensures message history
- Acknowledgments provide delivery confirmation

### 5. Containerization Strategy

**Decision:** Multi-container setup with docker-compose orchestration

**Services:**
- `frontend`: Multi-stage Dockerfile (build with Vite, serve with nginx)
- `backend`: Node.js 18 Alpine with live dependencies
- `db`: MySQL 8.0 official image with mounted volume

**docker-compose.yml structure:**
```yaml
services:
  frontend:
    build: .
    ports: ["80:80"]
    depends_on: [backend]
    environment:
      VITE_API_URL: http://backend:3000

  backend:
    build: ./backend
    ports: ["3000:3000"]
    depends_on: [db]
    environment:
      DB_HOST: db
      JWT_SECRET: ${JWT_SECRET}

  db:
    image: mysql:8.0
    volumes:
      - mysql-data:/var/lib/mysql
      - ./backend/db/init.sql:/docker-entrypoint-initdb.d/init.sql
    environment:
      MYSQL_ROOT_PASSWORD: ${DB_ROOT_PASSWORD}
      MYSQL_DATABASE: univibe
```

**Why:**
- Single command deployment (`docker-compose up`)
- Named volumes ensure data persistence
- Internal networking isolates database
- Environment variables externalize secrets

**Alternatives Considered:**
- Kubernetes: Rejected - overkill for educational project
- Separate containers without compose: Rejected - manual networking complex

### 6. Image Upload Handling

**Decision:** Base64 encoding for MVP, with path to future file storage

**Flow:**
1. Frontend converts image to base64 (max 2MB)
2. Sent via WebSocket or POST endpoint
3. Backend validates size/format
4. Stored directly in `chat.content` field as `data:image/png;base64,...`

**Future Migration Path:** Add `file_url` field, use S3/object storage, store URLs instead

**Why:**
- Simplest implementation for educational context
- No additional file storage infrastructure needed
- Works seamlessly with current schema

**Alternatives Considered:**
- Immediate S3 integration: Rejected - adds AWS dependency and cost
- Local file system: Rejected - doesn't work in container environment without volumes

## Risks / Trade-offs

| Risk | Impact | Mitigation |
|------|--------|------------|
| Base64 images bloat database | Medium | Document 2MB limit, add monitoring query for large messages |
| JWT expiration causes user logout | Low | Implement refresh token rotation |
| WebSocket connections fail in restricted networks | Medium | Socket.io auto-falls back to polling |
| MySQL single point of failure | Medium | Document backup strategy, use volume mounts |
| Hardcoded room IDs limit flexibility | Low | Acceptable for MVP, can add room creation API later |

## Migration Plan

This is a greenfield backend implementation, but frontend requires migration:

1. **Phase 1: Backend Setup (no user impact)**
   - Deploy backend containers alongside existing frontend
   - Populate database with test data matching current mock data
   - Test endpoints with Postman/curl

2. **Phase 2: Frontend API Integration**
   - Add environment variable for API URL
   - Update Auth component to call `/api/auth/register` and `/api/auth/login`
   - Replace mock user state with API responses
   - Validate authentication flow works

3. **Phase 3: WebSocket Integration**
   - Add Socket.io client to ChatRoom component
   - Replace local message state with server messages
   - Test real-time messaging between multiple browser tabs

4. **Phase 4: Full Containerization**
   - Build frontend Dockerfile
   - Test complete docker-compose stack locally
   - Deploy to cloud VM or university server

**Rollback:** Keep current mock-data frontend operational until Phase 4 fully validated

## Open Questions

1. **Email domain validation:** Should we restrict to specific university domains or allow any .edu?
   - **Recommendation:** Add configurable whitelist in environment variable

2. **Rate limiting:** Do we need API rate limiting for chat messages?
   - **Recommendation:** Add simple in-memory rate limit (10 messages/second per user)

3. **Message history pagination:** How many messages to load initially?
   - **Recommendation:** Load last 50 messages, infinite scroll for older

4. **Offline message delivery:** Should we queue messages when user disconnects?
   - **Recommendation:** Yes - store in database, deliver on reconnect via socket event

5. **Admin capabilities:** Do we need moderator roles to manage chat rooms?
   - **Decision needed:** Defer to course requirements or add basic mute/ban in future iteration
