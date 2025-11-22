# Full-Stack Backend Setup with Containerization

## Why

The current project has a well-developed React frontend but lacks backend infrastructure. To fulfill the core course requirements (authentication + real-time chat + network deployment), we need to implement a Node.js/Express backend with MySQL database, WebSocket support via Socket.io, and Docker containerization for deployment.

## What Changes

- **Backend Infrastructure**: Node.js (ES Module) + Express server with RESTful API endpoints
- **Database Layer**: MySQL database with 3 core tables (user, chat, group_member)
- **Real-Time Communication**: Socket.io integration for WebSocket-based chat functionality
- **Authentication System**: User registration/login with student ID validation and Gmail OAuth
- **Containerization**: Docker setup for frontend, backend, and MySQL with docker-compose orchestration
- **Project Organization**: Restructured directory layout separating frontend/backend concerns

## Impact

- **Affected specs**: Creates new capabilities
  - `authentication` - User registration and login system
  - `chat-system` - Real-time messaging with WebSocket
  - `containerization` - Docker-based deployment setup

- **Affected code**:
  - New directories: `backend/`, `backend/src/`, `backend/src/routes/`, `backend/src/models/`, `backend/src/middleware/`
  - New files: `docker-compose.yml`, `backend/Dockerfile`, `Dockerfile` (frontend), `.dockerignore`, `backend/package.json`
  - Modified: Frontend components to connect to backend APIs
  - Database: New MySQL schema and initialization scripts

- **Breaking changes**: Frontend will need environment variables for API endpoints

## Dependencies

- Node.js v18+
- MySQL 8.0+
- Docker and Docker Compose
- Gmail OAuth credentials (for OAuth login feature)

## Success Criteria

- Users can register with student ID and campus email
- Users can log in with credentials or Gmail OAuth
- Users can send text, emoji, and image messages in chat rooms
- All services run via docker-compose
- Database persists data across container restarts
- Frontend connects to backend WebSocket for real-time updates
