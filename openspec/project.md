# Project Context

## Purpose
UniVibe is a campus interest community platform that connects university students through shared interests. The platform enables students to:
- Register with their campus credentials (student ID + email)
- Join interest-based chat rooms (Music, Running, Gaming)
- Communicate in real-time via text, emoji, and image messages
- Form clubs and organize campus activities

## Tech Stack
- **Frontend**: React 19 + TypeScript + Vite
- **Backend**: Node.js (ES Module) + Express
- **Database**: MySQL 8.0
- **Real-time**: Socket.io for WebSocket communication
- **Deployment**: Docker containers with docker-compose
- **UI**: TailwindCSS + lucide-react icons

## Project Conventions

### Code Style
- TypeScript strict mode enabled
- ES Module syntax (`import`/`export`)
- React functional components with hooks
- File naming: PascalCase for components, camelCase for utilities
- Indentation: 2 spaces

### Architecture Patterns
- Frontend: Component-based React with collocated styles (Tailwind)
- Backend: RESTful API design + WebSocket events
- Database: Repository pattern with connection pooling
- Authentication: JWT tokens with refresh rotation

### Testing Strategy
- Manual end-to-end testing for MVP
- API endpoint testing with curl/Postman
- WebSocket testing with browser dev tools

### Git Workflow
- Feature branches from main
- Descriptive commit messages
- Pull requests for code review

## Domain Context
- **Rooms**: Three interest categories - music, running, gaming (predefined)
- **Clubs**: User-created groups with members and posts
- **Users**: Identified by student ID, authenticated via campus email or Gmail OAuth
- **Messages**: Support text, emoji (Unicode), and base64 images

## Important Constraints
- Campus email validation required for non-OAuth registration
- Student ID must be numeric format
- Images limited to 2MB (base64 encoded)
- Three predefined chat rooms cannot be deleted
- JWT tokens expire after 7 days

## External Dependencies
- Google OAuth API (Gmail authentication)
- DiceBear API (avatar generation - current mock only)
- MySQL database server
- Docker runtime for deployment
