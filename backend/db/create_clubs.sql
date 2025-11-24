-- Create Club Table and Insert Initial Clubs
USE univibe;

-- Create Club Table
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

-- Create Club Member Table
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

-- Create Club Post Table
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

-- Insert Three Initial Clubs: Music, Running, Gaming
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

-- Create welcome posts for each club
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
