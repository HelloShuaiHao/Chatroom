## ADDED Requirements

### Requirement: Frontend Container
The system SHALL provide a Docker container for the React frontend application.

#### Scenario: Build frontend container
- **WHEN** developer runs `docker build -t univibe-frontend .` in project root
- **THEN** multi-stage Dockerfile builds Vite application and packages with nginx

#### Scenario: Frontend container serves application
- **WHEN** frontend container starts on port 80
- **THEN** nginx serves static assets and proxies /api requests to backend

#### Scenario: Frontend container uses environment variables
- **WHEN** container starts with VITE_API_URL environment variable
- **THEN** React application uses configured URL for API and WebSocket connections

### Requirement: Backend Container
The system SHALL provide a Docker container for the Node.js backend service.

#### Scenario: Build backend container
- **WHEN** developer runs `docker build -t univibe-backend ./backend`
- **THEN** Dockerfile builds Node.js application with all dependencies

#### Scenario: Backend container connects to database
- **WHEN** backend container starts with DB_HOST, DB_USER, DB_PASSWORD environment variables
- **THEN** Express application establishes MySQL connection pool

#### Scenario: Backend container exposes API and WebSocket
- **WHEN** backend container starts on port 3000
- **THEN** Express REST API and Socket.io WebSocket endpoints are accessible

### Requirement: Database Container
The system SHALL provide a MySQL database container with initialization.

#### Scenario: Database container initializes schema
- **WHEN** MySQL container starts with mounted init.sql script
- **THEN** database creates univibe database and all required tables (user, chat, group_member)

#### Scenario: Database container persists data
- **WHEN** MySQL container uses named volume for /var/lib/mysql
- **THEN** data persists across container restarts and rebuilds

#### Scenario: Database container uses configured credentials
- **WHEN** container starts with MYSQL_ROOT_PASSWORD and MYSQL_DATABASE environment variables
- **THEN** MySQL initializes with specified root password and creates database

### Requirement: Docker Compose Orchestration
The system SHALL provide docker-compose.yml for complete application deployment.

#### Scenario: Start all services
- **WHEN** developer runs `docker-compose up` in project root
- **THEN** system starts frontend, backend, and db services in correct order with dependencies

#### Scenario: Service dependency management
- **WHEN** backend service starts
- **THEN** docker-compose ensures db service is healthy before backend initialization

#### Scenario: Service networking
- **WHEN** services start within docker-compose
- **THEN** backend can reach db via hostname 'db' and frontend can reach backend via hostname 'backend'

#### Scenario: Stop all services
- **WHEN** developer runs `docker-compose down`
- **THEN** all containers stop gracefully and network is removed (volumes preserved)

#### Scenario: Rebuild services after code changes
- **WHEN** developer runs `docker-compose up --build`
- **THEN** changed services are rebuilt and restarted

### Requirement: Container Health Checks
The system SHALL include health checks for service monitoring.

#### Scenario: Backend health check
- **WHEN** orchestrator checks backend container health
- **THEN** backend responds to GET /health with 200 status and JSON body including database connectivity

#### Scenario: Database health check
- **WHEN** orchestrator checks MySQL container health
- **THEN** mysqladmin ping succeeds and reports healthy

### Requirement: Environment Configuration
The system SHALL use environment files for container configuration.

#### Scenario: Development environment file
- **WHEN** developer copies .env.example to .env and configures values
- **THEN** docker-compose reads environment variables from .env file

#### Scenario: Production secrets management
- **WHEN** deploying to production
- **THEN** JWT_SECRET, DB_PASSWORD, and OAuth credentials are set via environment variables, not committed to repository
