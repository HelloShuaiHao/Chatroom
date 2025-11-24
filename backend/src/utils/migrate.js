import db from '../config/database.js';

/**
 * Auto-migration system
 * Checks and creates missing tables on backend startup
 */

export const runMigrations = async () => {
  console.log('🔄 Checking database schema...');

  try {
    // Check if friend table exists
    const [tables] = await db.execute("SHOW TABLES LIKE 'friend'");

    if (tables.length === 0) {
      console.log('📦 Creating friend table...');

      await db.execute(`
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
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);

      // Insert sample friend relationships
      await db.execute(`
        INSERT INTO friend (user_id, friend_id, status) VALUES
        ('550e8400-e29b-41d4-a716-446655440000', '550e8400-e29b-41d4-a716-446655440001', 'accepted'),
        ('550e8400-e29b-41d4-a716-446655440000', '550e8400-e29b-41d4-a716-446655440002', 'accepted'),
        ('550e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440002', 'accepted')
        ON DUPLICATE KEY UPDATE status = VALUES(status)
      `);

      console.log('✅ Friend table created successfully');
    } else {
      console.log('✅ Friend table already exists');
    }

    // Check and update chat.content column type
    const [chatColumns] = await db.execute(`
      SELECT DATA_TYPE, CHARACTER_MAXIMUM_LENGTH
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'chat'
      AND COLUMN_NAME = 'content'
    `);

    if (chatColumns.length > 0) {
      const columnType = chatColumns[0].DATA_TYPE;
      if (columnType === 'text') {
        console.log('📦 Upgrading chat.content from TEXT to MEDIUMTEXT...');
        await db.execute(`
          ALTER TABLE chat MODIFY COLUMN content MEDIUMTEXT NOT NULL COMMENT 'MEDIUMTEXT supports up to 16MB for base64 images'
        `);
        console.log('✅ Chat table upgraded successfully');
      } else {
        console.log('✅ Chat.content already using MEDIUMTEXT or larger');
      }
    }

    console.log('✅ Database schema check complete');
  } catch (error) {
    console.error('❌ Migration error:', error);
    throw error;
  }
};
