-- UniVibe Database Initialization Script
-- MySQL 8.0+
-- This script is automatically executed by Docker when the container starts for the first time

CREATE DATABASE IF NOT EXISTS univibe CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE univibe;

-- ============================================
-- User Table
-- ============================================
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

-- ============================================
-- Chat Message Table
-- ============================================
CREATE TABLE IF NOT EXISTS chat (
  id CHAR(36) PRIMARY KEY,
  sender_id CHAR(36) NOT NULL,
  receiver_id CHAR(36) NULL COMMENT 'NULL for group messages',
  room_id VARCHAR(50) NULL COMMENT 'Room identifier: music, running, gaming, dm-{userId}, club-{clubId}',
  message_type ENUM('text', 'image', 'emoji') NOT NULL DEFAULT 'text',
  content MEDIUMTEXT NOT NULL COMMENT 'MEDIUMTEXT supports up to 16MB for base64 images',
  sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (sender_id) REFERENCES user(id) ON DELETE CASCADE,
  FOREIGN KEY (receiver_id) REFERENCES user(id) ON DELETE SET NULL,
  INDEX idx_room_time (room_id, sent_at),
  INDEX idx_sender (sender_id),
  INDEX idx_dm (sender_id, receiver_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Group Member Table
-- ============================================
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

-- ============================================
-- Friend Relationship Table
-- ============================================
CREATE TABLE IF NOT EXISTS friend (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  friend_id CHAR(36) NOT NULL,
  status ENUM('pending', 'accepted', 'rejected') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE,
  FOREIGN KEY (friend_id) REFERENCES user(id) ON DELETE CASCADE,
  UNIQUE KEY unique_friendship (user_id, friend_id),
  INDEX idx_user_status (user_id, status),
  INDEX idx_friend_status (friend_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Club Table
-- ============================================
CREATE TABLE IF NOT EXISTS club (
  id CHAR(36) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  category VARCHAR(50),
  image_url TEXT,
  member_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_category (category),
  INDEX idx_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Club Member Table
-- ============================================
CREATE TABLE IF NOT EXISTS club_member (
  id INT AUTO_INCREMENT PRIMARY KEY,
  club_id CHAR(36) NOT NULL,
  user_id CHAR(36) NOT NULL,
  role ENUM('member', 'admin', 'owner') DEFAULT 'member',
  joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (club_id) REFERENCES club(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE,
  UNIQUE KEY unique_club_membership (club_id, user_id),
  INDEX idx_club (club_id),
  INDEX idx_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Club Post Table
-- ============================================
CREATE TABLE IF NOT EXISTS club_post (
  id CHAR(36) PRIMARY KEY,
  club_id CHAR(36) NOT NULL,
  author_id CHAR(36) NOT NULL,
  title VARCHAR(200),
  content TEXT NOT NULL,
  post_type ENUM('announcement', 'discussion', 'event') DEFAULT 'discussion',
  image_url TEXT,
  likes INT DEFAULT 0,
  is_pinned BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (club_id) REFERENCES club(id) ON DELETE CASCADE,
  FOREIGN KEY (author_id) REFERENCES user(id) ON DELETE CASCADE,
  INDEX idx_club_time (club_id, created_at),
  INDEX idx_author (author_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- Seed Data: Test Users
-- ============================================
INSERT INTO user (id, student_id, email, password_hash, nickname, avatar_url, interests) VALUES
('550e8400-e29b-41d4-a716-446655440000', '101', 'theresa@uni.edu', '$2a$10$X8qKj.4tZ5Q7pZ3vH8KXKuY6TbO5XqZ5zW8vQ7X8qKj.4tZ5Q7pZ3', 'Theresa Webb', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Theresa', '["music", "running"]'),
('550e8400-e29b-41d4-a716-446655440001', '102', 'marvin@uni.edu', '$2a$10$X8qKj.4tZ5Q7pZ3vH8KXKuY6TbO5XqZ5zW8vQ7X8qKj.4tZ5Q7pZ3', 'Marvin McKinney', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Marvin', '["gaming", "music"]'),
('550e8400-e29b-41d4-a716-446655440002', '103', 'jenny@uni.edu', '$2a$10$X8qKj.4tZ5Q7pZ3vH8KXKuY6TbO5XqZ5zW8vQ7X8qKj.4tZ5Q7pZ3', 'Jenny Wilson', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jenny', '["running"]'),
('71431919-a4ff-4552-9848-9b9e89e1b511', '104', 'music_admin@uni.edu', '$2a$10$X8qKj.4tZ5Q7pZ3vH8KXKuY6TbO5XqZ5zW8vQ7X8qKj.4tZ5Q7pZ3', 'Music Admin', 'https://api.dicebear.com/7.x/avataaars/svg?seed=MusicAdmin', '["music"]'),
('c29ad5dd-abf8-4715-be68-09cc3f4e6986', '105', 'running_admin@uni.edu', '$2a$10$X8qKj.4tZ5Q7pZ3vH8KXKuY6TbO5XqZ5zW8vQ7X8qKj.4tZ5Q7pZ3', 'Running Admin', 'https://api.dicebear.com/7.x/avataaars/svg?seed=RunningAdmin', '["running"]'),
('6469fde6-2398-4181-ad5a-9d6297489434', '106', 'gaming_admin@uni.edu', '$2a$10$X8qKj.4tZ5Q7pZ3vH8KXKuY6TbO5XqZ5zW8vQ7X8qKj.4tZ5Q7pZ3', 'Gaming Admin', 'https://api.dicebear.com/7.x/avataaars/svg?seed=GamingAdmin', '["gaming"]')
ON DUPLICATE KEY UPDATE nickname = VALUES(nickname);

-- ============================================
-- Seed Data: Initial Clubs
-- ============================================
INSERT INTO club (id, name, description, category, image_url, member_count) VALUES
(
  '550e8400-e29b-41d4-a716-446655440100',
  '音乐俱乐部',
  '分享音乐,交流乐理,组织音乐会。无论你是音乐爱好者还是专业音乐人,这里都是你的舞台!',
  'Arts',
  'https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&q=80&w=800',
  0
),
(
  '550e8400-e29b-41d4-a716-446655440101',
  '跑步俱乐部',
  '一起跑步,一起健康!每周组织校园跑步活动,分享跑步心得,记录运动数据。',
  'Sports',
  'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&q=80&w=800',
  0
),
(
  '550e8400-e29b-41d4-a716-446655440102',
  '游戏俱乐部',
  '游戏爱好者的天堂!讨论最新游戏,组织电竞比赛,分享游戏攻略。LOL、DOTA、CS:GO 等你来战!',
  'Tech',
  'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=800',
  0
)
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- ============================================
-- Seed Data: Club Welcome Posts
-- ============================================
INSERT INTO club_post (id, club_id, author_id, title, content, post_type, is_pinned) VALUES
(
  '650e8400-e29b-41d4-a716-446655440100',
  '550e8400-e29b-41d4-a716-446655440100',
  '71431919-a4ff-4552-9848-9b9e89e1b511',
  '欢迎加入音乐俱乐部!',
  '大家好!欢迎来到音乐俱乐部。在这里你可以:\n\n- 分享你喜欢的音乐\n- 讨论音乐理论和技巧\n- 参加我们的音乐会和演出\n- 结识志同道合的音乐伙伴\n\n下周我们将举办第一次线下聚会,敬请期待!',
  'announcement',
  TRUE
),
(
  '650e8400-e29b-41d4-a716-446655440101',
  '550e8400-e29b-41d4-a716-446655440101',
  'c29ad5dd-abf8-4715-be68-09cc3f4e6986',
  '跑步俱乐部活动安排',
  '各位跑友们好!\n\n我们的跑步俱乐部正式成立了!每周活动安排:\n\n- 周二/周四 早上6:30 晨跑\n- 周六 下午4:00 长距离训练\n- 周日 上午9:00 轻松跑\n\n集合地点:体育场东门。欢迎各个水平的跑者加入!',
  'announcement',
  TRUE
),
(
  '650e8400-e29b-41d4-a716-446655440102',
  '550e8400-e29b-41d4-a716-446655440102',
  '6469fde6-2398-4181-ad5a-9d6297489434',
  '游戏俱乐部成立公告',
  '游戏玩家们集合!\n\n我们的游戏俱乐部正式启动,主要活动:\n\n- 每周五晚上8点 开黑时间\n- 月度电竞比赛\n- 游戏攻略分享\n- 新游戏试玩体验\n\n目前主打游戏:LOL、DOTA2、CSGO、王者荣耀。欢迎萌新和大神!',
  'announcement',
  TRUE
)
ON DUPLICATE KEY UPDATE title = VALUES(title);

-- ============================================
-- Seed Data: Sample Friendships (for testing)
-- ============================================
INSERT INTO friend (user_id, friend_id, status) VALUES
('550e8400-e29b-41d4-a716-446655440000', '550e8400-e29b-41d4-a716-446655440001', 'accepted'),
('550e8400-e29b-41d4-a716-446655440000', '550e8400-e29b-41d4-a716-446655440002', 'accepted'),
('550e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440002', 'accepted')
ON DUPLICATE KEY UPDATE status = VALUES(status);

-- ============================================
-- Done! Database initialized successfully
-- ============================================
SELECT 'UniVibe database initialized successfully!' AS status;
