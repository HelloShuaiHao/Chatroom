-- Migration: Update avatar_url column to support base64 images
-- Run this on existing databases to support avatar uploads

USE univibe;

-- Modify avatar_url column to LONGTEXT to support base64 encoded images
ALTER TABLE user MODIFY COLUMN avatar_url LONGTEXT COMMENT 'Support base64 encoded images';

-- Verify the change
SHOW COLUMNS FROM user LIKE 'avatar_url';
