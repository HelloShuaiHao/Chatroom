import db from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

export const getAllClubs = async () => {
  const query = `
    SELECT
      c.*,
      COUNT(DISTINCT cm.user_id) as actual_member_count,
      COUNT(DISTINCT cp.id) as post_count
    FROM club c
    LEFT JOIN club_member cm ON c.id = cm.club_id
    LEFT JOIN club_post cp ON c.id = cp.club_id
    GROUP BY c.id
    ORDER BY c.created_at DESC
  `;
  const [rows] = await db.execute(query);
  return rows;
};

export const getClubById = async (clubId) => {
  const query = `
    SELECT
      c.*,
      COUNT(DISTINCT cm.user_id) as actual_member_count
    FROM club c
    LEFT JOIN club_member cm ON c.id = cm.club_id
    WHERE c.id = ?
    GROUP BY c.id
  `;
  const [rows] = await db.execute(query, [clubId]);
  return rows[0];
};

export const getClubPosts = async (clubId, limit = 50) => {
  const numLimit = parseInt(limit) || 50;
  const query = `
    SELECT
      cp.*,
      u.nickname as author_name,
      u.avatar_url as author_avatar
    FROM club_post cp
    JOIN user u ON cp.author_id = u.id
    WHERE cp.club_id = ?
    ORDER BY cp.is_pinned DESC, cp.created_at DESC
    LIMIT ${numLimit}
  `;
  const [rows] = await db.execute(query, [clubId]);
  return rows;
};

export const getClubMembers = async (clubId) => {
  const query = `
    SELECT
      u.id,
      u.nickname,
      u.avatar_url,
      u.student_id,
      cm.role,
      cm.joined_at
    FROM club_member cm
    JOIN user u ON cm.user_id = u.id
    WHERE cm.club_id = ?
    ORDER BY
      FIELD(cm.role, 'owner', 'admin', 'member'),
      cm.joined_at ASC
  `;
  const [rows] = await db.execute(query, [clubId]);
  return rows;
};

export const joinClub = async (clubId, userId, role = 'member') => {
  const query = `
    INSERT INTO club_member (club_id, user_id, role)
    VALUES (?, ?, ?)
    ON DUPLICATE KEY UPDATE role = VALUES(role)
  `;
  await db.execute(query, [clubId, userId, role]);

  // Update member count
  await updateClubMemberCount(clubId);

  return true;
};

export const leaveClub = async (clubId, userId) => {
  const query = 'DELETE FROM club_member WHERE club_id = ? AND user_id = ?';
  await db.execute(query, [clubId, userId]);

  // Update member count
  await updateClubMemberCount(clubId);

  return true;
};

export const createClubPost = async (postData) => {
  const { clubId, authorId, title, content, postType, imageUrl } = postData;

  const id = uuidv4();
  const query = `
    INSERT INTO club_post (id, club_id, author_id, title, content, post_type, image_url)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;

  await db.execute(query, [
    id,
    clubId,
    authorId,
    title || null,
    content,
    postType || 'discussion',
    imageUrl || null
  ]);

  const [rows] = await db.execute('SELECT * FROM club_post WHERE id = ?', [id]);
  return rows[0];
};

export const updateClubMemberCount = async (clubId) => {
  const query = `
    UPDATE club
    SET member_count = (
      SELECT COUNT(*) FROM club_member WHERE club_id = ?
    )
    WHERE id = ?
  `;
  await db.execute(query, [clubId, clubId]);
};

export const createClub = async (clubData) => {
  const { name, description, category, imageUrl, creatorId } = clubData;

  const id = uuidv4();
  const query = `
    INSERT INTO club (id, name, description, category, image_url, member_count)
    VALUES (?, ?, ?, ?, ?, 1)
  `;

  await db.execute(query, [
    id,
    name,
    description,
    category || 'General',
    imageUrl || `https://source.unsplash.com/random/800x600?${category || 'community'}`,
  ]);

  // Add creator as owner
  await joinClub(id, creatorId, 'owner');

  return { id, ...clubData };
};
