-- UniVibe Database Initialization Script
-- MySQL 8.0+

CREATE DATABASE IF NOT EXISTS univibe CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE univibe;

-- User Table
CREATE TABLE IF NOT EXISTS user (
  id CHAR(36) PRIMARY KEY,
  student_id VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NULL COMMENT 'Nullable for OAuth users',
  nickname VARCHAR(100) NOT NULL,
  avatar_url LONGTEXT COMMENT 'Support base64 encoded images',
  interests JSON COMMENT 'Array of interest tags like ["music", "running", "gaming"]',
  oauth_provider VARCHAR(50) NULL COMMENT 'e.g., google',
  oauth_id VARCHAR(255) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_student_id (student_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Chat Message Table
CREATE TABLE IF NOT EXISTS chat (
  id CHAR(36) PRIMARY KEY,
  sender_id CHAR(36) NOT NULL,
  receiver_id CHAR(36) NULL COMMENT 'NULL for group messages',
  room_id VARCHAR(50) NULL COMMENT 'Room identifier: music, running, gaming, dm-{userId}, club-{clubId}',
  message_type ENUM('text', 'image', 'emoji') NOT NULL DEFAULT 'text',
  content TEXT NOT NULL,
  sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (sender_id) REFERENCES user(id) ON DELETE CASCADE,
  FOREIGN KEY (receiver_id) REFERENCES user(id) ON DELETE SET NULL,
  INDEX idx_room_time (room_id, sent_at),
  INDEX idx_sender (sender_id),
  INDEX idx_dm (sender_id, receiver_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Group Member Table
CREATE TABLE IF NOT EXISTS group_member (
  id INT AUTO_INCREMENT PRIMARY KEY,
  room_id VARCHAR(50) NOT NULL,
  user_id CHAR(36) NOT NULL,
  joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE,
  UNIQUE KEY unique_membership (room_id, user_id),
  INDEX idx_room (room_id),
  INDEX idx_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert default rooms into group_member (auto-join concept)
-- Note: Users will be added to these rooms upon first join

-- Seed data for testing (optional)
INSERT INTO user (id, student_id, email, password_hash, nickname, avatar_url, interests) VALUES
('550e8400-e29b-41d4-a716-446655440000', '101', 'theresa@uni.edu', '$2a$10$X8qKj.4tZ5Q7pZ3vH8KXKuY6TbO5XqZ5zW8vQ7X8qKj.4tZ5Q7pZ3', 'Theresa Webb', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Theresa', '["music", "running"]'),
('550e8400-e29b-41d4-a716-446655440001', '102', 'marvin@uni.edu', '$2a$10$X8qKj.4tZ5Q7pZ3vH8KXKuY6TbO5XqZ5zW8vQ7X8qKj.4tZ5Q7pZ3', 'Marvin McKinney', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Marvin', '["gaming", "music"]'),
('550e8400-e29b-41d4-a716-446655440002', '103', 'jenny@uni.edu', '$2a$10$X8qKj.4tZ5Q7pZ3vH8KXKuY6TbO5XqZ5zW8vQ7X8qKj.4tZ5Q7pZ3', 'Jenny Wilson', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jenny', '["running"]')
ON DUPLICATE KEY UPDATE nickname = VALUES(nickname);
