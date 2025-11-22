## ADDED Requirements

### Requirement: User Registration
The system SHALL allow users to register accounts using student ID and campus email.

#### Scenario: Successful registration with valid credentials
- **WHEN** user submits registration form with valid student ID (numeric format), campus email (valid .edu domain), nickname, and password
- **THEN** system creates user account, hashes password with bcrypt, and returns JWT token

#### Scenario: Registration rejected for invalid student ID format
- **WHEN** user submits registration with non-numeric or empty student ID
- **THEN** system returns 400 error with message "Invalid student ID format"

#### Scenario: Registration rejected for invalid email domain
- **WHEN** user submits registration with email that is not a valid campus email domain
- **THEN** system returns 400 error with message "Campus email required"

#### Scenario: Registration rejected for duplicate email
- **WHEN** user submits registration with email already associated with existing account
- **THEN** system returns 409 error with message "Email already registered"

### Requirement: User Login with Credentials
The system SHALL authenticate users via student ID/email and password.

#### Scenario: Successful login with valid credentials
- **WHEN** user submits login form with correct email/student ID and password
- **THEN** system validates credentials, returns JWT token and user profile data

#### Scenario: Login rejected for invalid credentials
- **WHEN** user submits login form with incorrect password
- **THEN** system returns 401 error with message "Invalid credentials"

#### Scenario: Login rejected for non-existent user
- **WHEN** user submits login with email/student ID not found in database
- **THEN** system returns 401 error with message "Invalid credentials" (same as wrong password for security)

### Requirement: Gmail OAuth Authentication
The system SHALL allow users to authenticate via Gmail OAuth.

#### Scenario: Successful OAuth login for existing user
- **WHEN** user completes Gmail OAuth flow and email matches existing account
- **THEN** system returns JWT token and existing user profile data

#### Scenario: Successful OAuth registration for new user
- **WHEN** user completes Gmail OAuth flow and email does not exist in database
- **THEN** system creates new user account using Gmail profile data and returns JWT token

#### Scenario: OAuth token validation
- **WHEN** frontend sends Google OAuth token to backend
- **THEN** backend validates token with Google API before proceeding

### Requirement: User Profile Management
The system SHALL allow authenticated users to view and update their profile.

#### Scenario: Upload avatar image
- **WHEN** authenticated user uploads avatar image (PNG, JPG, max 2MB)
- **THEN** system stores avatar URL and returns updated profile

#### Scenario: Update nickname
- **WHEN** authenticated user submits new nickname (1-100 characters, alphanumeric and spaces)
- **THEN** system updates nickname and returns updated profile

#### Scenario: Get current user profile
- **WHEN** authenticated user requests profile endpoint
- **THEN** system returns user profile including id, nickname, email, avatar URL, and interests

### Requirement: JWT Authentication Middleware
The system SHALL protect API routes using JWT token validation.

#### Scenario: Valid token allows access
- **WHEN** request includes valid, non-expired JWT in Authorization header
- **THEN** system extracts user information and proceeds to route handler

#### Scenario: Invalid token denies access
- **WHEN** request includes invalid or expired JWT token
- **THEN** system returns 401 error with message "Unauthorized"

#### Scenario: Missing token denies access
- **WHEN** request to protected route does not include Authorization header
- **THEN** system returns 401 error with message "Token required"
