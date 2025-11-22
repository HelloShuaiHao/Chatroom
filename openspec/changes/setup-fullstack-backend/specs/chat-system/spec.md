## ADDED Requirements

### Requirement: WebSocket Connection Management
The system SHALL manage real-time WebSocket connections using Socket.io.

#### Scenario: User connects with valid JWT
- **WHEN** client initiates Socket.io connection with valid JWT in auth handshake
- **THEN** server validates token, stores socket reference, and emits `connected` event

#### Scenario: User connects with invalid JWT
- **WHEN** client initiates Socket.io connection with invalid or missing JWT
- **THEN** server rejects connection and emits `error` event with "Authentication required"

#### Scenario: User disconnects
- **WHEN** client disconnects from WebSocket (browser close, network loss)
- **THEN** server removes socket from all joined rooms and broadcasts user offline status

### Requirement: Chat Room Membership
The system SHALL allow users to join and leave chat rooms.

#### Scenario: Join public interest room
- **WHEN** authenticated user emits `join_room` event with room ID ('music', 'running', 'gaming')
- **THEN** server adds socket to room, records membership in database, and broadcasts `user_joined` to room

#### Scenario: Join club room
- **WHEN** authenticated user emits `join_room` event with club room ID
- **THEN** server adds socket to room if user is club member, and broadcasts `user_joined` to room

#### Scenario: Leave room
- **WHEN** user emits `leave_room` event with room ID
- **THEN** server removes socket from room and broadcasts `user_left` to remaining members

#### Scenario: Get room members
- **WHEN** user emits `get_room_members` event with room ID
- **THEN** server returns list of currently online members with nickname and avatar

### Requirement: Text Message Sending
The system SHALL allow users to send text messages in chat rooms.

#### Scenario: Send text message to room
- **WHEN** user emits `send_message` event with room ID, message type 'text', and content (1-2000 characters)
- **THEN** server saves message to database, broadcasts to room, and emits `message_sent` acknowledgment to sender

#### Scenario: Receive text message from other user
- **WHEN** another user sends message to room user has joined
- **THEN** server emits `new_message` event with sender info, content, timestamp, and message ID

#### Scenario: Text message validation fails
- **WHEN** user sends message with empty content or exceeds 2000 characters
- **THEN** server rejects message and emits `message_error` event with validation reason

### Requirement: Emoji Message Sending
The system SHALL allow users to send emoji messages in chat rooms.

#### Scenario: Send emoji message
- **WHEN** user emits `send_message` event with message type 'emoji' and valid emoji content
- **THEN** server saves message to database, broadcasts to room with type 'emoji'

### Requirement: Image Message Sending
The system SHALL allow users to send image messages in chat rooms.

#### Scenario: Send image message via base64
- **WHEN** user emits `send_message` event with message type 'image' and base64-encoded image data (max 2MB)
- **THEN** server validates image format, saves to database, broadcasts to room with image data

#### Scenario: Image message rejected for invalid format
- **WHEN** user sends image message with unsupported format (not PNG, JPG, GIF)
- **THEN** server rejects message and emits `message_error` event with "Unsupported image format"

#### Scenario: Image message rejected for size limit
- **WHEN** user sends base64 image exceeding 2MB decoded size
- **THEN** server rejects message and emits `message_error` event with "Image too large (max 2MB)"

### Requirement: Message History Retrieval
The system SHALL provide paginated message history for chat rooms.

#### Scenario: Get initial message history
- **WHEN** user joins room or requests message history without cursor
- **THEN** server returns last 50 messages ordered by timestamp descending

#### Scenario: Get older messages with pagination
- **WHEN** user requests message history with `before` cursor (message ID)
- **THEN** server returns 50 messages sent before cursor timestamp, ordered descending

#### Scenario: Empty room history
- **WHEN** user requests history for room with no messages
- **THEN** server returns empty array with `has_more: false`

### Requirement: Typing Indicator
The system SHALL broadcast typing indicators within chat rooms.

#### Scenario: User starts typing
- **WHEN** user emits `typing_start` event with room ID
- **THEN** server broadcasts `user_typing` event to other room members with user info

#### Scenario: User stops typing
- **WHEN** user emits `typing_stop` event with room ID
- **THEN** server broadcasts `user_stopped_typing` event to other room members

### Requirement: Private Direct Messages
The system SHALL support private messaging between two users.

#### Scenario: Initiate direct message
- **WHEN** user emits `start_dm` event with target user ID
- **THEN** server creates or retrieves DM room ID and returns room identifier

#### Scenario: Send direct message
- **WHEN** user sends message to DM room ID
- **THEN** server saves message with receiver_id set, broadcasts only to DM participants

#### Scenario: Get DM history
- **WHEN** user requests history for DM room
- **THEN** server returns messages between the two users only, verifying requester is participant
