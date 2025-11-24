-- Migration: Alter chat.content from TEXT to MEDIUMTEXT
-- Purpose: Support larger base64 encoded images (up to 16MB)
-- Date: 2024-01-24

ALTER TABLE chat MODIFY COLUMN content MEDIUMTEXT NOT NULL COMMENT 'MEDIUMTEXT supports up to 16MB for base64 images';
